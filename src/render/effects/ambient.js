import { scratchContext } from '../../lib/canvas.js';

/** Grosor del filo de luz (unidades de diseño) y desplazamiento de la luz (arriba a la izquierda). */
const RIM = 5;
const RIM_DIR = [0.45, 1];

/**
 * Integra la foto en la escena: la tiñe levemente con los colores del fondo,
 * como el reflejo del entorno en la caja, y añade un filo de luz en los
 * contornos que miran a la luz (arriba a la izquierda). El filo sale de la
 * silueta menos la silueta desplazada en sentido contrario a la luz.
 */
export default {
  id: 'ambient',
  label: 'Luz ambiental',
  layer: 'body',
  enabledByDefault: true,
  params: [
    { id: 'reflection', label: 'Reflejo del fondo', min: 0, max: 100, step: 1, value: 30, unit: '%' },
    { id: 'rim', label: 'Luz de contorno', min: 0, max: 100, step: 1, value: 45, unit: '%' },
  ],
  draw(ctx, { frame, scale, palette }, { reflection, rim }) {
    const { size, silhouette } = frame;
    const half = size / 2;
    ctx.globalCompositeOperation = 'source-atop';

    if (reflection > 0) {
      const g = ctx.createLinearGradient(-half, -half, half, half);
      palette.forEach((c, i) => g.addColorStop(i / (palette.length - 1), c));
      ctx.globalAlpha = reflection / 100 * 0.18;
      ctx.fillStyle = g;
      ctx.fillRect(-half, -half, size, size);
    }

    if (rim > 0 && silhouette) {
      const m = scratchContext('ambient-rim', ctx.canvas.width, ctx.canvas.height);
      m.setTransform(ctx.getTransform());
      m.drawImage(silhouette, -half, -half, size, size);
      m.globalCompositeOperation = 'destination-out';
      m.drawImage(silhouette, -half + RIM_DIR[0] * RIM, -half + RIM_DIR[1] * RIM, size, size);
      m.globalCompositeOperation = 'source-in';
      m.fillStyle = '#fff';
      m.fillRect(-half, -half, size, size);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = rim / 100 * 0.6;
      ctx.filter = 'blur(' + RIM * 0.3 * scale + 'px)';
      ctx.drawImage(m.canvas, 0, 0);
    }
  },
};
