import { circlePath, roundRectPath } from '../lib/canvas.js';
import { luminance } from '../lib/color.js';
import { findById } from '../lib/registry.js';
import { getNoiseTile } from '../lib/noise.js';
import { FINISHES } from '../config/finishes.js';
import { applyMidDepth, viewOf } from './view.js';

let offscreen = null;

/** Tramo (unidades del marco) en el que la correa pasa del ancho del conector al de los extremos. */
const TAPER = 240;

/**
 * Contorno de la correa en unidades del marco: ancho `sw` bajo la caja
 * (hasta |y| = R), se estrecha hasta `se` a lo largo de TAPER y sigue recta
 * hasta los extremos (y = -top / y = bot).
 */
function strapGeometry(top, bot, R, sw, se) {
  const t = R + TAPER;
  top = Math.max(top, t + 1);
  bot = Math.max(bot, t + 1);
  const widthAt = (y) => {
    const d = Math.abs(y);
    return d <= R ? sw : d >= t ? se : sw + (se - sw) * (d - R) / TAPER;
  };
  // Perfil de un canto, de un extremo al otro: [semiancho, y].
  const profile = [[se, -top], [se, -t], [sw, -R], [sw, R], [se, t], [se, bot]];
  return {
    top, bot, sw, se, widthAt,
    trace(o) {
      o.beginPath();
      profile.forEach(([w, y]) => o.lineTo(w, y));
      profile.slice().reverse().forEach(([w, y]) => o.lineTo(-w, y));
      o.closePath();
    },
    /** Línea paralela al canto del lado `side` (-1 izquierda, 1 derecha), `inset` hacia dentro. */
    edgeLine(o, side, inset) {
      o.beginPath();
      profile.forEach(([w, y]) => o.lineTo(side * (w - inset), y));
    },
    /** Rellena el rectángulo que envuelve la correa (usar con el contorno como recorte). */
    fillAll(o) {
      o.fillRect(-sw, -top, 2 * sw, top + bot);
    },
  };
}

/** Grano fino superpuesto a todo el material. */
function overlayNoise(o, g, alpha, mode) {
  o.save();
  o.globalAlpha = alpha; o.globalCompositeOperation = mode;
  o.fillStyle = o.createPattern(getNoiseTile(), 'repeat'); g.fillAll(o);
  o.restore();
}

/**
 * Fluoroelastómero deportivo (como las correas Active, Sport o de
 * fluorocaucho): acabado mate y una junta donde la banda sale del conector.
 */
function paintSport(o, g, { color, frame }) {
  o.fillStyle = color; g.fillAll(o);
  overlayNoise(o, g, 0.06, 'soft-light');
  const y = frame.caseRadius + 16;
  [-1, 1].forEach((end) => {
    o.fillStyle = 'rgba(0,0,0,0.4)'; o.fillRect(-g.sw, end * y - 0.9, 2 * g.sw, 1.8);
    o.fillStyle = 'rgba(255,255,255,0.08)'; o.fillRect(-g.sw, end * (y + 2.2) - 0.6, 2 * g.sw, 1.2);
  });
}

/** Cuero: grano, cantos teñidos y pespunte a lo largo de ambos bordes. */
function paintLeather(o, g, { color }) {
  o.fillStyle = color; g.fillAll(o);
  overlayNoise(o, g, 0.16, 'overlay');

  o.strokeStyle = 'rgba(0,0,0,0.45)'; o.lineWidth = 5;
  [-1, 1].forEach((side) => { g.edgeLine(o, side, 1.5); o.stroke(); });

  o.strokeStyle = luminance(color) < 0.3 ? 'rgba(242,232,214,0.72)' : 'rgba(40,26,16,0.6)';
  o.lineWidth = 2.2; o.lineCap = 'round'; o.setLineDash([7, 7]);
  [-1, 1].forEach((side) => { g.edgeLine(o, side, 11); o.stroke(); });
  o.setLineDash([]);
}

