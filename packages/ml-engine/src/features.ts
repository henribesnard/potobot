import type { ImageDataLike } from './types';

function clampByte(value: number): number {
  const rounded = Math.round(value);
  if (rounded < 0) return 0;
  if (rounded > 255) return 255;
  return rounded;
}

function toByteArray(data: Uint8ClampedArray | number[]): number[] {
  return Array.from(data, (value) => clampByte(Number.isFinite(value) ? value : 0));
}

export function cloneImageData(image: ImageDataLike): ImageDataLike {
  return {
    width: image.width,
    height: image.height,
    data: new Uint8ClampedArray(toByteArray(image.data)),
  };
}

export function assertValidImageData(image: ImageDataLike): void {
  if (!image || typeof image !== 'object') {
    throw new Error('Image invalide: objet manquant.');
  }

  if (!Number.isInteger(image.width) || image.width <= 0) {
    throw new Error('Image invalide: width doit etre > 0.');
  }

  if (!Number.isInteger(image.height) || image.height <= 0) {
    throw new Error('Image invalide: height doit etre > 0.');
  }

  const pixels = toByteArray(image.data);
  if (pixels.length === 0) {
    throw new Error('Image invalide: data vide.');
  }
}

function extractChannels(data: number[]): Array<{ r: number; g: number; b: number }> {
  if (data.length >= 4 && data.length % 4 === 0) {
    const channels: Array<{ r: number; g: number; b: number }> = [];
    for (let index = 0; index < data.length; index += 4) {
      channels.push({
        r: data[index] ?? 0,
        g: data[index + 1] ?? 0,
        b: data[index + 2] ?? 0,
      });
    }
    return channels;
  }

  if (data.length >= 3 && data.length % 3 === 0) {
    const channels: Array<{ r: number; g: number; b: number }> = [];
    for (let index = 0; index < data.length; index += 3) {
      channels.push({
        r: data[index] ?? 0,
        g: data[index + 1] ?? 0,
        b: data[index + 2] ?? 0,
      });
    }
    return channels;
  }

  return data.map((value) => ({ r: value, g: value, b: value }));
}

export function extractFeatureVector(image: ImageDataLike): number[] {
  assertValidImageData(image);
  const channels = extractChannels(toByteArray(image.data));
  const total = channels.length;
  if (total === 0) {
    return [0, 0, 0, 0, 0, 0];
  }

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let saturationTotal = 0;
  const brightnessValues: number[] = [];

  for (const channel of channels) {
    sumR += channel.r;
    sumG += channel.g;
    sumB += channel.b;

    const max = Math.max(channel.r, channel.g, channel.b);
    const min = Math.min(channel.r, channel.g, channel.b);
    saturationTotal += (max - min) / 255;
    brightnessValues.push((channel.r + channel.g + channel.b) / 3);
  }

  const meanR = sumR / total / 255;
  const meanG = sumG / total / 255;
  const meanB = sumB / total / 255;
  const meanBrightness = (meanR + meanG + meanB) / 3;
  const meanSaturation = saturationTotal / total;

  const avgBrightness = brightnessValues.reduce((acc, value) => acc + value, 0) / total;
  const variance =
    brightnessValues.reduce((acc, value) => acc + (value - avgBrightness) ** 2, 0) / total;
  const contrast = Math.sqrt(variance) / 255;

  return [meanR, meanG, meanB, meanBrightness, meanSaturation, contrast];
}

export function euclideanDistance(left: number[], right: number[]): number {
  const max = Math.max(left.length, right.length);
  let sum = 0;
  for (let index = 0; index < max; index += 1) {
    const delta = (left[index] ?? 0) - (right[index] ?? 0);
    sum += delta * delta;
  }
  return Math.sqrt(sum);
}
