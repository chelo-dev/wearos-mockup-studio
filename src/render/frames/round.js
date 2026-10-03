import { circlePath, roundRectPath } from '../../lib/canvas.js';
import { metalGradient } from '../materials.js';

/** Reloj redondo con corona y botón lateral. Unidades de diseño: lienzo de 512 × 512. */
export default {
  id: 'round',
  label: 'Redondo',
  size: 512,
  caseRadius: 244,
  screen: { radius: 225, hint: '450×450, redondo' },
  strap: { halfWidth: 120, endHalfWidth: 108, overscan: 30, occlusion: [236, 330], fade: [250, 430] },
  highlights: [
    { x: -170.5, y: -170.5, size: 28, alpha: 1 },
    { x: 171, y: 169, size: 13, alpha: 0.5 },
  ],

  screenPath(ctx) {
    circlePath(ctx, 0, 0, 225);
  },

  drawShadow(ctx, strength, scale) {
    const k = strength, s = scale;
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.shadowColor = 'rgba(0,0,0,' + (0.55 * k) + ')';
    ctx.shadowBlur = 80 * s * k + 1;
    ctx.shadowOffsetY = 44 * s * k;
    circlePath(ctx, 0, 0, 240); ctx.fill();
    ctx.shadowColor = 'rgba(0,0,0,' + (0.45 * k) + ')';
    ctx.shadowBlur = 16 * s;
    ctx.shadowOffsetY = 8 * s * k;
    circlePath(ctx, 0, 0, 240); ctx.fill();
    ctx.restore();
  },

  drawBody(ctx, { finish, ticks }) {
    // Corona y botón lateral
    const cg = ctx.createLinearGradient(0, -27, 0, 27);
    cg.addColorStop(0, finish.crown[0]); cg.addColorStop(0.55, finish.crown[1]); cg.addColorStop(1, finish.crown[1]);
    ctx.save(); ctx.rotate(-0.62);
    roundRectPath(ctx, 226, -13, 24, 26, 6); ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    roundRectPath(ctx, 224, -27, 31, 54, 7); ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let y = -21; y <= 21; y += 4) { ctx.beginPath(); ctx.moveTo(238, y); ctx.lineTo(253, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(232, -24.5); ctx.lineTo(251, -24.5); ctx.stroke();

    // Caja metálica
    circlePath(ctx, 0, 0, 244); ctx.fillStyle = metalGradient(ctx, finish, -2.3, 244); ctx.fill();
    const lg = ctx.createLinearGradient(-244, -244, 244, 244);
    lg.addColorStop(0, 'rgba(255,255,255,0.30)'); lg.addColorStop(0.45, 'rgba(255,255,255,0)');
    lg.addColorStop(0.55, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.38)');
    circlePath(ctx, 0, 0, 244); ctx.fillStyle = lg; ctx.fill();
    const rim = ctx.createLinearGradient(-244, -244, 244, 244);
    rim.addColorStop(0, 'rgba(255,255,255,0.75)'); rim.addColorStop(0.5, 'rgba(255,255,255,0.05)'); rim.addColorStop(1, 'rgba(0,0,0,0.45)');
    circlePath(ctx, 0, 0, 243.3); ctx.strokeStyle = rim; ctx.lineWidth = 1.4; ctx.stroke();

    // Escalón biselado
    circlePath(ctx, 0, 0, 237.5); ctx.fillStyle = metalGradient(ctx, finish, 0.9, 237.5); ctx.fill();
    const bv = ctx.createLinearGradient(-238, -238, 238, 238);
    bv.addColorStop(0, 'rgba(0,0,0,0.38)'); bv.addColorStop(0.5, 'rgba(0,0,0,0.05)'); bv.addColorStop(1, 'rgba(255,255,255,0.28)');
    circlePath(ctx, 0, 0, 237.5); ctx.fillStyle = bv; ctx.fill();

    // Bisel oscuro
    circlePath(ctx, 0, 0, 234); ctx.fillStyle = finish.bezel; ctx.fill();
    const bz = ctx.createLinearGradient(-234, -234, 234, 234);
    bz.addColorStop(0, 'rgba(255,255,255,0.10)'); bz.addColorStop(0.5, 'rgba(255,255,255,0.01)'); bz.addColorStop(1, 'rgba(255,255,255,0.05)');
    circlePath(ctx, 0, 0, 234); ctx.fillStyle = bz; ctx.fill();

    if (ticks) {
      for (let i = 0; i < 60; i++) {
        const a = i / 60 * Math.PI * 2, major = i % 5 === 0;
        const r0 = major ? 226.5 : 229, r1 = 232.5;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.strokeStyle = major ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.22)'; ctx.lineWidth = major ? 1.6 : 1; ctx.stroke();
      }
    }
  },
};
