export interface ImageProcessOptions {
  maxDimension: number;
  mimeType: 'image/png' | 'image/jpeg';
  quality?: number;
}

/**
 * Reads an uploaded image file and scales it down to fit localStorage limits safely
 * while preserving transparency for PNG logos.
 */
export function processUploadedImage(
  file: File,
  { maxDimension, mimeType, quality = 0.84 }: ImageProcessOptions,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Data gambar kosong.'));
        return;
      }

      // Keep small SVG or PNG logos untouched if already lightweight
      if (file.type === 'image/svg+xml' || (mimeType === 'image/png' && file.size <= 160_000)) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat diproses browser.'));
      img.onload = () => {
        const largestSide = Math.max(img.width, img.height);
        const scale = largestSide > maxDimension ? maxDimension / largestSide : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL(mimeType, quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
