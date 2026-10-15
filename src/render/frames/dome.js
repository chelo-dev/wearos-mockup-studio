import { circlePath } from '../../lib/canvas.js';
import { drawButton, drawCaseShadow, drawCrown, drawMetalDisc, drawTicks } from './parts.js';

/** Brillo especular sobre el arco de radio `r` entre los ángulos `a0` y `a1`, más intenso en el centro. */
function glint(ctx, r, a0, a1, width, alpha) {
  let style = 'rgba(255,255,255,' + alpha * 0.6 + ')';
  if (ctx.createConicGradient) {
    const span = (a1 - a0) / (Math.PI * 2);
    style = ctx.createConicGradient(a0, 0, 0);
    style.addColorStop(0, 'rgba(255,255,255,0)');
    style.addColorStop(span / 2, 'rgba(255,255,255,' + alpha + ')');
    style.addColorStop(span, 'rgba(255,255,255,0)');
    style.addColorStop(1, 'rgba(255,255,255,0)');
  }
  ctx.beginPath(); ctx.arc(0, 0, r, a0, a1);
  ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

/**
 * Cristal abombado que cubre todo el frente, con un aro metálico mínimo y
 * corona lisa (inspirado en el Pixel Watch). Lienzo de 512 × 512.
 */
export default {
  id: 'dome',
  label: 'Domo',
  size: 512,
  caseRadius: 240,
  depth: 72,
  screen: { radius: 225, hint: '450×450, redondo' },
  strap: { halfWidth: 132, endHalfWidth: 112, overscan: 30, occlusion: [232, 320], fade: [250, 430], lugs: null },
  highlights: [
    { x: -158, y: -166, size: 26, alpha: 1 },
    { x: 168, y: 160, size: 12, alpha: 0.45 },
  ],

  screenPath(ctx) {
    circlePath(ctx, 0, 0, 225);
  },

  drawShadow(ctx, strength, scale) {
    drawCaseShadow(ctx, 236, strength, scale);
  },

  drawButtons(ctx, { finish }) {
    drawButton(ctx, finish, { angle: -0.5, x0: 228, x1: 243, half: 15, radius: 5 });
    drawCrown(ctx, finish, { x0: 228, x1: 254, half: 24, radius: 11, ridges: 3 });
  },

  drawBody(ctx, { finish, ticks }) {
    drawMetalDisc(ctx, finish, 240);

    // Cristal: borde negro bajo el domo, con la refracción oscura del canto.
    circlePath(ctx, 0, 0, 236.5); ctx.fillStyle = '#040405'; ctx.fill();
    const edge = ctx.createRadialGradient(0, 0, 226, 0, 0, 236.5);
    edge.addColorStop(0, 'rgba(255,255,255,0)'); edge.addColorStop(0.7, 'rgba(255,255,255,0.07)');
    edge.addColorStop(0.92, 'rgba(255,255,255,0.02)'); edge.addColorStop(1, 'rgba(0,0,0,0.6)');
    circlePath(ctx, 0, 0, 236.5); ctx.fillStyle = edge; ctx.fill();
    if (ticks) drawTicks(ctx, { inner: 227.5, minor: 230, outer: 233, alpha: 0.8 });

    // Reflejos de la curvatura del domo.
    glint(ctx, 233, -2.85, -1.25, 3.2, 0.55);
    glint(ctx, 230.5, -2.55, -1.75, 1.2, 0.8);
    glint(ctx, 233, 0.35, 1.15, 2, 0.18);
  },
};
