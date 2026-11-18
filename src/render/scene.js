import { findById } from '../lib/registry.js';
import { MODES } from '../config/modes.js';
import { FRAMES } from './frames/index.js';
import { activeEffects, drawEffects } from './effects/index.js';
import { isLightBackground, paintBackground } from './background.js';
import { drawDevice } from './device.js';
import { drawFeatureList } from './feature-list.js';
import { brandBandHeight, drawBrandMarks } from './branding.js';

/** Caja en la que se encaja la vista previa (lado corto / lado largo, en px). */
const PREVIEW_SHORT = 1080;
const PREVIEW_LONG = 1920;

/**
 * Unidades de diseño que ocupa `layout().device` al 100 %: la caja (radio 244
 * en todos los marcos) llena el 95 %; asas y botones sobresalen.
 */
const DEVICE_SPAN = 512;

/** Modo activo, resolución de salida y el atajo que coincide con ella (o null). */
export function resolveOutput(state) {
  const mode = findById(MODES, state.mode);
  const { width, height } = state.outputs[mode.id];
  const preset = mode.presets.find((p) => p.width === width && p.height === height) || null;
  return { mode, width, height, preset };
}

/**
 * Tamaño de la vista previa: la proporción de la salida encajada en
 * 1080 × 1920. El render escala con el lienzo, así que la exportación es la
 * misma imagen a otra resolución.
 */
export function previewSize({ width, height }) {
  const k = Math.min(PREVIEW_SHORT / Math.min(width, height), PREVIEW_LONG / Math.max(width, height));
  return { width: Math.round(width * k), height: Math.round(height * k) };
}

/** Dimensiona `canvas` a `width` × `height` y pinta el mockup completo. */
export function renderMockup(canvas, state, { width: W, height: H }) {
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');

  const { mode } = resolveOutput(state);
  const frame = findById(FRAMES, state.frame);
  const area = mode.layout(W, H);
  const scale = area.device * (state.size / 100) / DEVICE_SPAN;
  const scene = {
    width: W,
    height: H,
    cx: area.cx,
    cy: area.cy,
    scale,
    frame,
    deviceRadius: frame.caseRadius * scale,
    unit: Math.min(W, H) / 1080,
    light: isLightBackground(state),
  };

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  paintBackground(ctx, scene, state);
  drawEffects(ctx, activeEffects(state, 'background'), scene);
  drawDevice(ctx, state, { x: scene.cx, y: scene.cy, scale });
  if (area.box) {
    // El texto no baja hasta la franja de las marcas para no pisarlas.
    const bottom = Math.min(area.box.y + area.box.h, H - brandBandHeight(state, scene.unit));
    const box = { ...area.box, h: bottom - area.box.y };
    drawFeatureList(ctx, { box, unit: scene.unit, light: scene.light }, state);
  }
  drawBrandMarks(ctx, scene, state);
  ctx.restore();
}

/** Marco solo, a su tamaño de diseño, con pantalla transparente y sin sombra. */
export function renderFrame(state) {
  const frame = findById(FRAMES, state.frame);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = frame.size;
  drawDevice(canvas.getContext('2d'), state, { x: frame.size / 2, y: frame.size / 2, scale: 1, frameOnly: true });
  return canvas;
}
