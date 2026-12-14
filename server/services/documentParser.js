const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { createWorker } = require('tesseract.js');

const MAX_OCR_PAGES = 6;
const MIN_PAGE_ALNUM_CHARS = 180;
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

class NodeCanvasFactory {
  create(width, height) {
    const canvas = createCanvas(Math.max(1, Math.floor(width)), Math.max(1, Math.floor(height)));
    const context = canvas.getContext('2d');
    return { canvas, context };
  }

  reset(canvasAndContext, width, height) {
    canvasAndContext.canvas.width = Math.max(1, Math.floor(width));
    canvasAndContext.canvas.height = Math.max(1, Math.floor(height));
  }

  destroy(canvasAndContext) {
    canvasAndContext.canvas.width = 0;
    canvasAndContext.canvas.height = 0;
    canvasAndContext.canvas = null;
    canvasAndContext.context = null;
  }
}

function countAlnumChars(str) {
  return (String(str || '').match(/[a-z0-9]/gi) || []).length;
}

function reconstructPageLines(items = []) {
  const lines = [];
  let current = [];
  for (const item of items) {
    const str = typeof item?.str === 'string' ? item.str : '';
    if (str) current.push(str);
    if (item?.hasEOL) {
      const joined = current.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) lines.push(joined);
      current = [];
    }
  }
  const tail = current.join(' ').replace(/\s+/g, ' ').trim();
  if (tail) lines.push(tail);
  return lines.join('\n').trim();
}

async function preprocessImageForOcr(imageBuffer) {
  try {
    const img = await loadImage(imageBuffer);
    const srcW = Math.max(1, img.width || 1);
    const srcH = Math.max(1, img.height || 1);
    const scale = srcW < 1400 ? Math.min(2.5, 1600 / srcW) : 1;
    const dstW = Math.round(srcW * scale);
    const dstH = Math.round(srcH * scale);

    const canvas = createCanvas(dstW, dstH);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, dstW, dstH);
    ctx.drawImage(img, 0, 0, dstW, dstH);

    // Detect dark-mode screenshots and invert so Tesseract gets dark text on white background
    const imgData = ctx.getImageData(0, 0, dstW, dstH);
    const data = imgData.data;
    let totalLum = 0;
    const sampleStep = 16; // sample every 4th pixel (16 bytes)
    let samples = 0;
    for (let i = 0; i < data.length; i += sampleStep) {
      totalLum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      samples += 1;
    }
    const avgLum = samples > 0 ? totalLum / samples : 255;

    if (avgLum < 110) {
      for (let i = 0; i < data.length; i += 4) {
        data[i] = 255 - data[i];
        data[i + 1] = 255 - data[i + 1];
        data[i + 2] = 255 - data[i + 2];
      }
      ctx.putImageData(imgData, 0, 0);
    }

    return canvas.toBuffer('image/png');
  } catch {
    return imageBuffer;
  }
}

async function runOcrOnImageBuffer(imageBuffer) {
  const preparedBuffer = await preprocessImageForOcr(imageBuffer);
  const worker = await createWorker('eng');
  try {
    const result = await worker.recognize(preparedBuffer);
    return (result?.data?.text || '').trim();
  } finally {
    await worker.terminate();
  }
}

async function extractPdfTextAndMaybeOcr(buffer) {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const canvasFactory = new NodeCanvasFactory();

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
    canvasFactory,
  });

  const pdfDoc = await loadingTask.promise;
  const pageResults = [];
  const pagesNeedingOcr = [];

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = reconstructPageLines(content.items || []);
    pageResults.push({ pageNum, text: pageText });

    if (countAlnumChars(pageText) < MIN_PAGE_ALNUM_CHARS && pageNum <= MAX_OCR_PAGES) {
      pagesNeedingOcr.push(pageNum);
    }
  }

  const directCombined = pageResults
    .map((p) => p.text)
    .filter(Boolean)
    .join('\n\n')
    .trim();

  // If pdfjs extracted sparse text across the whole doc, check pdf-parse before paying OCR cost
  if (pagesNeedingOcr.length > 0 && countAlnumChars(directCombined) < 180) {
    try {
      const legacyParsed = await pdfParse(buffer);
      const legacyText = (legacyParsed?.text || '').trim();
      if (countAlnumChars(legacyText) >= Math.max(220, countAlnumChars(directCombined) * 1.5)) {
        return {
          text: legacyText,
          extractionMethod: 'direct-pdf',
          pageCount: pdfDoc.numPages,
        };
      }
    } catch {
      // Proceed to per-page OCR
    }
  }

  let usedOcr = false;
  if (pagesNeedingOcr.length > 0) {
    const worker = await createWorker('eng');
    try {
      for (const pageNum of pagesNeedingOcr) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.2 });
        const { canvas, context } = canvasFactory.create(viewport.width, viewport.height);

        context.fillStyle = '#FFFFFF';
        context.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvasContext: context,
          viewport,
          canvasFactory,
        }).promise;

        const pngBuffer = canvas.toBuffer('image/png');
        const result = await worker.recognize(pngBuffer);
        const pageOcr = (result?.data?.text || '').trim();
        canvasFactory.destroy({ canvas, context });

        if (countAlnumChars(pageOcr) > countAlnumChars(pageResults[pageNum - 1].text)) {
          pageResults[pageNum - 1].text = pageOcr;
          usedOcr = true;
        }
      }
    } finally {
      await worker.terminate();
    }
  }

  const finalText = pageResults
    .map((p) => p.text)
    .filter(Boolean)
    .join('\n\n')
    .trim();

  const extractionMethod = usedOcr
    ? countAlnumChars(directCombined) >= MIN_PAGE_ALNUM_CHARS
      ? 'hybrid-pdf-ocr'
      : 'pdf-ocr'
    : 'direct-pdf';

  return {
    text: finalText || directCombined,
    extractionMethod,
    pageCount: pdfDoc.numPages,
  };
}

