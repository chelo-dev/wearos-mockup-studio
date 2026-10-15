import { circlePath } from '../../lib/canvas.js';
import { metalGradient } from '../materials.js';
import { drawButton, drawCaseShadow, drawCrown, drawDarkRing, drawEngravedScale, drawMetalDisc, drawTicks } from './parts.js';

/**
 * Caja de acero con bisel cepillado y escala grabada, corona giratoria y
 * pulsador (inspirado en el OnePlus Watch 3). Lienzo de 512 × 512.
 */
export default {
  id: 'sport',
  label: 'Deportivo',
  size: 512,
  caseRadius: 246,
  depth: 76,
  screen: { radius: 225, hint: '450×450, redondo' },
  strap: { halfWidth: 122, endHalfWidth: 108, overscan: 30, occlusion: [238, 332], fade: [252, 432], lugs: { width: 28, length: 46 } },
  highlights: [
    { x: -166, y: -170, size: 26, alpha: 1 },
    { x: 172, y: 168, size: 12, alpha: 0.5 },
  ],

  screenPath(ctx) {
    circlePath(ctx, 0, 0, 225);
  },

  drawShadow(ctx, strength, scale) {
    drawCaseShadow(ctx, 242, strength, scale);
  },

  drawButtons(ctx, { finish }) {
    drawButton(ctx, finish, { angle: -0.62, x0: 230, x1: 249, half: 12 });
    drawCrown(ctx, finish, { x0: 228, x1: 256, half: 23, radius: 8, ridges: 3 });
  },

  drawBody(ctx, { finish, ticks }) {
    drawMetalDisc(ctx, finish, 246);

    // Bisel cepillado: metal mate con vetas concéntricas.
    circlePath(ctx, 0, 0, 241); ctx.fillStyle = metalGradient(ctx, finish, 0.4, 241); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fill();
    ctx.lineWidth = 0.5;
    for (let r = 231.5, i = 0; r < 241; r += 0.9, i++) {
      circlePath(ctx, 0, 0, r);
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; ctx.stroke();
    }
    circlePath(ctx, 0, 0, 241); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
    drawEngravedScale(ctx, { inner: 233, minor: 236.5, outer: 239.5, textRadius: 235.6, every: 15, fontSize: 9.5 });

    drawDarkRing(ctx, finish, 230.5);
    if (ticks) drawTicks(ctx, { inner: 226, minor: 227.5, outer: 229.5, alpha: 0.7 });
  },
};
