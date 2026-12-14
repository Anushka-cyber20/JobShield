const express = require('express');
const path = require('path');
const { upload } = require('../middleware/upload');
const { extractDocumentData } = require('../services/documentParser');
const {
  analyzeOfferLetter,
  analyzeJobListing,
  inspectRecruitmentUrl,
  runFraudAgentChat,
} = require('../services/groqService');

const router = express.Router();

const MIN_TEXT_LENGTH = 20;

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
]);

const MESSAGING_HOSTS = new Set(['t.me', 'telegram.me', 'wa.me', 'chat.whatsapp.com', 'discord.gg']);

const FREE_HOSTING_SUFFIXES = [
  '.blogspot.com',
  '.weebly.com',
  '.wixsite.com',
  '.wordpress.com',
  '.netlify.app',
  '.vercel.app',
  '.github.io',
  'forms.gle',
  'docs.google.com',
];

function detectInputType(file, hasText) {
  if (!file) return 'text';
  const ext = path.extname(file.originalname || '').toLowerCase();
  const base = ext === '.pdf' ? 'pdf' : ext === '.docx' ? 'docx' : 'image';
  return hasText ? `${base}+text` : base;
}

function parseUrlTelemetry(rawUrl) {
  const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    const err = new Error('Please enter a valid URL (for example: https://company.com/careers).');
    err.statusCode = 400;
    err.code = 'INVALID_URL';
    throw err;
  }

  const host = parsed.hostname.toLowerCase();
  const cleanHost = host.replace(/^www\./, '');

  return {
    normalizedUrl: parsed.toString(),
    protocol: parsed.protocol.replace(':', ''),
    hasHttps: parsed.protocol === 'https:',
    hostname: host,
    pathname: parsed.pathname,
    hasIpHost: /^\d{1,3}(\.\d{1,3}){3}$/.test(host),
    isShortener: SHORTENER_HOSTS.has(cleanHost),
    isMessagingRedirect: MESSAGING_HOSTS.has(cleanHost),
    isFreeHostingOrForm: FREE_HOSTING_SUFFIXES.some(
      (suffix) => cleanHost === suffix.replace(/^\./, '') || cleanHost.endsWith(suffix)
    ),
    hasPunycode: host.includes('xn--'),
    hyphenCount: (cleanHost.match(/-/g) || []).length,
  };
}

// 1. Offer Letter Verifier & Dashboard Quick Scan
router.post('/analyze', upload.single('file'), async (req, res, next) => {
  try {
    const pastedText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const companyName = typeof req.body?.companyName === 'string' ? req.body.companyName.trim() : '';
    const companyWebsite =
      typeof req.body?.companyWebsite === 'string' ? req.body.companyWebsite.trim() : '';
    const jobPortalUrl =
      typeof req.body?.jobPortalUrl === 'string' ? req.body.jobPortalUrl.trim() : '';

    let extractedText = '';
    let extractionMethod = 'text';
    let fileName = null;

    if (req.file) {
      fileName = req.file.originalname;
      const parsedDoc = await extractDocumentData(req.file);
      extractedText = parsedDoc.text;
      extractionMethod = parsedDoc.extractionMethod;
    }

    const combinedText = [extractedText, pastedText].filter(Boolean).join('\n\n').trim();

    if (!combinedText) {
      return res.status(400).json({
        error: 'Please paste offer letter text or upload a PDF, DOCX, or Image file to analyze.',
        code: 'EMPTY_INPUT',
      });
    }

    if (combinedText.length < MIN_TEXT_LENGTH) {
      return res.status(400).json({
        error: `Content is too short (${combinedText.length} characters). Please provide at least ${MIN_TEXT_LENGTH} characters for meaningful AI analysis.`,
        code: 'TEXT_TOO_SHORT',
      });
    }

    const { analysis, modelUsed } = await analyzeOfferLetter({
      text: combinedText,
      companyName,
      companyWebsite,
      jobPortalUrl,
      extractionMethod,
      fileName,
    });

    return res.json({
      analysis,
      meta: {
        scanKind: 'offer-letter',
        inputType: detectInputType(req.file, Boolean(pastedText)),
        extractionMethod,
        fileName,
        characterCount: combinedText.length,
        companyName: companyName || null,
        companyWebsite: companyWebsite || null,
        jobPortalUrl: jobPortalUrl || null,
        model: modelUsed,
        analyzedAt: new Date().toISOString(),
        extractedPreview: combinedText.slice(0, 420),
      },
    });
  } catch (error) {
    next(error);
  }
});

