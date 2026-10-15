import { circlePath } from '../../lib/canvas.js';
import { metalGradient } from '../materials.js';
import { drawButton, drawCaseShadow, drawDarkRing, drawEngravedScale, drawMetalDisc, drawTicks } from './parts.js';

const TEETH = 120;

/** Canto moleteado del bisel: dientes de cresta plana entre `inner` y `outer`. */
function knurlPath(ctx, inner, outer) {
  const step = Math.PI * 2 / TEETH;
  ctx.beginPath();
  for (let i = 0; i < TEETH; i++) {
    const a = i * step;
    [[outer, 0], [outer, 0.42], [inner, 0.58], [inner, 1]].forEach(([r, t]) => {
      ctx.lineTo(Math.cos(a + t * step) * r, Math.sin(a + t * step) * r);
    });
  }
  ctx.closePath();
}

/**
 * Bisel giratorio con canto moleteado, escala grabada y dos pulsadores
 * (inspirado en el Galaxy Watch Classic). Lienzo de 512 × 512.
 */
export default {
  id: 'rotating',
  label: 'Giratorio',
  size: 512,
  caseRadius: 249,
  depth: 80,
  screen: { radius: 225, hint: '450×450, redondo' },
  strap: { halfWidth: 118, endHalfWidth: 104, overscan: 30, occlusion: [240, 336], fade: [255, 435], lugs: { width: 30, length: 50 } },
  highlights: [
    { x: -168, y: -172, size: 28, alpha: 1 },
    { x: 174, y: 170, size: 12, alpha: 0.5 },
  ],

  screenPath(ctx) {
    circlePath(ctx, 0, 0, 225);
  },

  drawShadow(ctx, strength, scale) {
    drawCaseShadow(ctx, 244, strength, scale);
  },

  drawButtons(ctx, { finish }) {
    drawButton(ctx, finish, { angle: -0.42, x0: 234, x1: 255, half: 13 });
    drawButton(ctx, finish, { angle: 0.42, x0: 234, x1: 255, half: 13 });
  },

  drawBody(ctx, { finish, ticks }) {
    // Canto moleteado, algo más oscuro que la cara superior.
    knurlPath(ctx, 245.5, 249);
    ctx.fillStyle = metalGradient(ctx, finish, -2.3, 249); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fill();

    // Cara superior del aro, pulida, con la escala grabada.
    drawMetalDisc(ctx, finish, 245, 0.6);
    circlePath(ctx, 0, 0, 245); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    drawEngravedScale(ctx, { inner: 236, minor: 239, outer: 242.5, textRadius: 237.6, every: 10, fontSize: 9 });

    // Chaflán hacia el cristal.
    const ch = ctx.createRadialGradient(0, 0, 230, 0, 0, 234);
    ch.addColorStop(0, 'rgba(0,0,0,0.55)'); ch.addColorStop(1, 'rgba(0,0,0,0)');
    circlePath(ctx, 0, 0, 234); ctx.fillStyle = ch; ctx.fill();

    drawDarkRing(ctx, finish, 231);
    if (ticks) drawTicks(ctx, { inner: 226, minor: 227.5, outer: 230, alpha: 0.7 });
  },
};
