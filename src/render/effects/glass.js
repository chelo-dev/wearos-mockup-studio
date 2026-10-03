/** Radio de pantalla para el que están diseñadas las medidas; se escala al del marco. */
const DESIGN_RADIUS = 225;

export default {
  id: 'glass',
  label: 'Reflejo del cristal',
  layer: 'screen',
  enabledByDefault: true,
  draw(ctx, { frame }) {
    const k = frame.screen.radius / DESIGN_RADIUS;
    ctx.scale(k, k);
    const gg = ctx.createLinearGradient(-225, -225, 60, 60);
    gg.addColorStop(0, 'rgba(255,255,255,0.24)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath(); ctx.arc(0, 0, 226, 0, Math.PI * 2); ctx.arc(30, 40, 238, 0, Math.PI * 2);
    ctx.fillStyle = gg; ctx.fill('evenodd');
    const sh = ctx.createLinearGradient(0, -225, 0, 225);
    sh.addColorStop(0, 'rgba(255,255,255,0.07)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = sh; ctx.fillRect(-230, -230, 460, 460);
    const hs = ctx.createRadialGradient(-120, -150, 0, -120, -150, 110);
    hs.addColorStop(0, 'rgba(255,255,255,0.08)'); hs.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hs; ctx.fillRect(-230, -230, 460, 460);
  },
};
