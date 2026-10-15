import { MODES } from './config/modes.js';
import { BRAND_MARKS } from './config/branding.js';
import { FRAMES } from './render/frames/index.js';
import { EFFECTS } from './render/effects/index.js';
import { STRAP_MATERIALS } from './render/strap.js';

/** Estado inicial de la aplicación. Toda la UI y el render derivan de él. */
export function createInitialState() {
  return {
    // Pantalla: { image, name, width, height } o null
    screenshot: null,

    // Salida: modo y resolución de exportación de cada modo (empieza en su primer atajo)
    mode: 'solo',
    outputs: Object.fromEntries(MODES.map((m) => [m.id, { width: m.presets[0].width, height: m.presets[0].height }])),

    // Texto (modo funcionalidades)
    title: 'Nombre de tu cara',
    subtitle: 'Cara de reloj para Wear OS',
    features: 'Escribe una funcionalidad por línea\nCada línea se convierte en un punto\nEl texto se ajusta solo al espacio',
    titleFont: 'sora',
    textTone: 'auto',
    accent: '#ffd166',

    // Fondo
    preset: 'ocaso',
    colorStart: '#2b1055',
    colorMid: '#d7336c',
    colorEnd: '#ff7e5f',
    useMidColor: false,
    gradientType: 'linear',
    angle: 150,

    // Dispositivo
    frame: FRAMES[0].id,
    finish: 'grafito',
    view: 'front',
    strap: 'fade',
    strapMaterial: STRAP_MATERIALS[0].id,
    strapColor: '#1c1d21',
    size: 100,
    ticks: false,

    // Efectos
    shadow: 70,
    effects: Object.fromEntries(EFFECTS.map((fx) => [fx.id, fx.enabledByDefault])),

    // Marca: logo y marca de agua fijos en las esquinas inferiores
    brand: Object.fromEntries(BRAND_MARKS.map((m) => [m.id, { show: false, color: m.color }])),

    // Interfaz
    dragging: false,
    result: null, // { url, name } de la última imagen generada
  };
}
