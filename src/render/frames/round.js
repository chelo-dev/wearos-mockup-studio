import { circlePath } from '../../lib/canvas.js';
import { metalGradient } from '../materials.js';
import { drawButton, drawCaseShadow, drawCrown, drawDarkRing, drawMetalDisc, drawTicks } from './parts.js';

/** Reloj redondo clásico: caja pulida, escalón biselado y bisel oscuro. Lienzo de 512 × 512. */
export default {
  id: 'round',
  label: 'Clásico',
  size: 512,
  caseRadius: 244,
  depth: 64,
  screen: { radius: 225, hint: '450×450, redondo' },
  strap: { halfWidth: 120, endHalfWidth: 106, overscan: 30, occlusion: [236, 330], fade: [250, 430], lugs: { width: 26, length: 44 } },
  highlights: [
    { x: -170.5, y: -170.5, size: 28, alpha: 1 },
    { x: 171, y: 169, size: 13, alpha: 0.5 },
  ],

  screenPath(ctx) {
    circlePath(ctx, 0, 0, 225);
  },

  drawShadow(ctx, strength, scale) {
    drawCaseShadow(ctx, 240, strength, scale);
  },

  drawButtons(ctx, { finish }) {
    drawButton(ctx, finish, { angle: -0.62, x0: 226, x1: 250, half: 13 });
    drawCrown(ctx, finish, { x0: 224, x1: 255, half: 27 });
  },

  drawBody(ctx, { finish, ticks }) {
    drawMetalDisc(ctx, finish, 244);

    // Escalón biselado
    circlePath(ctx, 0, 0, 237.5); ctx.fillStyle = metalGradient(ctx, finish, 0.9, 237.5); ctx.fill();
    const bv = ctx.createLinearGradient(-238, -238, 238, 238);
    bv.addColorStop(0, 'rgba(0,0,0,0.38)'); bv.addColorStop(0.5, 'rgba(0,0,0,0.05)'); bv.addColorStop(1, 'rgba(255,255,255,0.28)');
    circlePath(ctx, 0, 0, 237.5); ctx.fillStyle = bv; ctx.fill();

    drawDarkRing(ctx, finish, 234);
    if (ticks) drawTicks(ctx, { inner: 226.5, minor: 229, outer: 232.5 });
  },
};
