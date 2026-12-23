import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { fishPhoto } from '@/data/fishGuide';

export type FishPhotoMatch = {
  fishId: FishId;
  /** Similarity to the reference photo, 0–100. */
  similarity: number;
};

const SAMPLE_SIZE = 48;
const HUE_BINS = 16;
const SAT_BINS = 8;
const LUM_BINS = 8;

type PhotoSignature = {
  hue: number[];
  sat: number[];
  lum: number[];
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image load failed'));
    image.src = src;
  });
}

function normalize(histogram: number[]): number[] {
  const total = histogram.reduce((sum, value) => sum + value, 0);
  if (total <= 0) return histogram.map(() => 0);
  return histogram.map((value) => value / total);
}

function imageToSignature(image: HTMLImageElement): PhotoSignature | null {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) return null;

  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;

  try {
    // Compare the central square where the fish usually sits.
    const side = Math.min(width, height);
    const sx = (width - side) / 2;
    const sy = (height - side) / 2;
    context.drawImage(image, sx, sy, side, side, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

    const hueHist = new Array<number>(HUE_BINS).fill(0);
    const satHist = new Array<number>(SAT_BINS).fill(0);
    const lumHist = new Array<number>(LUM_BINS).fill(0);

    for (let index = 0; index < data.length; index += 4) {
      const r = data[index] / 255;
      const g = data[index + 1] / 255;
      const b = data[index + 2] / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const delta = max - min;

      let hue = 0;
      if (delta > 0) {
        if (max === r) hue = ((g - b) / delta) % 6;
        else if (max === g) hue = (b - r) / delta + 2;
        else hue = (r - g) / delta + 4;
        hue *= 60;
        if (hue < 0) hue += 360;
      }

      const saturation = max === 0 ? 0 : delta / max;
      const value = max;

      if (saturation > 0.1 && value > 0.1) {
        const hueBin = Math.min(HUE_BINS - 1, Math.floor((hue / 360) * HUE_BINS));
        hueHist[hueBin] += saturation * value;
      }
      const satBin = Math.min(SAT_BINS - 1, Math.floor(saturation * SAT_BINS));
      satHist[satBin] += 1;
      const lumBin = Math.min(LUM_BINS - 1, Math.floor(value * LUM_BINS));
      lumHist[lumBin] += 1;
    }

    return { hue: normalize(hueHist), sat: normalize(satHist), lum: normalize(lumHist) };
  } catch {
    return null;
  }
}

function intersection(a: number[], b: number[]): number {
  let total = 0;
  const length = Math.min(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    total += Math.min(a[index], b[index]);
  }
  return total;
}

function signatureSimilarity(a: PhotoSignature, b: PhotoSignature): number {
  const hue = intersection(a.hue, b.hue);
  const sat = intersection(a.sat, b.sat);
  const lum = intersection(a.lum, b.lum);
  return Math.max(0, Math.min(100, Math.round((hue * 0.5 + sat * 0.25 + lum * 0.25) * 100)));
}

let referencePromise: Promise<Map<FishId, PhotoSignature>> | null = null;

function getReferenceSignatures(): Promise<Map<FishId, PhotoSignature>> {
  if (!referencePromise) {
    referencePromise = Promise.all(
      fishIds.map(async (fishId) => {
        const image = await loadImage(fishPhoto(fishId));
        const signature = imageToSignature(image);
        if (!signature) throw new Error('reference image could not be read');
        return [fishId, signature] as const;
      }),
    )
      .then((entries) => new Map(entries))
      .catch((error: unknown) => {
        referencePromise = null;
        throw error;
      });
  }
  return referencePromise;
}

export async function identifyFishFromPhoto(photoSource: string): Promise<FishPhotoMatch[]> {
  const [targetImage, references] = await Promise.all([loadImage(photoSource), getReferenceSignatures()]);
  const targetSignature = imageToSignature(targetImage);
  if (!targetSignature) throw new Error('photo could not be analyzed');

  return fishIds
    .map((fishId, index) => {
      const reference = references.get(fishId);
      return {
        fishId,
        similarity: reference ? signatureSimilarity(targetSignature, reference) : 0,
        index,
      };
    })
    .sort((a, b) => b.similarity - a.similarity || a.index - b.index)
    .map(({ fishId, similarity }) => ({ fishId, similarity }));
}