/**
 * Extracts plain text and metadata from an uploaded PDF, DOCX, or Image buffer.
 * Automatically runs per-page OCR for scanned/image-only PDF pages and dark-mode preprocessing for images.
 * @param {Express.Multer.File} file
 * @returns {Promise<{ text: string, extractionMethod: string, pageCount?: number }>}
 */
async function extractDocumentData(file) {
  if (!file || !file.buffer) {
    const err = new Error('No file buffer found for document extraction.');
    err.statusCode = 400;
    throw err;
  }

  const ext = path.extname(file.originalname || '').toLowerCase();

  if (IMAGE_EXTENSIONS.has(ext)) {
    let ocrText = '';
    try {
      ocrText = await runOcrOnImageBuffer(file.buffer);
    } catch (imgErr) {
      const err = new Error(
        `Failed to run OCR on image: ${imgErr?.message || 'Please upload a clearer PNG/JPG/WEBP image.'}`
      );
      err.statusCode = 422;
      err.code = 'IMAGE_OCR_ERROR';
      throw err;
    }

    if (!ocrText) {
      const err = new Error(
        'Could not extract readable text from this image. Please upload a sharper screenshot or paste the text directly.'
      );
      err.statusCode = 422;
      err.code = 'EMPTY_EXTRACTED_TEXT';
      throw err;
    }

    return {
      text: ocrText,
      extractionMethod: 'image-ocr',
    };
  }

  if (ext === '.pdf') {
    let parsed;
    try {
      parsed = await extractPdfTextAndMaybeOcr(file.buffer);
    } catch (pdfErr) {
      try {
        const legacy = await pdfParse(file.buffer);
        parsed = {
          text: (legacy.text || '').trim(),
          extractionMethod: 'direct-pdf',
          pageCount: legacy.numpages,
        };
      } catch (_legacyErr) {
        const err = new Error(
          `Failed to parse PDF document: ${pdfErr?.message || 'Please verify the file is not corrupted or password-protected.'}`
        );
        err.statusCode = 422;
        err.code = 'PDF_PARSE_ERROR';
        throw err;
      }
    }

    if (!parsed?.text) {
      const err = new Error(
        'Could not extract readable text from this PDF even with OCR. Please paste the offer text directly or upload a clearer PDF/DOCX/Image.'
      );
      err.statusCode = 422;
      err.code = 'EMPTY_EXTRACTED_TEXT';
      throw err;
    }

    return parsed;
  }

  if (ext === '.docx') {
    try {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      const text = (result.value || '').trim();
      if (!text) {
        const err = new Error('The uploaded DOCX file appears to be empty.');
        err.statusCode = 422;
        err.code = 'EMPTY_EXTRACTED_TEXT';
        throw err;
      }
      return {
        text,
        extractionMethod: 'docx',
      };
    } catch (error) {
      if (error.statusCode) throw error;
      const err = new Error(
        'Failed to parse DOCX document. Please upload a valid .docx file.'
      );
      err.statusCode = 422;
      err.code = 'DOCX_PARSE_ERROR';
      throw err;
    }
  }

  const err = new Error(
    'Unsupported document type. Supported formats: PDF, DOCX, PNG, JPG, JPEG, WEBP.'
  );
  err.statusCode = 400;
  err.code = 'UNSUPPORTED_FILE_TYPE';
  throw err;
}

async function extractTextFromFile(file) {
  const { text } = await extractDocumentData(file);
  return text;
}

module.exports = { extractTextFromFile, extractDocumentData };
