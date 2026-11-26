export function readFileAsResizedDataUrl(file: File, maxDimension = 1800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Invalid file data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const { naturalWidth: w, naturalHeight: h } = img;
        if (w <= maxDimension && h <= maxDimension && file.size < 1_500_000) {
          resolve(result);
          return;
        }

        const scale = Math.min(1, maxDimension / Math.max(w, h));
        const targetW = Math.round(w * scale);
        const targetH = Math.round(h * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const isPng = file.type === 'image/png';
        resolve(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.92));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
