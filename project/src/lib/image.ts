function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image decode failed'));
    image.src = src;
  });
}

function renderJpeg(image: HTMLImageElement, maxSide: number, quality: number): string | null {
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height));
  const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale));
  const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Reads an image file and returns a compressed JPEG data URL.
 * Diary entries live in localStorage, so photos are scaled down until they fit comfortably.
 */
export async function compressImageFile(file: File): Promise<string> {
  const source = await readFileAsDataUrl(file);
  const image = await loadImage(source);
  const attempts: Array<{ maxSide: number; quality: number }> = [
    { maxSide: 1080, quality: 0.8 },
    { maxSide: 900, quality: 0.68 },
    { maxSide: 720, quality: 0.58 },
  ];
  let result = source;
  for (const attempt of attempts) {
    const encoded = renderJpeg(image, attempt.maxSide, attempt.quality);
    if (!encoded) return source;
    result = encoded;
    if (encoded.length <= 650_000) break;
  }
  return result;
}
