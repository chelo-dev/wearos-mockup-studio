import frame1 from '../../assets/frames/1.png';
import frame2 from '../../assets/frames/2.png';
import frame3 from '../../assets/frames/3.png';
import frame4 from '../../assets/frames/4.png';
import frame5 from '../../assets/frames/5.png';
import frame6 from '../../assets/frames/6.png';
import frame7 from '../../assets/frames/7.png';
import frame8 from '../../assets/frames/8.png';
import frame9 from '../../assets/frames/9.png';
import frame10 from '../../assets/frames/10.png';
import frame11 from '../../assets/frames/11.png';
import frame12 from '../../assets/frames/12.png';
import frame13 from '../../assets/frames/13.png';
import frame14 from '../../assets/frames/14.png';
import frame15 from '../../assets/frames/15.png';
import { bareFrame } from './bare-frame.js';
import { imageFrame } from './image-frame.js';

/**
 * Registro de marcos (biseles). El primero es el predeterminado: «Sin marco»
 * (`bareFrame`, solo el screenshot). El resto son fotos de relojes en
 * `src/assets/frames/` convertidas en marcos por `imageFrame` (ver sus medidas allí). Para añadir
 * uno, prepara el PNG (cuadrado, centrado en la pantalla, sin fondo, con la
 * pantalla transparente y los extremos de la correa desvanecidos) y agrégalo
 * a la lista; aparece en el selector «Bisel» del panel.
 *
 * Contrato de un marco (coordenadas locales: origen en el centro, unidades de diseño):
 *   id, label
 *   bare          true si no hay reloj físico: sin viñeteado ni filo en la pantalla
 *                 y sin exportación del PNG «Marco».
 *   size          Lado del lienzo de diseño; también tamaño del PNG «Marco».
 *   caseRadius    Radio exterior de la caja (lo usan el resplandor y los anillos).
 *   depth         Grosor visible del canto cuando el reloj se gira (ver config/views.js).
 *   screen        { radius, hint }: radio de la pantalla y texto de ayuda.
 *   highlights    [{ x, y, size, alpha }] puntos para el efecto «Destellos».
 *   photoPixel    Unidades de diseño que mide un px de la foto (0 sin foto).
 *   image         Foto del reloj; `silhouette`, su forma opaca, y `matte`, esa forma
 *                 sin semitransparencias (null hasta que carga).
 *   ready         Promesa que resuelve cuando la foto está lista para pintarse.
 *   screenPath(ctx)                     Traza el contorno de la pantalla.
 *   drawShadow(ctx, strength, scale)    Sombra proyectada (strength 0–1).
 *   drawBody(ctx)                       La foto: caja, bisel, botones y correa.
 */
export const FRAMES = [
  bareFrame({ id: 'sin-marco', label: 'Sin marco' }),
  ...[
    { id: '1', src: frame1, side: 1144, screenRadiusPx: 292.4, caseRadiusPx: 378.2 },
    { id: '2', src: frame2, side: 1152, screenRadiusPx: 317.4, caseRadiusPx: 363 },
    { id: '3', src: frame3, side: 1080, screenRadiusPx: 293.8, caseRadiusPx: 360.6 },
    { id: '4', src: frame4, side: 1184, screenRadiusPx: 319, caseRadiusPx: 365 },
    { id: '5', src: frame5, side: 1172, screenRadiusPx: 316, caseRadiusPx: 381 },
    { id: '6', src: frame6, side: 552, screenRadiusPx: 138.9, caseRadiusPx: 177.7 },
    { id: '7', src: frame7, side: 432, screenRadiusPx: 112.8, caseRadiusPx: 125.2 },
    { id: '8', src: frame8, side: 420, screenRadiusPx: 108, caseRadiusPx: 133.7 },
    { id: '9', src: frame9, side: 428, screenRadiusPx: 110.9, caseRadiusPx: 133.5 },
    { id: '10', src: frame10, side: 413, screenRadiusPx: 112.1, caseRadiusPx: 136 },
    { id: '11', src: frame11, side: 428, screenRadiusPx: 110.9, caseRadiusPx: 133.5 },
    { id: '12', src: frame12, side: 430, screenRadiusPx: 112.7, caseRadiusPx: 133.5 },
    { id: '13', src: frame13, side: 394, screenRadiusPx: 102.5, caseRadiusPx: 123.5 },
    { id: '14', src: frame14, side: 433, screenRadiusPx: 110.3, caseRadiusPx: 138.9 },
    { id: '15', src: frame15, side: 435, screenRadiusPx: 112.1, caseRadiusPx: 128 },
  ].map((spec) => imageFrame({ ...spec, label: spec.id })),
];

/** Resuelve cuando todos los marcos están listos; la vista previa se redibuja entonces. */
export const framesReady = Promise.all(FRAMES.map((frame) => frame.ready));
