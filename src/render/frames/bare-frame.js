import { circlePath } from '../../lib/canvas.js';
import { CASE_RADIUS, DEPTH, HIGHLIGHTS, castShadow } from './shared.js';

/**
 * «Sin marco»: solo el screenshot, recortado en círculo del tamaño de la caja
 * de los demás marcos (así el resplandor y los anillos quedan igual). Sin foto,
 * sin canto al girar y sin el viñeteado ni el filo que deja el bisel (`bare`).
 */
export function bareFrame({ id, label }) {
  const frame = {
    id,
    label,
    bare: true,
    size: CASE_RADIUS * 2,
    caseRadius: CASE_RADIUS,
    depth: DEPTH,
    screen: { radius: CASE_RADIUS, hint: '450×450, redondo' },
    highlights: HIGHLIGHTS,
    photoPixel: 0,
    image: null,
    silhouette: null,
    matte: null,
    edges: null,
    ready: Promise.resolve(),

    screenPath(ctx) {
      circlePath(ctx, 0, 0, CASE_RADIUS);
    },

    drawShadow(ctx, strength, scale) {
      castShadow(ctx, strength, scale, frame.size * 4, (c) => {
        frame.screenPath(c);
        c.fillStyle = '#000';
        c.fill();
      });
    },

    drawBody() {},
  };
  return frame;
}
