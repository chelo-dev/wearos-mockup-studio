import { circlePath, roundRectPath } from '../../lib/canvas.js';
import { conicGradient, metalGradient } from '../materials.js';
import { drawCaseShadow, drawTicks, glint } from './parts.js';

/** Reflejo de espejo de los chaflanes pulidos: bandas de entorno muy contrastadas. */
const POLISH = [
  [0, 'rgba(255,255,255,0.7)'], [0.1, 'rgba(0,0,0,0.5)'], [0.28, 'rgba(255,255,255,0.2)'],
  [0.45, 'rgba(0,0,0,0.6)'], [0.6, 'rgba(255,255,255,0.8)'], [0.8, 'rgba(0,0,0,0.45)'], [1, 'rgba(255,255,255,0.7)'],
];

/** Brillo anisótropo del satinado circular: dos lóbulos claros enfrentados (arriba a la izquierda y abajo a la derecha). */
const SATIN_SHEEN = [
  [0, 'rgba(255,255,255,0.24)'], [0.25, 'rgba(0,0,0,0.14)'], [0.5, 'rgba(255,255,255,0.16)'],
  [0.75, 'rgba(0,0,0,0.18)'], [1, 'rgba(255,255,255,0.24)'],
];

/** Tonos de las caras visibles de la corona facetada, de arriba abajo (luz cenital). */
const CROWN_FACETS = ['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.12)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.55)'];

/** Pseudoaleatorio fijo en [0, 1): la vista previa y la exportación dibujan las mismas vetas. */
const hash = (i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Chaflán pulido de radio exterior `outer`; `slope` sombrea su caída (claro → oscuro de dentro afuera). */
function drawChamfer(ctx, finish, { inner, outer, rotation, slope }) {
  circlePath(ctx, 0, 0, outer);
  ctx.fillStyle = metalGradient(ctx, finish, rotation, outer); ctx.fill();
  ctx.fillStyle = conicGradient(ctx, rotation, outer, POLISH); ctx.fill();
  const sg = ctx.createRadialGradient(0, 0, inner, 0, 0, outer);
  sg.addColorStop(0, slope[0]); sg.addColorStop(1, slope[1]);
  ctx.fillStyle = sg; ctx.fill();
}

/** Cara superior del bisel con satinado circular: metal mate, brillo anisótropo y vetas concéntricas. */
function drawSatin(ctx, finish, inner, outer) {
  circlePath(ctx, 0, 0, outer);
  ctx.fillStyle = metalGradient(ctx, finish, 0.6, outer); ctx.fill();
  ctx.fillStyle = conicGradient(ctx, -Math.PI * 0.75, outer, SATIN_SHEEN); ctx.fill();
  ctx.lineWidth = 0.45;
  for (let i = 0, r = inner; r < outer; r += 0.32, i++) {
    const v = hash(i) - 0.5;
    ctx.strokeStyle = v > 0 ? 'rgba(255,255,255,' + v * 0.16 + ')' : 'rgba(0,0,0,' + -v * 0.2 + ')';
    circlePath(ctx, 0, 0, r); ctx.stroke();
  }
}

/** Filo fino en el radio `r` (arista entre dos superficies). */
function edge(ctx, r, color, width) {
  circlePath(ctx, 0, 0, r); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

/** Corona octogonal a las 3 en punto, con tija y ranura junto a la punta. */
function drawFacetedCrown(ctx, finish, { x0, x1, half }) {
  const [light, dark] = finish.crown;
  const vg = ctx.createLinearGradient(0, -half, 0, half);
  vg.addColorStop(0, light); vg.addColorStop(0.5, finish.stops[0]); vg.addColorStop(1, dark);

  roundRectPath(ctx, x0 - 8, -half * 0.36, 10, half * 0.72, 2);
  ctx.fillStyle = vg; ctx.fill();

  ctx.save();
  roundRectPath(ctx, x0, -half, x1 - x0, 2 * half, 4);
  ctx.fillStyle = vg; ctx.fill();
  ctx.clip();
  // Ocho caras con un vértice hacia el espectador: se ven cuatro, de alto half·Δsin.
  CROWN_FACETS.forEach((shade, k) => {
    const y0 = half * Math.sin(-Math.PI / 2 + k * Math.PI / 4), y1 = half * Math.sin(-Math.PI / 4 + k * Math.PI / 4);
    ctx.fillStyle = shade; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (k) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0, y0 - 0.4, x1 - x0, 0.8); }
  });
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x1 - 8, -half, 1.4, 2 * half);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x1 - 6.6, -half, 0.8, 2 * half);
  ctx.restore();

  roundRectPath(ctx, x0, -half, x1 - x0, 2 * half, 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke();
}

