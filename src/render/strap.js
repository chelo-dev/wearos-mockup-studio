import { circlePath, roundRectPath } from '../lib/canvas.js';
import { luminance } from '../lib/color.js';
import { findById } from '../lib/registry.js';
import { getNoiseTile } from '../lib/noise.js';
import { FINISHES } from '../config/finishes.js';

let offscreen = null;

/**
 * Contorno de la correa en unidades del marco: se estrecha de `sw` (junto a
 * la caja, y = 0) a `se` (extremos, y = -top / y = bot).
 */
function strapGeometry(top, bot, sw, se) {
  const widthAt = (y) => sw + (se - sw) * (y < 0 ? -y / top : y / bot);
  return {
    top, bot, sw, se, widthAt,
    trace(o) {
      o.beginPath(); o.moveTo(-se, -top); o.lineTo(se, -top); o.lineTo(sw, 0); o.lineTo(se, bot); o.lineTo(-se, bot); o.lineTo(-sw, 0); o.closePath();
    },
    /** Línea paralela al canto del lado `side` (-1 izquierda, 1 derecha), `inset` hacia dentro. */
    edgeLine(o, side, inset) {
      o.beginPath(); o.moveTo(side * (se - inset), -top); o.lineTo(side * (sw - inset), 0); o.lineTo(side * (se - inset), bot);
    },
    /** Rellena el rectángulo que envuelve la correa (usar con el contorno como recorte). */
    fillAll(o) {
      const hw = Math.max(sw, se);
      o.fillRect(-hw, -top, 2 * hw, top + bot);
    },
  };
}

/** Silicona lisa con filos marcados. */
function paintPlastic(o, g, { color }) {
  o.fillStyle = color; g.fillAll(o);
  o.strokeStyle = 'rgba(255,255,255,0.07)'; o.lineWidth = 1.5;
  [-1, 1].forEach((side) => { g.edgeLine(o, side, 12); o.stroke(); });
}

/** Cuero clásico: grano, cantos teñidos y pespunte a lo largo de ambos bordes. */
function paintLeather(o, g, { color }) {
  o.fillStyle = color; g.fillAll(o);
  o.save();
  o.globalAlpha = 0.16; o.globalCompositeOperation = 'overlay';
  o.fillStyle = o.createPattern(getNoiseTile(), 'repeat'); g.fillAll(o);
  o.restore();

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
 * Materiales de la correa.
 *   usesColor  Si respeta el color elegido (el metal toma el acabado de la caja).
 *   paint(o, geometry, { color, finish, frame })  Pinta el material ya recortado al contorno.
 *   holes      { radius, step, count } orificios de la correa inferior, o null.
 */
export const STRAP_MATERIALS = [
  { id: 'plastic', label: 'Plástico', usesColor: true, paint: paintPlastic, holes: { radius: 6.5, step: 30, count: 9 } },
  { id: 'leather', label: 'Cuero', usesColor: true, paint: paintLeather, holes: { radius: 5, step: 26, count: 7 } },
  { id: 'metal', label: 'Metal', usesColor: false, paint: paintMetal, holes: null },
];

/**
 * Correa vertical que atraviesa el lienzo detrás del reloj. Se pinta en un
 * lienzo auxiliar para poder difuminar sus extremos y proyectar una sola
 * sombra. Medidas (unidades del marco) en `frame.strap`:
 *   halfWidth / endHalfWidth  Semiancho junto a la caja / en los extremos.
 *   overscan                  Cuánto sobresale del borde del lienzo.
 *   occlusion [r0, r1]        Sombra de contacto alrededor de la caja.
 *   fade [cerca, lejos]       Tramo de desvanecimiento (estilo «fade»).
 */
export function drawStrap(ctx, { width: W, height: H, cx, cy, scale: s, frame }, state) {
  const k = state.shadow / 100;
  const m = frame.strap;
  const material = findById(STRAP_MATERIALS, state.strapMaterial);
  if (!offscreen) offscreen = document.createElement('canvas');
  offscreen.width = W;
  offscreen.height = H;
  const o = offscreen.getContext('2d');

  o.save(); o.translate(cx, cy); o.scale(s, s);
  const g = strapGeometry(cy / s + m.overscan, (H - cy) / s + m.overscan, m.halfWidth, m.endHalfWidth);
  o.save();
  g.trace(o); o.clip();
  material.paint(o, g, { color: state.strapColor, finish: findById(FINISHES, state.finish), frame });
  // Volumen cilíndrico y sombra de contacto, comunes a todos los materiales.
  const hg = o.createLinearGradient(-g.sw, 0, g.sw, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0.5)'); hg.addColorStop(0.18, 'rgba(255,255,255,0.08)'); hg.addColorStop(0.5, 'rgba(255,255,255,0.03)');
  hg.addColorStop(0.82, 'rgba(0,0,0,0.12)'); hg.addColorStop(1, 'rgba(0,0,0,0.55)');
  o.fillStyle = hg; g.fillAll(o);
  const ao = o.createRadialGradient(0, 0, m.occlusion[0], 0, 0, m.occlusion[1]);
  ao.addColorStop(0, 'rgba(0,0,0,0.6)'); ao.addColorStop(1, 'rgba(0,0,0,0)');
  o.fillStyle = ao; g.fillAll(o);
  o.restore();
  if (material.holes) punchHoles(o, g, material.holes, frame.caseRadius + 64);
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
