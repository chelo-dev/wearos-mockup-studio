import { circlePath } from '../../lib/canvas.js';
import { CASE_RADIUS, DEPTH, HIGHLIGHTS, castShadow } from './shared.js';

/** Filas que se promedian (hacia arriba y hacia abajo) al suavizar el color del canto. */
const EDGE_SMOOTH = 4;

/**
 * Color del canto izquierdo y derecho de la foto, fila a fila: media de los
 * primeros píxeles opacos desde cada borde, suavizada en vertical. Devuelve
 * dos lienzos de 1 px de ancho que se estiran para pintar el canto al girar.
 */
function makeEdgeStrips(image) {
  const w = image.naturalWidth, h = image.naturalHeight;
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.canvas.width = w; c.canvas.height = h;
  c.drawImage(image, 0, 0);
  const px = c.getImageData(0, 0, w, h).data;
  const DEPTH_PX = 6;
  const sample = (y, dir) => {
    let x = dir > 0 ? 0 : w - 1;
    while (x >= 0 && x < w && px[(y * w + x) * 4 + 3] < 200) x += dir;
    const sum = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < DEPTH_PX && x >= 0 && x < w; i++, x += dir) {
      const o = (y * w + x) * 4;
      if (px[o + 3] < 200) break;
      sum[0] += px[o]; sum[1] += px[o + 1]; sum[2] += px[o + 2]; n++;
    }
    return n ? sum.map((v) => v / n) : null;
  };
  return [1, -1].map((dir) => {
    const rows = Array.from({ length: h }, (_, y) => sample(y, dir));
    const strip = document.createElement('canvas');
    strip.width = 1; strip.height = h;
    const s = strip.getContext('2d');
    const out = s.createImageData(1, h);
    rows.forEach((_, y) => {
      const acc = [0, 0, 0];
      let n = 0;
      for (let j = Math.max(0, y - EDGE_SMOOTH); j <= Math.min(h - 1, y + EDGE_SMOOTH); j++) {
        if (rows[j]) { acc[0] += rows[j][0]; acc[1] += rows[j][1]; acc[2] += rows[j][2]; n++; }
      }
      if (n) out.data.set([acc[0] / n, acc[1] / n, acc[2] / n, 255], y * 4);
    });
    s.putImageData(out, 0, 0);
    return strip;
  });
}

/** Lienzo del tamaño de `image` con su silueta opaca (el hueco de la pantalla, relleno). */
function makeSilhouette(image, screenRadiusPx) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const c = canvas.getContext('2d');
  c.drawImage(image, 0, 0);
  circlePath(c, canvas.width / 2, canvas.height / 2, screenRadiusPx + 1);
  c.fill();
  c.globalCompositeOperation = 'source-in';
  c.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Máscara binaria de `silhouette`: opaca donde la silueta tiene algo de alfa.
 * Conserva entero el desvanecido de la correa y el halo del recorte, que el
 * efecto «Suavizar bordes» recorta después a la medida elegida.
 */
function makeMatte(silhouette) {
  const canvas = document.createElement('canvas');
  canvas.width = silhouette.width;
  canvas.height = silhouette.height;
  const c = canvas.getContext('2d');
  c.drawImage(silhouette, 0, 0);
  const data = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < data.data.length; i += 4) data.data[i] = data.data[i] > 8 ? 255 : 0;
  c.putImageData(data, 0, 0);
  return canvas;
}

/**
 * Marco a partir de la foto de un reloj completo (caja, bisel, botones y
 * correa, con los extremos de la correa desvanecidos), sin fondo y con la
 * pantalla vacía (alfa 0). El PNG es cuadrado y está centrado en la
 * pantalla. Medidas en px del PNG:
 *   side            Lado del PNG.
 *   screenRadiusPx  Radio del hueco de la pantalla.
 *   caseRadiusPx    Radio de la caja sin botones (escala la foto a CASE_RADIUS).
 */
export function imageFrame({ id, label, src, side, screenRadiusPx, caseRadiusPx }) {
  // Lado entero (el PNG «Marco» se exporta a ese tamaño); k es la escala exacta con la que se dibuja.
  const size = Math.round(side * CASE_RADIUS / caseRadiusPx);
  const k = size / side;
  const image = new Image();
  image.src = src;

  const frame = {
    id,
    label,
    size,
    caseRadius: CASE_RADIUS,
    depth: DEPTH,
    screen: { radius: screenRadiusPx * k, hint: '450×450, redondo' },
    highlights: HIGHLIGHTS,
    photoPixel: k,
    image,
    silhouette: null,
    matte: null,
    edges: null,
    /** Resuelve cuando la imagen está decodificada y la silueta lista. */
    ready: image.decode().then(() => {
      frame.silhouette = makeSilhouette(image, screenRadiusPx);
      frame.matte = makeMatte(frame.silhouette);
      frame.edges = makeEdgeStrips(image);
    }),

    screenPath(ctx) {
      circlePath(ctx, 0, 0, frame.screen.radius);
    },

    drawShadow(ctx, strength, scale) {
      if (!frame.silhouette) return;
      castShadow(ctx, strength, scale, size * 4,
        (c) => c.drawImage(frame.silhouette, -size / 2, -size / 2, size, size));
    },

    drawBody(ctx) {
      if (!frame.silhouette) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, -size / 2, -size / 2, size, size);
    },
  };
  return frame;
}