/**
 * Reloj de alta relojería: bisel ancho con satinado circular entre dos
 * chaflanes pulidos, aro inclinado bajo el cristal y corona facetada
 * (inspirado en relojes automáticos de acero). Lienzo de 576 × 576: la caja
 * es más ancha que la de los demás marcos para la misma pantalla de 450 px.
 */
export default {
  id: 'realistic',
  label: 'Realista',
  size: 576,
  caseRadius: 262,
  depth: 84,
  screen: { radius: 225, hint: '450×450, redondo' },
  strap: { halfWidth: 128, endHalfWidth: 112, overscan: 30, occlusion: [254, 352], fade: [270, 462], lugs: { width: 28, length: 48 } },
  highlights: [
    { x: -184, y: -184, size: 28, alpha: 1 },
    { x: 185, y: 183, size: 13, alpha: 0.5 },
  ],

  screenPath(ctx) {
    circlePath(ctx, 0, 0, 225);
  },

  drawShadow(ctx, strength, scale) {
    drawCaseShadow(ctx, 258, strength, scale);
  },

  drawButtons(ctx, { finish }) {
    drawFacetedCrown(ctx, finish, { x0: 258, x1: 286, half: 31 });
  },

  drawBody(ctx, { finish, ticks }) {
    // Chaflán exterior pulido: cae hacia el canto de la caja.
    drawChamfer(ctx, finish, { inner: 254, outer: 262, rotation: -2.3, slope: ['rgba(255,255,255,0.2)', 'rgba(0,0,0,0.45)'] });
    glint(ctx, 258, 0.25, 1.3, 4, 0.95);
    glint(ctx, 258, -2.7, -1.7, 2.6, 0.7);
    edge(ctx, 261.5, 'rgba(0,0,0,0.45)', 1);

    drawSatin(ctx, finish, 238, 254);
    edge(ctx, 254, 'rgba(255,255,255,0.45)', 0.9);
    edge(ctx, 253.2, 'rgba(0,0,0,0.18)', 0.6);

    // Chaflán interior pulido: baja hacia el cristal y recibe la luz de frente.
    drawChamfer(ctx, finish, { inner: 230, outer: 238, rotation: 0.85, slope: ['rgba(0,0,0,0.45)', 'rgba(255,255,255,0.15)'] });
    glint(ctx, 234, -2.6, -1.5, 3.4, 0.85);
    glint(ctx, 234, 0.4, 1.3, 2.2, 0.45);
    edge(ctx, 238, 'rgba(255,255,255,0.5)', 0.9);

    // Aro inclinado bajo el cristal, en sombra junto al chaflán.
    circlePath(ctx, 0, 0, 230); ctx.fillStyle = finish.bezel; ctx.fill();
    const fg = ctx.createRadialGradient(0, 0, 225, 0, 0, 230);
    fg.addColorStop(0, 'rgba(255,255,255,0.07)'); fg.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = fg; ctx.fill();
    if (ticks) drawTicks(ctx, { inner: 225.8, minor: 227.2, outer: 229.4, alpha: 0.75 });
  },
};
