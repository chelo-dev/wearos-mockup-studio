import round from './round.js';
import dome from './dome.js';
import rotating from './rotating.js';
import sport from './sport.js';
import realistic from './realistic.js';

/**
 * Registro de marcos (biseles). Para añadir uno, crea un módulo en esta
 * carpeta que cumpla el contrato y agrégalo a la lista; aparece en el
 * selector «Bisel» del panel. Las piezas comunes están en `parts.js`.
 *
 * Contrato (coordenadas locales: origen en el centro, unidades de diseño):
 *   id, label
 *   size          Lado del lienzo de diseño; también tamaño del PNG «Marco».
 *   caseRadius    Radio exterior de la caja (lo usan resplandor, anillos y el canto lateral).
 *   depth         Grosor visible del canto cuando el reloj se gira (ver config/views.js).
 *   screen        { radius, hint }: radio de la pantalla y texto de ayuda.
 *   strap         Medidas de la correa y sus asas (ver render/strap.js).
 *   highlights    [{ x, y, size, alpha }] puntos para el efecto «Destellos».
 *   screenPath(ctx)                     Traza el contorno de la pantalla.
 *   drawShadow(ctx, strength, scale)    Sombra proyectada (strength 0–1).
 *   drawButtons(ctx, { finish })        Corona y pulsadores (van sobre el canto lateral).
 *   drawBody(ctx, { finish, ticks })    Caja, bisel y marcas.
 */
export const FRAMES = [round, dome, rotating, sport, realistic];
