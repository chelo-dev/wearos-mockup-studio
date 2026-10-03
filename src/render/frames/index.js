import round from './round.js';

/**
 * Registro de marcos (modelos de reloj). Para añadir uno, crea un módulo en
 * esta carpeta que cumpla el contrato y agrégalo a la lista; el selector
 * «Modelo» aparece en el panel en cuanto hay más de uno.
 *
 * Contrato (coordenadas locales: origen en el centro, unidades de diseño):
 *   id, label
 *   size          Lado del lienzo de diseño; también tamaño del PNG «Marco».
 *   caseRadius    Radio exterior de la caja (lo usan resplandor y anillos).
 *   screen        { radius, hint }: radio de la pantalla y texto de ayuda.
 *   strap         Medidas de la correa (ver render/strap.js).
 *   highlights    [{ x, y, size, alpha }] puntos para el efecto «Destellos».
 *   screenPath(ctx)                     Traza el contorno de la pantalla.
 *   drawShadow(ctx, strength, scale)    Sombra proyectada (strength 0–1).
 *   drawBody(ctx, { finish, ticks })    Caja, bisel, corona y marcas.
 */
export const FRAMES = [round];
