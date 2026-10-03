/**
 * Tipos de mockup y su resolución de salida.
 *
 * La resolución la elige el usuario (ancho × alto); `presets` son atajos.
 * `layout(width, height)` se adapta a cualquier proporción y devuelve:
 *   - cx, cy: centro del reloj en el lienzo.
 *   - device: diámetro del reloj en px al 100 % de tamaño.
 *   - box:    rectángulo para el bloque de texto, o null si el modo no lleva texto.
 */

/** Límites de cada lado de la imagen exportada (4096² es el máximo seguro en Safari). */
export const OUTPUT_LIMITS = { min: 64, max: 4096 };

const centered = (W, H) => ({ cx: W / 2, cy: H / 2, device: Math.min(W, H) * 0.6, box: null });

/** Reloj a la izquierda y texto a la derecha: formatos apaisados. */
const sideBySide = (W, H) => ({
  cx: W * 0.29, cy: H / 2, device: Math.min(H * 0.68, W * 0.44),
  box: { x: W * 0.52, y: H * 0.12, w: W * 0.4, h: H * 0.76 },
});

/** Reloj arriba y texto debajo: formatos verticales o casi cuadrados. */
const stacked = (W, H) => ({
  cx: W / 2, cy: H * 0.32, device: Math.min(W * 0.5, H * 0.42),
  box: { x: W * 0.11, y: H * 0.6, w: W * 0.78, h: H * 0.34 },
});

export const MODES = [
  {
    id: 'solo',
    label: 'Solo mockup',
    caption: 'Solo mockup',
    fileTag: 'solo',
    layout: centered,
    presets: [
      { id: 'sq', label: '1:1 · 1080', width: 1080, height: 1080 },
      { id: 'pt', label: '4:5', width: 1080, height: 1350 },
      { id: 'st', label: '9:16', width: 1080, height: 1920 },
    ],
  },
  {
    id: 'features',
    label: 'Funcionalidades',
    caption: 'Gráfico de funcionalidades',
    fileTag: 'funcionalidades',
    layout: (W, H) => (W / H >= 1.2 ? sideBySide : stacked)(W, H),
    presets: [
      { id: 'hz', label: '16:9 · 1920', width: 1920, height: 1080 },
      { id: 'vt', label: '4:5 · 1080', width: 1080, height: 1350 },
      { id: 'play', label: '1024 × 500', width: 1024, height: 500 },
    ],
  },
];
