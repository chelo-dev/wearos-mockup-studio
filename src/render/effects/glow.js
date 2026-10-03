export default {
  id: 'glow',
  label: 'Resplandor',
  layer: 'background',
  enabledByDefault: true,
  draw(ctx, { width, height, cx, cy, deviceRadius: R, light }) {
    const g = ctx.createRadialGradient(cx, cy - R * 0.1, 0, cx, cy, R * 2.2);
    g.addColorStop(0, light ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.30)');
    g.addColorStop(0.45, light ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  },
};
