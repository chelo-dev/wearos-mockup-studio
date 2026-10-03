import { BRAND_MARGIN, BRAND_MARKS } from '../config/branding.js';

const images = new Map(BRAND_MARKS.map((mark) => {
  const image = new Image();
  image.src = mark.src;
  return [mark.id, image];
}));

/** Resuelve cuando todas las marcas están decodificadas y listas para pintarse. */
export const brandMarksReady = Promise.all([...images.values()].map((image) => image.decode()));

// Última versión recoloreada de cada marca: { color, canvas }.
const tinted = new Map();

/** La imagen de la marca rellena con `color`, respetando su alfa (bordes suavizados incluidos). */
function tint(mark, image, color) {
  const cached = tinted.get(mark.id);
  if (cached && cached.color === color) return cached.canvas;
  const canvas = cached ? cached.canvas : document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const t = canvas.getContext('2d');
  t.drawImage(image, 0, 0);
  t.globalCompositeOperation = 'source-in';
  t.fillStyle = color;
  t.fillRect(0, 0, canvas.width, canvas.height);
  tinted.set(mark.id, { color, canvas });
  return canvas;
}

/** Alto de la franja inferior que ocupan las marcas visibles (0 si no hay ninguna). */
export function brandBandHeight(state, unit) {
  const heights = BRAND_MARKS.filter((mark) => state.brand[mark.id].show).map((mark) => mark.height);
  return heights.length ? (BRAND_MARGIN + Math.max(...heights)) * unit : 0;
}

/** Pinta las marcas activas en sus esquinas inferiores, a escala del lienzo. */
export function drawBrandMarks(ctx, { width: W, height: H, unit }, state) {
  const margin = BRAND_MARGIN * unit;
  BRAND_MARKS.forEach((mark) => {
    const { show, color } = state.brand[mark.id];
    const image = images.get(mark.id);
    if (!show || !image.complete || !image.naturalWidth) return;
    const h = mark.height * unit;
    const w = h * image.naturalWidth / image.naturalHeight;
    const x = mark.corner === 'left' ? margin : W - margin - w;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tint(mark, image, color), x, H - margin - h, w, h);
    ctx.restore();
  });
}
