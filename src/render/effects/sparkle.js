import { circlePath } from '../../lib/canvas.js';

function drawStar(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.9);
  halo.addColorStop(0, 'rgba(255,255,255,' + (0.55 * alpha) + ')'); halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo; circlePath(ctx, 0, 0, size * 0.9); ctx.fill();
  const ray = (len, w) => {
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(w, -w); ctx.lineTo(len, 0); ctx.lineTo(w, w);
    ctx.lineTo(0, len); ctx.lineTo(-w, w); ctx.lineTo(-len, 0); ctx.lineTo(-w, -w); ctx.closePath(); ctx.fill();
  };
  ctx.fillStyle = 'rgba(255,255,255,' + (0.95 * alpha) + ')'; ray(size, size * 0.08);
  ctx.rotate(Math.PI / 4); ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * alpha) + ')'; ray(size * 0.45, size * 0.06);
  ctx.restore();
}

export default {
  id: 'sparkle',
  label: 'Destellos',
  layer: 'device',
  enabledByDefault: true,
  draw(ctx, { frame }) {
    frame.highlights.forEach((h) => drawStar(ctx, h.x, h.y, h.size, h.alpha));
  },
};
