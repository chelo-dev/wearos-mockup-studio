import { findById } from '../lib/registry.js';
import { VIEWS } from '../config/views.js';

/**
 * Proyección ortográfica del giro del reloj (ver config/views.js): la cara
 * se estrecha en horizontal por `squeeze` y la trasera de la caja queda
 * desplazada `back` unidades de diseño. Lo que cuelga del canto (botones,
 * asas, correa) se dibuja a media profundidad, `back / 2`.
 */
export function viewOf(state, frame) {
  const a = findById(VIEWS, state.view).angle * Math.PI / 180;
  return { squeeze: Math.cos(a), back: -frame.depth * Math.sin(a) };
}

/** Aplica a `ctx` la proyección a media profundidad. */
export function applyMidDepth(ctx, { squeeze, back }) {
  ctx.translate(back / 2, 0);
  ctx.scale(squeeze, 1);
}
