import type { AppSettings } from '../types/card.ts';

const QUALITY_CONFIG: Record<AppSettings['imageQuality'], { maxSide: number; jpegQuality: number }> =
  {
    compact: { maxSide: 900, jpegQuality: 0.72 },
    standard: { maxSide: 1280, jpegQuality: 0.84 },
    high: { maxSide: 1600, jpegQuality: 0.9 },
  };

/**
 * Redimensiona e comprime uma imagem (File ou Blob) em data URL JPEG pronta para envio e armazenamento.
 */
export async function compressImageFile(
  file: Blob,
  quality: AppSettings['imageQuality'] = 'standard'
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' }> {
  const config = QUALITY_CONFIG[quality];
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível abrir a imagem selecionada.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, config.maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Navegador não suportou o processamento da imagem.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', config.jpegQuality);
    return { dataUrl, mimeType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Carrega uma imagem local (ex.: carta de exemplo) e converte para JPEG comprimido.
 */
export async function loadImageUrlAsCompressedDataUrl(
  imageUrl: string,
  quality: AppSettings['imageQuality'] = 'standard'
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' }> {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error('Não foi possível carregar a imagem de exemplo.');
  }
  const blob = await response.blob();
  return compressImageFile(blob, quality);
}

/**
 * Captura o quadro atual de um elemento <video> em JPEG comprimido.
 */
export function captureVideoFrame(
  video: HTMLVideoElement,
  quality: AppSettings['imageQuality'] = 'standard'
): { dataUrl: string; mimeType: 'image/jpeg' } {
  const config = QUALITY_CONFIG[quality];
  const srcW = video.videoWidth || 1280;
  const srcH = video.videoHeight || 960;
  const scale = Math.min(1, config.maxSide / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Erro ao capturar imagem da câmera.');
  }
  ctx.drawImage(video, 0, 0, width, height);
  return {
    dataUrl: canvas.toDataURL('image/jpeg', config.jpegQuality),
    mimeType: 'image/jpeg',
  };
}
