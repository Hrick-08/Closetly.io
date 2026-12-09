const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * Validates a user-picked image file. Mirrors the original frontend rules:
 * JPG/PNG/WEBP only, max 8 MB at selection time.
 */
export function validateImageFile(file, { maxMb = 8 } = {}) {
  if (!file) return 'Please choose an image.';

  const hasValidType = allowedImageTypes.includes((file.type || '').toLowerCase());
  const hasValidExt = allowedExtensions.some((ext) => (file.name || '').toLowerCase().endsWith(ext));

  if (!hasValidType && !hasValidExt) {
    return 'Please choose a JPG, PNG or WEBP image.';
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `That image is too large (max ${maxMb} MB). Please choose a smaller photo.`;
  }
  if (file.size === 0) {
    return 'That image looks empty. Please choose another one.';
  }
  return null;
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return '';
  return bytes > 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Downscales an image file so the largest side is `maxDimension` px and
 * re-encodes it as JPEG. The backend caps uploads at 5 MB and stores base64
 * in MongoDB; the original page started from an 800 px preview, so we keep
 * the same visual fidelity while guaranteeing a much smaller payload.
 *
 * Falls back to the original file if the browser cannot decode it.
 */
export async function downscaleImage(file, { maxDimension = 1100, quality = 0.82 } = {}) {
  if (typeof createImageBitmap !== 'function' || !file?.type?.startsWith('image/')) {
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  const scale = Math.min(maxDimension / bitmap.width, maxDimension / bitmap.height, 1);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) return file;
    const baseName = (file.name || 'image').replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
  } finally {
    bitmap.close?.();
  }
}

const PLACEHOLDER_SVG = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="100%" height="100%" fill="#f0ece5"/><path d="M120 140l18-14 18 14 18-14 18 14v34h-72z" fill="none" stroke="#c3ab95" stroke-width="4"/><circle cx="145" cy="128" r="6" fill="#c3ab95"/><text x="50%" y="62%" font-family="sans-serif" font-size="14" fill="#9a6037" text-anchor="middle">No image</text></svg>'
);

export const IMAGE_PLACEHOLDER = `data:image/svg+xml;utf8,${PLACEHOLDER_SVG}`;

/** Returns a safe image source (http(s) or data URL) or the placeholder. */
export function resolveImageSrc(value) {
  if (typeof value !== 'string' || !value) return IMAGE_PLACEHOLDER;
  if (/^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(value)) return value;
  if (/^data:image\/svg\+xml/i.test(value)) return value;
  try {
    const url = new URL(value, window.location.href);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    return IMAGE_PLACEHOLDER;
  }
  return IMAGE_PLACEHOLDER;
}

/** Read a File into a data URL (for previews). */
export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('The image could not be read.'));
    reader.readAsDataURL(file);
  });
}
