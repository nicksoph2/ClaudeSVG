/**
 * Bitmap file import and validation
 */

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
const MAX_DIMENSION = 2048;

/**
 * Load and validate a bitmap image file
 * @param {File} file
 * @returns {Promise<{image: HTMLImageElement, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, imageData: ImageData, width: number, height: number}>}
 */
export async function loadBitmapFile(file) {
  // Validate
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Unsupported file type: ${file.type}. Use PNG, JPG, GIF, or WebP.`);
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum is 10MB.`);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const result = createBitmapData(img);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Create canvas and image data from loaded image
 */
function createBitmapData(img) {
  let w = img.naturalWidth;
  let h = img.naturalHeight;

  // Scale down if too large
  if (w > MAX_DIMENSION || h > MAX_DIMENSION) {
    const scale = MAX_DIMENSION / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);

  return {
    image: img,
    canvas,
    ctx,
    imageData,
    width: w,
    height: h,
    dataURL: img.src
  };
}
