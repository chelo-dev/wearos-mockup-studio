import { circlePath } from '../lib/canvas.js';
import { findById } from '../lib/registry.js';
import { FINISHES } from '../config/finishes.js';
import { FRAMES } from './frames/index.js';
import { activeEffects, drawEffects } from './effects/index.js';
import { applyMidDepth, viewOf } from './view.js';

/** Radio de pantalla para el que está diseñado el marcador de posición. */
const PLACEHOLDER_RADIUS = 225;

function paintPlaceholder(ctx, r) {
  const k = r / PLACEHOLDER_RADIUS;
  ctx.save();
  ctx.scale(k, k);
  const pg = ctx.createRadialGradient(0, -70, 10, 0, 0, 225);
  pg.addColorStop(0, '#1e2025'); pg.addColorStop(1, '#060607');
  ctx.fillStyle = pg; ctx.fillRect(-230, -230, 460, 460);
  ctx.setLineDash([6, 8]); circlePath(ctx, 0, 0, 168); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(236,235,231,0.7)'; ctx.font = '600 22px Manrope, sans-serif'; ctx.fillText('Suelta tu screenshot', 0, -10);
  ctx.fillStyle = 'rgba(236,235,231,0.42)'; ctx.font = '500 15px "JetBrains Mono", monospace'; ctx.fillText(2 * r + ' × ' + 2 * r + ' px', 0, 22);
  ctx.restore();
}

/** Contenido de la pantalla (ya recortada): screenshot a modo «cover» o marcador. */
function paintScreen(ctx, r, screenshot) {
  const pad = r + 5;
  ctx.fillStyle = '#000'; ctx.fillRect(-pad, -pad, pad * 2, pad * 2);
  if (screenshot) {
    const img = screenshot.image, iw = img.naturalWidth, ih = img.naturalHeight;
    const sc = Math.max(2 * r / iw, 2 * r / ih);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -iw * sc / 2, -ih * sc / 2, iw * sc, ih * sc);
  } else {
    paintPlaceholder(ctx, r);
  }
}

/** Vacía la pantalla para exportar el marco con hueco transparente. */
function punchScreen(ctx, r) {
  const pad = r + 5;
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.fillRect(-pad, -pad, pad * 2, pad * 2);
  ctx.globalCompositeOperation = 'source-over';
}

/** Viñeteado interior en el borde de la pantalla. */
function shadeScreen(ctx, r) {
  const pad = r + 5;
  const ish = ctx.createRadialGradient(0, 0, r - 29, 0, 0, r);
  ish.addColorStop(0, 'rgba(0,0,0,0)'); ish.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = ish; ctx.fillRect(-pad, -pad, pad * 2, pad * 2);
}

/**
 * Canto lateral que asoma al girar el reloj: la franja entre la cara
 * (elipse centrada) y la trasera (la misma elipse desplazada `back`).
 */
function drawCaseSide(ctx, frame, finish, { squeeze, back }) {
  const R = frame.caseRadius, rx = R * squeeze, side = Math.sign(back);
  ctx.beginPath();
  ctx.ellipse(back, 0, rx, R, 0, -Math.PI / 2, Math.PI / 2, side < 0);
  ctx.ellipse(0, 0, rx, R, 0, Math.PI / 2, -Math.PI / 2, side > 0);
  ctx.closePath();
  // Luz desde arriba y caída hacia la trasera redondeada.
  const [light, dark] = finish.crown;
  const vg = ctx.createLinearGradient(0, -R, 0, R);
  vg.addColorStop(0, light); vg.addColorStop(0.3, finish.stops[1]); vg.addColorStop(0.65, finish.stops[0]); vg.addColorStop(1, dark);
  ctx.fillStyle = vg; ctx.fill();
  const hg = ctx.createLinearGradient(back + side * rx, 0, side * rx, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0.6)'); hg.addColorStop(0.4, 'rgba(0,0,0,0.12)');
  hg.addColorStop(0.8, 'rgba(255,255,255,0.10)'); hg.addColorStop(1, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = hg; ctx.fill();
}

/**
 * Dibuja el reloj completo centrado en (x, y) con la escala dada.
 * Con `frameOnly` omite la sombra y deja la pantalla transparente.
 */
export function drawDevice(ctx, state, { x, y, scale, frameOnly = false }) {
  const frame = findById(FRAMES, state.frame);
  const finish = findById(FINISHES, state.finish);
  const shadow = state.shadow / 100;
  const r = frame.screen.radius;
  const env = { frame };
  const view = viewOf(state, frame);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.save();
  applyMidDepth(ctx, view);
  if (!frameOnly && shadow > 0) frame.drawShadow(ctx, shadow, scale);
  ctx.restore();
  if (view.back) drawCaseSide(ctx, frame, finish, view);
  ctx.save();
  applyMidDepth(ctx, view);
  frame.drawButtons(ctx, { finish });
  ctx.restore();

  // Cara del reloj: todo lo que sigue usa coordenadas del marco estrechadas por el giro.
  ctx.scale(view.squeeze, 1);
  frame.drawBody(ctx, { finish, ticks: state.ticks });

  ctx.save();
  frame.screenPath(ctx);
  ctx.clip();
  if (frameOnly) punchScreen(ctx, r);
  else paintScreen(ctx, r, state.screenshot);
  shadeScreen(ctx, r);
  drawEffects(ctx, activeEffects(state, 'screen'), env);
  ctx.restore();

  frame.screenPath(ctx);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  drawEffects(ctx, activeEffects(state, 'device'), env);
  ctx.restore();
}