// 2. Listing Scanner (text, PDF, DOCX, or screenshot image)
router.post('/scan-listing', upload.single('file'), async (req, res, next) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const companyName = typeof req.body?.companyName === 'string' ? req.body.companyName.trim() : '';
    const compensation =
      typeof req.body?.compensation === 'string' ? req.body.compensation.trim() : '';
    const jobPortalUrl =
      typeof req.body?.jobPortalUrl === 'string' ? req.body.jobPortalUrl.trim() : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';

    let extractedText = '';
    let extractionMethod = 'text';
    let fileName = null;
    if (req.file) {
      fileName = req.file.originalname;
      const parsedDoc = await extractDocumentData(req.file);
      extractedText = parsedDoc.text;
      extractionMethod = parsedDoc.extractionMethod;
    }

    const combinedDescription = [extractedText, description].filter(Boolean).join('\n\n').trim();
    if (!combinedDescription || combinedDescription.length < MIN_TEXT_LENGTH) {
      return res.status(400).json({
        error:
          'Please enter job listing details (at least 20 characters) or upload a listing screenshot/PDF/DOCX.',
        code: 'EMPTY_INPUT',
      });
    }

    const { analysis, modelUsed } = await analyzeJobListing({
      title,
      companyName,
      compensation,
      jobPortalUrl,
      description: combinedDescription,
      extractionMethod,
      fileName,
    });

    return res.json({
      analysis,
      meta: {
        scanKind: 'listing',
        inputType: detectInputType(req.file, Boolean(description)),
        extractionMethod,
        fileName,
        characterCount: combinedDescription.length,
        companyName: companyName || title || null,
        jobPortalUrl: jobPortalUrl || null,
        model: modelUsed,
        analyzedAt: new Date().toISOString(),
        extractedPreview: combinedDescription.slice(0, 420),
      },
    });
  } catch (error) {
    next(error);
  }
});

// 3. URL Inspector
router.post('/inspect-url', upload.single('file'), async (req, res, next) => {
  try {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const companyName = typeof req.body?.companyName === 'string' ? req.body.companyName.trim() : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';

    if (!rawUrl) {
      return res.status(400).json({
        error: 'Please enter a job portal or recruitment URL to inspect.',
        code: 'EMPTY_URL',
      });
    }

    const urlTelemetry = parseUrlTelemetry(rawUrl);

    let extractedText = '';
    let extractionMethod = 'url';
    let fileName = null;
    if (req.file) {
      fileName = req.file.originalname;
      const parsedDoc = await extractDocumentData(req.file);
      extractedText = parsedDoc.text;
      extractionMethod = parsedDoc.extractionMethod;
    }
    const extraText = [extractedText, notes].filter(Boolean).join('\n\n').trim();

    const { analysis, modelUsed } = await inspectRecruitmentUrl({
      url: urlTelemetry.normalizedUrl,
      urlTelemetry,
      companyName,
      extraText,
    });

    return res.json({
      analysis,
      telemetry: urlTelemetry,
      meta: {
        scanKind: 'url',
        inputType: req.file ? detectInputType(req.file, Boolean(notes)) : 'url',
        extractionMethod,
        fileName,
        companyName: companyName || urlTelemetry.hostname,
        jobPortalUrl: urlTelemetry.normalizedUrl,
        model: modelUsed,
        analyzedAt: new Date().toISOString(),
        extractedPreview: extraText.slice(0, 320),
      },
    });
  } catch (error) {
    next(error);
  }
});

// 4. AI Agent Chat (supports PDF, DOCX, and Image attachments)
router.post('/ai-agent', upload.single('file'), async (req, res, next) => {
  try {
    let messages = [];
    if (typeof req.body?.messages === 'string') {
      try {
        messages = JSON.parse(req.body.messages);
      } catch {
        messages = [{ role: 'user', content: req.body.messages }];
      }
    } else if (Array.isArray(req.body?.messages)) {
      messages = req.body.messages;
    } else if (typeof req.body?.message === 'string') {
      messages = [{ role: 'user', content: req.body.message }];
    }

    let attachmentText = '';
    let attachmentName = '';
    if (req.file) {
      attachmentName = req.file.originalname;
      const parsedDoc = await extractDocumentData(req.file);
      attachmentText = parsedDoc.text;
    }

    if ((!messages || messages.length === 0) && !attachmentText) {
      return res.status(400).json({
        error: 'Please send a question or attach a PDF, DOCX, or Image file for the AI Agent.',
        code: 'EMPTY_AGENT_INPUT',
      });
    }

    const { reply, modelUsed } = await runFraudAgentChat({
      messages,
      attachmentText,
      attachmentName,
    });

    return res.json({
      reply,
      meta: {
        model: modelUsed,
        attachmentName: attachmentName || null,
        extractedLength: attachmentText.length,
        repliedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