/** Brazalete metálico de eslabones en tres columnas, con el acabado de la caja. */
function paintMetal(o, g, { finish, frame }) {
  const [light, dark] = finish.crown;
  const [base, shine] = finish.stops;
  const pitch = 34, gap = 3, start = frame.caseRadius + 4;

  // Juntas entre eslabones
  o.fillStyle = finish.bezel; g.fillAll(o);

  // Pieza final bajo la caja y filas de eslabones hacia ambos extremos.
  const rows = [[-start, start]];
  for (let y = start; y < g.bot; y += pitch) rows.push([y + gap, y + pitch]);
  for (let y = -start; y > -g.top; y -= pitch) rows.push([y - pitch, y - gap]);

  rows.forEach(([y0, y1]) => {
    const hw = g.widthAt((y0 + y1) / 2) + 2; // el recorte del contorno define el canto exterior
    const cw = hw * 0.42;
    const relief = o.createLinearGradient(0, y0, 0, y1);
    relief.addColorStop(0, 'rgba(255,255,255,0.22)'); relief.addColorStop(0.35, 'rgba(255,255,255,0)'); relief.addColorStop(1, 'rgba(0,0,0,0.35)');
    [[-cw, cw, true], [cw + gap, hw, false], [-hw, -cw - gap, false]].forEach(([x0, x1, polished]) => {
      const metal = o.createLinearGradient(x0, 0, x1, 0);
      const stops = polished ? [dark, light, shine, base, dark] : [dark, base, light, dark];
      stops.forEach((c, i) => metal.addColorStop(i / (stops.length - 1), c));
      roundRectPath(o, x0, y0, x1 - x0, y1 - y0, 4);
      o.fillStyle = metal; o.fill();
      o.fillStyle = relief; o.fill();
    });
  });
}

/**
 * Volumen común a todos los materiales: sección redondeada (cantos oscuros
 * con un filo de luz) y la curva de la correa alejándose hacia la muñeca.
 */
function shadeVolume(o, g, R, soft) {
  const hg = o.createLinearGradient(-g.sw, 0, g.sw, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0.35)'); hg.addColorStop(0.16, 'rgba(255,255,255,0.07)'); hg.addColorStop(0.32, 'rgba(255,255,255,0.03)');
  hg.addColorStop(0.7, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(0,0,0,0.3)');
  o.fillStyle = hg; g.fillAll(o);

  o.lineJoin = 'round';
  o.strokeStyle = 'rgba(0,0,0,0.38)'; o.lineWidth = 9;
  [-1, 1].forEach((side) => { g.edgeLine(o, side, 0); o.stroke(); });
  if (soft) {
    [[-1, 0.2], [1, 0.08]].forEach(([side, alpha]) => {
      o.strokeStyle = 'rgba(255,255,255,' + alpha + ')'; o.lineWidth = 1.6;
      g.edgeLine(o, side, 5.5); o.stroke();
    });
  }

  // A lo largo: sale del conector hacia el espectador y se curva lejos de él.
  [-1, 1].forEach((end) => {
    const lg = o.createLinearGradient(0, end * R * 0.85, 0, end * (R + 520));
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.1, 'rgba(255,255,255,0.06)');
    lg.addColorStop(0.4, 'rgba(0,0,0,0.05)'); lg.addColorStop(1, 'rgba(0,0,0,0.42)');
    o.fillStyle = lg;
    if (end < 0) o.fillRect(-g.sw, -g.top, 2 * g.sw, g.top);
    else o.fillRect(-g.sw, 0, 2 * g.sw, g.bot);
  });
}

/** Orificios pasantes en la correa inferior: dejan ver el fondo a través. */
function punchHoles(o, g, { radius: r, step, count }, start) {
  for (let i = 0; i < count; i++) {
    const y = start + i * step;
    if (y - r > g.bot) break;
    o.save();
    o.globalCompositeOperation = 'destination-out';
    circlePath(o, 0, y, r); o.fill();
    o.globalCompositeOperation = 'source-over';
    // Pared interior en sombra (mitad superior del hueco)
    circlePath(o, 0, y, r); o.clip();
    circlePath(o, 0, y - r * 0.5, r); o.fillStyle = 'rgba(0,0,0,0.6)'; o.fill();
    o.restore();
    // Labio inferior iluminado
    o.beginPath(); o.arc(0, y, r + 0.8, 0.15 * Math.PI, 0.85 * Math.PI);
    o.strokeStyle = 'rgba(255,255,255,0.16)'; o.lineWidth = 1.4; o.stroke();
  }
}

/**
 * Asas metálicas a ambos lados de la correa, arriba y abajo. Nacen bajo la
 * caja y se curvan hacia la muñeca, por eso se oscurecen hacia la punta.
 */
