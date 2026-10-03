import { circlePath, roundRectPath, wrapText } from '../lib/canvas.js';
import { luminance } from '../lib/color.js';
import { findById } from '../lib/registry.js';
import { TITLE_FONTS } from '../config/typography.js';

/** Una línea por funcionalidad; se ignoran viñetas escritas a mano y líneas vacías. */
function parseFeatures(text) {
  return String(text).split('\n').map((t) => t.replace(/^\s*[-•*·]\s*/, '').trim()).filter(Boolean);
}

/**
 * Bloque de título, subtítulo y lista con viñetas dentro de `box`.
 * Si no cabe, reduce la escala tipográfica hasta un 92 % por paso.
 */
export function drawFeatureList(ctx, { box, unit, light }, state) {
  const items = parseFeatures(state.features);
  const tone = state.textTone === 'auto' ? (light ? 'dark' : 'light') : state.textTone;
  const col = tone === 'dark' ? '#141413' : '#fbfaf7';
  const subCol = tone === 'dark' ? 'rgba(20,20,19,0.72)' : 'rgba(251,250,247,0.78)';
  const TF = findById(TITLE_FONTS, state.titleFont);
  const checkCol = luminance(state.accent) > 0.45 ? '#141413' : '#fbfaf7';

  // Calcula las operaciones de dibujo y la altura total para una escala dada.
  const build = (uu) => {
    const ops = []; let y = 0;
    const T = 80 * uu * TF.scale, S = 31 * uu, I = 36 * uu;
    if (String(state.title).trim()) {
      ctx.font = TF.weight + ' ' + T + 'px ' + TF.family;
      wrapText(ctx, state.title, box.w).forEach((l) => { ops.push({ t: 'txt', font: ctx.font, color: col, x: 0, y: y, text: l }); y += T * 1.06; });
    }
    if (String(state.subtitle).trim()) {
      y += 10 * uu; ctx.font = '500 ' + S + 'px Manrope, sans-serif';
      wrapText(ctx, state.subtitle, box.w).forEach((l) => { ops.push({ t: 'txt', font: ctx.font, color: subCol, x: 0, y: y, text: l }); y += S * 1.35; });
    }
    if (items.length) {
      if (y > 0) { y += 34 * uu; ops.push({ t: 'bar', x: 0, y: y, w: 72 * uu, h: 5 * uu }); y += 5 * uu + 38 * uu; }
      const bd = I * 1.02, gx = 22 * uu;
      ctx.font = '600 ' + I + 'px Manrope, sans-serif';
      items.forEach((it, idx) => {
        ops.push({ t: 'dot', x: bd / 2, y: y + I * 0.62, r: bd / 2 });
        wrapText(ctx, it, box.w - bd - gx).forEach((l) => { ops.push({ t: 'txt', font: ctx.font, color: col, x: bd + gx, y: y, text: l }); y += I * 1.34; });
        if (idx < items.length - 1) y += 16 * uu;
      });
    }
    return { ops: ops, h: y };
  };

  let f = 1, lay = build(unit);
  for (let i = 0; i < 16 && lay.h > box.h; i++) { f *= 0.92; lay = build(unit * f); }
  const ox = box.x, oy = box.y + Math.max(0, (box.h - lay.h) / 2);

  ctx.save(); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  lay.ops.forEach((op) => {
    if (op.t === 'txt') { ctx.font = op.font; ctx.fillStyle = op.color; ctx.fillText(op.text, ox + op.x, oy + op.y); }
    else if (op.t === 'bar') { roundRectPath(ctx, ox + op.x, oy + op.y, op.w, op.h, op.h / 2); ctx.fillStyle = state.accent; ctx.fill(); }
    else if (op.t === 'dot') {
      const x = ox + op.x, y = oy + op.y, r = op.r;
      circlePath(ctx, x, y, r); ctx.fillStyle = state.accent; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - r * 0.4, y + r * 0.02); ctx.lineTo(x - r * 0.1, y + r * 0.32); ctx.lineTo(x + r * 0.42, y - r * 0.3);
      ctx.strokeStyle = checkCol; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
  });
  ctx.restore();
}
