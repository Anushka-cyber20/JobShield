export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB (matches backend multer limit)

export const ALLOWED_UPLOAD_EXTS = ['.pdf', '.docx', '.png', '.jpg', '.jpeg', '.webp'];

export const UPLOAD_ACCEPT_ATTR =
  '.pdf,.docx,.png,.jpg,.jpeg,.webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg,image/webp';

export const UPLOAD_FORMATS_LABEL = 'PDF, DOCX, or Image (PNG, JPG, WEBP)';

export function validateUploadFile(candidate) {
  if (!candidate) {
    return { valid: false, error: null };
  }

  const nameLower = (candidate.name || '').toLowerCase();
  const validExt = ALLOWED_UPLOAD_EXTS.some((ext) => nameLower.endsWith(ext));
  if (!validExt) {
    return {
      valid: false,
      error: {
        message:
          'Unsupported file format. Please choose a PDF (.pdf), Word (.docx), or Image (.png, .jpg, .jpeg, .webp) file.',
        code: 'INVALID_FILE_TYPE',
      },
    };
  }

  if (candidate.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: {
        message: 'File exceeds the 10 MB maximum upload limit.',
        code: 'FILE_TOO_LARGE',
      },
    };
  }

  return { valid: true, error: null };
}

export function isImageFile(file) {
  if (!file) return false;
  const nameLower = (file.name || '').toLowerCase();
  return ['.png', '.jpg', '.jpeg', '.webp'].some((ext) => nameLower.endsWith(ext));
}
