import { circlePath, scratchContext } from '../lib/canvas.js';
import { findById } from '../lib/registry.js';
import { FRAMES } from './frames/index.js';
import { activeEffects, drawEffects } from './effects/index.js';
import { gradientColors } from './background.js';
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
  ctx.fillStyle = 'rgba(236,235,231,0.42)'; ctx.font = '500 15px "JetBrains Mono", monospace'; ctx.fillText('450 × 450 px', 0, 22);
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
  // Sombra que el bisel proyecta sobre la pantalla con la luz cenital.
  // Se rellena un anillo por fuera del recorte: solo su sombra cae dentro.
  const px = ctx.getTransform().d; // px del lienzo por unidad (vertical)
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r + 60, 0, Math.PI * 2); ctx.arc(0, 0, r, 0, Math.PI * 2, true);
  ctx.fillStyle = '#000';
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = r * 0.1 * px; ctx.shadowOffsetY = r * 0.04 * px;
  ctx.fill();
  ctx.restore();
}

/**
 * Canto lateral que asoma al girar el reloj: la silueta extruida desde la cara
 * (x = 0) hasta la trasera (x = `back`), pintada con el color del borde de la
 * foto en ese lado (caja, botones y correa) y sombreada hacia la trasera. Se
 * compone en un lienzo auxiliar a la resolución final (`scale` px por unidad).
 */
function drawCaseSide(ctx, frame, { squeeze, back }, scale) {
  const { silhouette, edges, size, caseRadius } = frame;
  const span = Math.abs(back), dir = Math.sign(back);
  const w = Math.ceil((size + span) * scale) + 2, h = Math.ceil(size * scale) + 2;
  const o = scratchContext('case-side', w, h);
  // Origen del marco en el lienzo auxiliar: centrado entre la cara y la trasera.
  o.setTransform(scale, 0, 0, scale, w / 2 - back / 2 * scale, h / 2);
  const steps = Math.ceil(span * 2);
  for (let i = 0; i < steps; i++) {
    o.save();
    o.translate(back * (1 - i / steps), 0);
    o.scale(squeeze, 1);
    o.drawImage(silhouette, -size / 2, -size / 2, size, size);
    o.restore();
  }
  o.globalCompositeOperation = 'source-in';
  o.imageSmoothingEnabled = true;
  o.drawImage(edges[dir < 0 ? 0 : 1], -size, -size / 2, size * 2 + span, size);

  // Sombra: oscuro en la trasera, más claro junto a la cara, con un filo de luz arriba.
  o.globalCompositeOperation = 'source-atop';
  const edge = dir * caseRadius * squeeze;
  const hg = o.createLinearGradient(back + edge, 0, edge, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0.7)'); hg.addColorStop(0.55, 'rgba(0,0,0,0.38)'); hg.addColorStop(1, 'rgba(0,0,0,0.12)');
  o.fillStyle = hg; o.fillRect(-size, -size, size * 2 + span, size * 2);
  const vg = o.createLinearGradient(0, -caseRadius, 0, caseRadius);
  vg.addColorStop(0, 'rgba(255,255,255,0.18)'); vg.addColorStop(0.4, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.25)');
  o.fillStyle = vg; o.fillRect(-size, -size, size * 2 + span, size * 2);

  ctx.drawImage(o.canvas, back / 2 - w / 2 / scale, -h / 2 / scale, w / scale, h / scale);
}

/**
 * La foto del reloj. Con efectos de capa 'body' se pinta antes en un lienzo
 * auxiliar a la resolución final (`scale` px por unidad), para que los
 * efectos recorten o tiñan solo la foto y no lo que ya hay debajo.
 */
function drawBody(ctx, frame, state, scale) {
  if (!frame.silhouette || !activeEffects(state, 'body').length) {
    frame.drawBody(ctx);
    return;
  }
  const side = Math.ceil(frame.size * scale);
  const px = side / frame.size;
  const o = scratchContext('body', side, side);
  o.setTransform(px, 0, 0, px, side / 2, side / 2);
  frame.drawBody(o);
  drawEffects(o, state, 'body', { frame, scale: px, palette: gradientColors(state) });
  ctx.drawImage(o.canvas, -frame.size / 2, -frame.size / 2, frame.size, frame.size);
}

/**
 * Dibuja el reloj completo centrado en (x, y) con la escala dada.
 * Con `frameOnly` omite la sombra y deja la pantalla transparente.
 */
export function drawDevice(ctx, state, { x, y, scale, frameOnly = false }) {
  const frame = findById(FRAMES, state.frame);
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
  if (view.back && frame.edges) drawCaseSide(ctx, frame, view, scale);

  // Cara del reloj: todo lo que sigue usa coordenadas del marco estrechadas por el giro.
  ctx.scale(view.squeeze, 1);
  drawBody(ctx, frame, state, scale);

  ctx.save();
  frame.screenPath(ctx);
  ctx.clip();
  if (frameOnly) punchScreen(ctx, r);
  else paintScreen(ctx, r, state.screenshot);
  if (!frame.bare) shadeScreen(ctx, r);
  drawEffects(ctx, state, 'screen', env);
  ctx.restore();

  if (!frame.bare) {
    frame.screenPath(ctx);
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  drawEffects(ctx, state, 'device', env);
  ctx.restore();
}
