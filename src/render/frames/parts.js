import { circlePath, roundRectPath } from '../../lib/canvas.js';
import { metalGradient } from '../materials.js';

/** Piezas comunes de los marcos. Todas trabajan en unidades de diseño con origen en el centro. */

/** Sombra proyectada de una caja redonda de radio `radius` (strength 0–1). */
export function drawCaseShadow(ctx, radius, strength, scale) {
  const k = strength, s = scale;
  ctx.save();
  ctx.fillStyle = '#000';
  ctx.shadowColor = 'rgba(0,0,0,' + (0.55 * k) + ')';
  ctx.shadowBlur = 80 * s * k + 1;
  ctx.shadowOffsetY = 44 * s * k;
  circlePath(ctx, 0, 0, radius); ctx.fill();
  ctx.shadowColor = 'rgba(0,0,0,' + (0.45 * k) + ')';
  ctx.shadowBlur = 16 * s;
  ctx.shadowOffsetY = 8 * s * k;
  circlePath(ctx, 0, 0, radius); ctx.fill();
  ctx.restore();
}

/** Degradado vertical de la corona y los botones. */
function crownGradient(ctx, finish, half) {
  const g = ctx.createLinearGradient(0, -half, 0, half);
  g.addColorStop(0, finish.crown[0]); g.addColorStop(0.55, finish.crown[1]); g.addColorStop(1, finish.crown[1]);
  return g;
}

/**
 * Corona a las 3 en punto: cilindro de `x0` a `x1` y semialto `half`.
 * `ridges` es la separación del moleteado (0 = corona lisa).
 */
export function drawCrown(ctx, finish, { x0, x1, half, radius = 7, ridges = 4 }) {
  roundRectPath(ctx, x0, -half, x1 - x0, 2 * half, radius);
  ctx.fillStyle = crownGradient(ctx, finish, half); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  if (ridges) {
    ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let y = -half + 6; y <= half - 6; y += ridges) {
      ctx.beginPath(); ctx.moveTo(x0 + 14, y); ctx.lineTo(x1 - 2, y); ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(x0 + 8, -half + 2.5); ctx.lineTo(x1 - 4, -half + 2.5); ctx.stroke();
}

/** Pulsador plano girado `angle` radianes desde las 3 en punto. */
export function drawButton(ctx, finish, { angle, x0, x1, half, radius = 6 }) {
  ctx.save(); ctx.rotate(angle);
  roundRectPath(ctx, x0, -half, x1 - x0, 2 * half, radius);
  ctx.fillStyle = crownGradient(ctx, finish, half); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

/** Disco metálico pulido con brillo diagonal y filo iluminado arriba a la izquierda. */
export function drawMetalDisc(ctx, finish, radius, rotation = -2.3) {
  circlePath(ctx, 0, 0, radius); ctx.fillStyle = metalGradient(ctx, finish, rotation, radius); ctx.fill();
  const lg = ctx.createLinearGradient(-radius, -radius, radius, radius);
  lg.addColorStop(0, 'rgba(255,255,255,0.30)'); lg.addColorStop(0.45, 'rgba(255,255,255,0)');
  lg.addColorStop(0.55, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.38)');
  circlePath(ctx, 0, 0, radius); ctx.fillStyle = lg; ctx.fill();
  const rim = ctx.createLinearGradient(-radius, -radius, radius, radius);
  rim.addColorStop(0, 'rgba(255,255,255,0.75)'); rim.addColorStop(0.5, 'rgba(255,255,255,0.05)'); rim.addColorStop(1, 'rgba(0,0,0,0.45)');
  circlePath(ctx, 0, 0, radius - 0.7); ctx.strokeStyle = rim; ctx.lineWidth = 1.4; ctx.stroke();
}

/** Disco oscuro del bisel interior, de radio `outer`, con un leve brillo. */
export function drawDarkRing(ctx, finish, outer) {
  circlePath(ctx, 0, 0, outer); ctx.fillStyle = finish.bezel; ctx.fill();
  const g = ctx.createLinearGradient(-outer, -outer, outer, outer);
  g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0.01)'); g.addColorStop(1, 'rgba(255,255,255,0.05)');
  circlePath(ctx, 0, 0, outer); ctx.fillStyle = g; ctx.fill();
}

/** Brillo especular sobre el arco de radio `r` entre los ángulos `a0` y `a1`, más intenso en el centro. */
export function glint(ctx, r, a0, a1, width, alpha) {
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

/** 60 marcas de minuto entre `inner` (las de cada 5) y `outer`. */
export function drawTicks(ctx, { inner, minor, outer, alpha = 1 }) {
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2, major = i % 5 === 0;
    const r0 = major ? inner : minor;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
    ctx.strokeStyle = 'rgba(255,255,255,' + (major ? 0.6 : 0.22) * alpha + ')'; ctx.lineWidth = major ? 1.6 : 1; ctx.stroke();
  }
}

/**
 * Escala grabada sobre un bisel metálico: marcas de minuto entre `inner` y
 * `outer` y números (cada `every` minutos) centrados en `textRadius`.
 * El grabado es un trazo oscuro con un filo claro desplazado hacia abajo.
 */
export function drawEngravedScale(ctx, { inner, minor, outer, textRadius, every, fontSize }) {
  const pass = (color, dy) => {
    ctx.save(); ctx.translate(0, dy);
    ctx.strokeStyle = color; ctx.fillStyle = color;
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2 - Math.PI / 2;
      if (i % every === 0) {
        ctx.save(); ctx.rotate(a + Math.PI / 2);
        ctx.fillText(String(i || 60), 0, -textRadius);
        ctx.restore();
        continue;
      }
      const major = i % 5 === 0, r0 = major ? inner : minor;
      ctx.lineWidth = major ? 2.2 : 1.1;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer); ctx.stroke();
    }
    ctx.restore();
  };
  ctx.save();
  ctx.font = '600 ' + fontSize + 'px Manrope, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  pass('rgba(255,255,255,0.28)', 0.8);
  pass('rgba(0,0,0,0.55)', 0);
  ctx.restore();
}