function drawLugs(o, frame, finish) {
  const { halfWidth, lugs } = frame.strap;
  const R = frame.caseRadius;
  const x0 = halfWidth + 1, x1 = x0 + lugs.width, yB = R * 0.6, yT = R + lugs.length;
  const [light, dark] = finish.crown;
  [-1, 1].forEach((sy) => [-1, 1].forEach((sx) => {
    o.save(); o.scale(sx, sy);
    o.beginPath();
    // Base ensanchada hacia la caja y punta redondeada.
    o.moveTo(x0, yB); o.lineTo(x1 + 14, yB);
    o.bezierCurveTo(x1 + 12, R * 0.92, x1, R + lugs.length * 0.35, x1 - 3, yT - 8);
    o.quadraticCurveTo(x1 - 5, yT + 1, x0 + 6, yT);
    o.quadraticCurveTo(x0, yT, x0, yT - 7);
    o.closePath();
    const mg = o.createLinearGradient(x0, 0, x1, 0);
    mg.addColorStop(0, dark); mg.addColorStop(0.35, finish.stops[1]); mg.addColorStop(0.7, light); mg.addColorStop(1, dark);
    o.fillStyle = mg; o.fill();
    const vg = o.createLinearGradient(0, R * 0.9, 0, yT);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + (sy > 0 ? 0.5 : 0.35) + ')');
    o.fillStyle = vg; o.fill();
    o.strokeStyle = 'rgba(0,0,0,0.4)'; o.lineWidth = 1; o.stroke();
    o.beginPath(); o.moveTo(x0 + 1.5, R * 0.9); o.lineTo(x0 + 1.5, yT - 8);
    o.strokeStyle = 'rgba(255,255,255,0.22)'; o.lineWidth = 1.2; o.stroke();
    o.restore();
  }));
}

/**
 * Materiales de la correa.
 *   usesColor  Si respeta el color elegido (el metal toma el acabado de la caja).
 *   soft       Si el canto es redondeado y elástico (recibe un filo de luz).
 *   paint(o, geometry, { color, finish, frame })  Pinta el material ya recortado al contorno.
 *   holes      { radius, step, count } orificios de la correa inferior, o null.
 */
export const STRAP_MATERIALS = [
  { id: 'sport', label: 'Deportiva', usesColor: true, soft: true, paint: paintSport, holes: { radius: 5, step: 24, count: 9 } },
  { id: 'leather', label: 'Cuero', usesColor: true, soft: false, paint: paintLeather, holes: { radius: 4.5, step: 26, count: 7 } },
  { id: 'metal', label: 'Eslabones', usesColor: false, soft: false, paint: paintMetal, holes: null },
];

/**
 * Correa vertical que atraviesa el lienzo detrás del reloj. Se pinta en un
 * lienzo auxiliar para poder difuminar sus extremos y proyectar una sola
 * sombra. Medidas (unidades del marco) en `frame.strap`:
 *   halfWidth / endHalfWidth  Semiancho junto a la caja / en los extremos.
 *   overscan                  Cuánto sobresale del borde del lienzo.
 *   occlusion [r0, r1]        Sombra de contacto alrededor de la caja.
 *   fade [cerca, lejos]       Tramo de desvanecimiento (estilo «fade»).
 *   lugs                      { width, length } de las asas metálicas, o null
 *                             si la correa entra directamente en la caja.
 */
export function drawStrap(ctx, { width: W, height: H, cx, cy, scale: s, frame }, state) {
  const k = state.shadow / 100;
  const m = frame.strap;
  const R = frame.caseRadius;
  const material = findById(STRAP_MATERIALS, state.strapMaterial);
  const finish = findById(FINISHES, state.finish);
  if (!offscreen) offscreen = document.createElement('canvas');
  offscreen.width = W;
  offscreen.height = H;
  const o = offscreen.getContext('2d');

  o.save(); o.translate(cx, cy); o.scale(s, s);
  applyMidDepth(o, viewOf(state, frame));
  const g = strapGeometry(cy / s + m.overscan, (H - cy) / s + m.overscan, R, m.halfWidth, m.endHalfWidth);
  o.save();
  g.trace(o); o.clip();
  material.paint(o, g, { color: state.strapColor, finish, frame });
  shadeVolume(o, g, R, material.soft);
  const ao = o.createRadialGradient(0, 0, m.occlusion[0], 0, 0, m.occlusion[1]);
  ao.addColorStop(0, 'rgba(0,0,0,0.6)'); ao.addColorStop(1, 'rgba(0,0,0,0)');
  o.fillStyle = ao; g.fillAll(o);
  o.restore();
  if (material.holes) punchHoles(o, g, material.holes, R + 140);
  if (m.lugs) drawLugs(o, frame, finish);
  o.restore();

  if (state.strap === 'fade') {
    const far = m.fade[1] * s, near = m.fade[0] * s;
    const fg = o.createLinearGradient(0, cy - far, 0, cy + far);
    const p = (far - near) / (2 * far);
    fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(p, 'rgba(0,0,0,1)'); fg.addColorStop(1 - p, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
    o.globalCompositeOperation = 'destination-in'; o.fillStyle = fg; o.fillRect(0, 0, W, H); o.globalCompositeOperation = 'source-over';
  }

  ctx.save();
  if (k > 0) { ctx.shadowColor = 'rgba(0,0,0,' + (0.45 * k) + ')'; ctx.shadowBlur = 40 * s * k; ctx.shadowOffsetY = 18 * s * k; }
  ctx.drawImage(offscreen, 0, 0);
  ctx.restore();
}
