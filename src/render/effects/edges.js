import { scratchContext } from '../../lib/canvas.js';

/** Direcciones en las que se desplaza la máscara para contraerla (erosión octogonal). */
const DIRECTIONS = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);

/**
 * Limpia el contorno exterior de la foto: el recorte de las fotos deja un
 * halo de su fondo original y dientes de sierra que se notan al ampliarlas.
 * La máscara (`frame.matte`, la silueta sin semitransparencias) se contrae
 * intersecándola consigo misma desplazada y se difumina antes de recortar la
 * foto con ella. Las medidas son px de la foto original, así que el ajuste
 * es el mismo en fotos grandes y pequeñas. No toca el hueco de la pantalla.
 */
export default {
  id: 'edges',
  label: 'Suavizar bordes',
  layer: 'body',
  enabledByDefault: true,
  params: [
    { id: 'shrink', label: 'Recortar halo', min: 0, max: 4, step: 0.25, value: 1, unit: ' px' },
    { id: 'feather', label: 'Difuminar borde', min: 0, max: 4, step: 0.25, value: 0.75, unit: ' px' },
  ],
  draw(ctx, { frame, scale }, { shrink, feather }) {
    const { size, matte, photoPixel } = frame;
    if (!matte || (shrink <= 0 && feather <= 0)) return;
    const half = size / 2;
    const m = scratchContext('edges-mask', ctx.canvas.width, ctx.canvas.height);
    m.setTransform(ctx.getTransform());
    m.imageSmoothingQuality = 'high';
    m.drawImage(matte, -half, -half, size, size);
    const d = shrink * photoPixel;
    if (d > 0) {
      m.globalCompositeOperation = 'destination-in';
      DIRECTIONS.forEach(([dx, dy]) => m.drawImage(matte, -half + dx * d, -half + dy * d, size, size));
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    const blur = feather * photoPixel * scale;
    if (blur > 0) ctx.filter = 'blur(' + blur + 'px)';
    ctx.drawImage(m.canvas, 0, 0);
  },
};
