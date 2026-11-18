import rings from './rings.js';
import glow from './glow.js';
import grain from './grain.js';
import edges from './edges.js';
import ambient from './ambient.js';
import glass from './glass.js';
import screenBorder from './screen-border.js';
import sparkle from './sparkle.js';

/**
 * Registro de efectos visuales. Para añadir uno, crea un módulo en esta
 * carpeta y agrégalo a la lista: su casilla (y sus deslizadores, si tiene
 * `params`) aparece sola en «Efectos». El orden de la lista es el orden de
 * dibujo dentro de cada capa.
 *
 * Contrato: { id, label, layer, enabledByDefault, params?, draw(ctx, env, values) }
 *   params  [{ id, label, min, max, step, value, unit }] ajustes con
 *           deslizador; `value` es el inicial. `draw` recibe en `values` el
 *           valor actual de cada uno por su `id`.
 * Cada `draw` corre entre ctx.save()/restore(), así que puede cambiar el
 * estado del contexto libremente. Capas:
 *   'background'  Sobre el fondo, antes de la correa y el reloj. Coordenadas
 *                 del lienzo. env = { width, height, cx, cy, deviceRadius, unit, light }
 *   'body'        Sobre la foto del reloj, en un lienzo aparte que solo
 *                 contiene la foto (se puede recortar o teñir sin tocar el
 *                 fondo). Coordenadas locales del marco, sin el estrechado del
 *                 giro; `scale` son px del lienzo por unidad. Solo en marcos
 *                 con foto. env = { frame, scale, palette } (`palette`: colores del fondo)
 *   'screen'      Dentro de la pantalla, recortado a su forma. Coordenadas
 *                 locales del marco. env = { frame }
 *   'device'      Encima del reloj ya dibujado. Coordenadas locales del
 *                 marco. env = { frame }
 */
export const EFFECTS = [rings, glow, grain, edges, ambient, glass, screenBorder, sparkle];

/** Estado inicial de un efecto: { on, ...valores iniciales de sus params }. */
export function effectDefaults(fx) {
  return { on: fx.enabledByDefault, ...Object.fromEntries((fx.params || []).map((p) => [p.id, p.value])) };
}

/** Efectos activos de una capa, en orden de dibujo. */
export function activeEffects(state, layer) {
  return EFFECTS.filter((fx) => fx.layer === layer && state.effects[fx.id].on);
}

/** Dibuja los efectos activos de `layer`, cada uno con sus valores actuales. */
export function drawEffects(ctx, state, layer, env) {
  activeEffects(state, layer).forEach((fx) => {
    ctx.save();
    fx.draw(ctx, env, state.effects[fx.id]);
    ctx.restore();
  });
}
