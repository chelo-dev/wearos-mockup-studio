import rings from './rings.js';
import glow from './glow.js';
import grain from './grain.js';
import glass from './glass.js';
import sparkle from './sparkle.js';

/**
 * Registro de efectos visuales. Para añadir uno, crea un módulo en esta
 * carpeta y agrégalo a la lista: su casilla aparece sola en «Efectos».
 * El orden de la lista es el orden de dibujo dentro de cada capa.
 *
 * Contrato: { id, label, layer, enabledByDefault, draw(ctx, env) }
 * Cada `draw` corre entre ctx.save()/restore(), así que puede cambiar el
 * estado del contexto libremente. Capas:
 *   'background'  Sobre el fondo, antes de la correa y el reloj. Coordenadas
 *                 del lienzo. env = { width, height, cx, cy, deviceRadius, unit, light }
 *   'screen'      Dentro de la pantalla, recortado a su forma. Coordenadas
 *                 locales del marco. env = { frame }
 *   'device'      Encima del reloj ya dibujado. Coordenadas locales del
 *                 marco. env = { frame }
 */
export const EFFECTS = [rings, glow, grain, glass, sparkle];

/** Efectos activos de una capa, en orden de dibujo. */
export function activeEffects(state, layer) {
  return EFFECTS.filter((fx) => fx.layer === layer && state.effects[fx.id]);
}

export function drawEffects(ctx, effects, env) {
  effects.forEach((fx) => {
    ctx.save();
    fx.draw(ctx, env);
    ctx.restore();
  });
}
