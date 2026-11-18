/**
 * Medidas y sombra comunes a todos los marcos, para que el reloj ocupe lo
 * mismo y la sombra y los efectos usen las mismas medidas sea cual sea el marco.
 */

/** Radio de la caja en unidades de diseño. */
export const CASE_RADIUS = 244;

/** Grosor visible del canto al girar el reloj (ver config/views.js). */
export const DEPTH = 64;

/** Puntos de brillo sobre el borde para el efecto «Destellos». */
export const HIGHLIGHTS = [
  { x: -170.5, y: -170.5, size: 28, alpha: 1 },
  { x: 171, y: 169, size: 13, alpha: 0.5 },
];

/**
 * Capas de la sombra proyectada (unidades de diseño, a intensidad 1): ambiente
 * amplia, sombra principal de la luz cenital y contacto pegado al reloj.
 */
const SHADOW_LAYERS = [
  { alpha: 0.28, blur: 120, offset: 70 },
  { alpha: 0.42, blur: 48, offset: 26 },
  { alpha: 0.5, blur: 10, offset: 4 },
];

/**
 * Sombra proyectada de la forma que pinta `paint(ctx)` (strength 0–1, `scale`
 * px por unidad). La forma se pinta `away` unidades fuera del lienzo y solo su
 * sombra vuelve a su sitio: así no queda una mancha negra bajo las zonas
 * semitransparentes de la forma.
 */
export function castShadow(ctx, strength, scale, away, paint) {
  ctx.save();
  ctx.translate(0, -away);
  SHADOW_LAYERS.forEach(({ alpha, blur, offset }) => {
    ctx.shadowColor = 'rgba(0,0,0,' + alpha * strength + ')';
    ctx.shadowBlur = blur * scale * strength + 1;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = (offset * strength + away) * scale;
    paint(ctx);
  });
  ctx.restore();
}
