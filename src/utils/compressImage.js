/**
 * Compress and resize an image file in the browser using HTML5 Canvas
 * so serverless uploads (Vercel 4.5MB limit) and MongoDB Base64 storage stay fast.
 */
export async function compressImageFile(file, options = {}) {
  const {
    maxWidth = 960,
    maxHeight = 540,
    quality = 0.78,
    skipUnderBytes = 120 * 1024
  } = options;

  if (!file || !file.type || !file.type.startsWith('image/')) {
    return file;
  }

  // Skip SVGs or already-tiny JPEG/WebP files
  if (file.type === 'image/svg+xml' || (file.size <= skipUnderBytes && file.type !== 'image/png')) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        const scale = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }

        // Fill white background before JPEG conversion for transparent PNGs
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'thumbnail';
            const compressed = new File([blob], `${baseName}.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            resolve(compressed);
          },
          'image/jpeg',
          quality
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
