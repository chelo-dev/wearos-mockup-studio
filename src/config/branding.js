import logoUrl from '../assets/brand/logo.png';
import watermarkUrl from '../assets/brand/watermark.png';

/**
 * Marcas fijas que se superponen al mockup, ancladas a una esquina inferior.
 * Son PNG de un solo color sobre fondo transparente (recortados a su
 * contenido), así que se recolorean con el color elegido.
 *   corner  'left' | 'right': esquina inferior donde se ancla.
 *   height  Alto en px sobre un lienzo de referencia de 1080 (escala con él).
 *   color   Color original de la imagen; valor inicial del selector.
 */
export const BRAND_MARKS = [
  { id: 'logo', label: 'Logo', hint: 'abajo a la izquierda', src: logoUrl, corner: 'left', height: 84, color: '#35b5d3' },
  { id: 'watermark', label: 'Marca de agua', hint: 'abajo a la derecha', src: watermarkUrl, corner: 'right', height: 76, color: '#ffffff' },
];

/** Separación de las marcas con los bordes del lienzo, en la misma escala que `height`. */
export const BRAND_MARGIN = 48;
