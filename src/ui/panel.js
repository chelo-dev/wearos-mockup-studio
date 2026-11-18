import { findById } from '../lib/registry.js';
import { MODES, OUTPUT_LIMITS } from '../config/modes.js';
import { GRADIENT_PRESETS, GRADIENT_TYPES } from '../config/backgrounds.js';
import { VIEWS } from '../config/views.js';
import { TEXT_TONES, TITLE_FONTS } from '../config/typography.js';
import { BRAND_MARKS } from '../config/branding.js';
import { FRAMES } from '../render/frames/index.js';
import { EFFECTS } from '../render/effects/index.js';
import { resolveOutput } from '../render/scene.js';
import { bindCheckbox, bindChoice, bindInput, bindProp, bindText } from './controls.js';
import { acceptScreenshot, bindDropTarget } from './screenshot.js';

const currentFrame = (state) => findById(FRAMES, state.frame);
const set = (key, parse = String) => (value) => ({ [key]: parse(value) });

/** Parche que actualiza la resolución de salida del modo activo. */
function setOutput(state, patch) {
  return { outputs: { ...state.outputs, [state.mode]: { ...state.outputs[state.mode], ...patch } } };
}

/** Parche que actualiza las opciones de una marca (logo o marca de agua). */
function setBrand(state, id, patch) {
  return { brand: { ...state.brand, [id]: { ...state.brand[id], ...patch } } };
}

/** Parche que actualiza el estado de un efecto (casilla o ajustes). */
function setEffect(state, id, patch) {
  return { effects: { ...state.effects, [id]: { ...state.effects[id], ...patch } } };
}

/** Casilla de un efecto y, si tiene `params`, sus deslizadores (visibles solo con el efecto activo). */
function effectControl(store, fx) {
  const label = document.createElement('label');
  label.className = 'checkbox';
  const check = document.createElement('input');
  check.type = 'checkbox';
  const text = document.createElement('span');
  text.textContent = fx.label;
  label.append(check, text);
  bindCheckbox(store, check, { read: (st) => st.effects[fx.id].on, write: (on, st) => setEffect(st, fx.id, { on }) });
  if (!fx.params) return label;

  const block = document.createElement('div');
  block.className = 'effect';
  const params = document.createElement('div');
  params.className = 'effect__params';
  params.append(...fx.params.map((param) => {
    const id = 'effect-' + fx.id + '-' + param.id;
    const slider = document.createElement('div');
    slider.className = 'slider';
    const head = document.createElement('div');
    head.className = 'slider__head';
    const name = document.createElement('label');
    name.className = 'label';
    name.htmlFor = id;
    name.textContent = param.label;
    const value = document.createElement('output');
    value.className = 'value';
    value.htmlFor = id;
    head.append(name, value);
    const range = document.createElement('input');
    range.type = 'range';
    range.className = 'range';
    range.id = id;
    range.min = param.min;
    range.max = param.max;
    range.step = param.step;
    slider.append(head, range);
    const read = (st) => st.effects[fx.id][param.id];
    bindInput(store, range, { read, write: (v, st) => setEffect(st, fx.id, { [param.id]: Number(v) }) });
    bindText(store, value, (st) => read(st) + param.unit);
    return slider;
  }));
  bindProp(store, params, 'hidden', (st) => !st.effects[fx.id].on);
  block.append(label, params);
  return block;
}

/** Lado de la imagen exportada: entero dentro de los límites; si no es un número, conserva `fallback`. */
function parseOutputSide(value, fallback) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(OUTPUT_LIMITS.max, Math.max(OUTPUT_LIMITS.min, n));
}

function presetCss(p) {
  return 'linear-gradient(135deg, ' + p.start + ', ' + (p.mid ? p.mid + ', ' : '') + p.end + ')';
}

function applyPreset(p, state) {
  return {
    preset: p.id,
    colorStart: p.start,
    colorEnd: p.end,
    colorMid: p.mid || state.colorMid,
    useMidColor: !!p.mid,
    gradientType: p.type,
    angle: p.angle,
  };
}

/** Conecta todos los controles del panel lateral con el store. */
export function mountPanel(root, store) {
  const $ = (id) => root.querySelector('#' + id);

  bindText(store, $('frame-badge'), (st) => {
    const frame = currentFrame(st);
    return 'WEAR OS · ' + (frame.bare ? 'SIN MARCO' : 'MARCO ' + frame.size + ' PX');
  });

  // Pantalla
  const dropzone = $('dropzone');
  const fileInput = $('screenshot-input');
  bindDropTarget(store, dropzone);
  fileInput.addEventListener('change', () => {
    acceptScreenshot(store, fileInput.files && fileInput.files[0]);
    fileInput.value = '';
  });
  bindText(store, $('dropzone-title'), (st) => st.screenshot ? st.screenshot.name : 'Suelta tu screenshot aquí');
  bindText(store, $('dropzone-hint'), (st) => st.screenshot
    ? st.screenshot.width + ' × ' + st.screenshot.height + ' px · clic para cambiar'
    : 'o haz clic para elegir · ' + currentFrame(st).screen.hint);
  bindProp(store, $('clear-screenshot'), 'hidden', (st) => !st.screenshot);
  $('clear-screenshot').addEventListener('click', () => store.setState({ screenshot: null }));

  // Tipo de mockup
  bindChoice(store, $('mode-options'), { options: MODES, read: (st) => st.mode, write: set('mode') });
  bindChoice(store, $('format-options'), {
    options: (st) => findById(MODES, st.mode).presets,
    read: (st) => resolveOutput(st).preset?.id,
    write: (id, st) => {
      const { width, height } = findById(findById(MODES, st.mode).presets, id);
      return setOutput(st, { width, height });
    },
  });
  ['width', 'height'].forEach((side) => {
    const input = $('output-' + side);
    input.min = OUTPUT_LIMITS.min;
    input.max = OUTPUT_LIMITS.max;
    bindInput(store, input, {
      event: 'change',
      read: (st) => st.outputs[st.mode][side],
      write: (value, st) => setOutput(st, { [side]: parseOutputSide(value, st.outputs[st.mode][side]) }),
    });
  });

  // Funcionalidades
  bindProp(store, $('text-section'), 'hidden', (st) => st.mode !== 'features');
  bindInput(store, $('title-input'), { read: (st) => st.title, write: set('title') });
  bindInput(store, $('subtitle-input'), { read: (st) => st.subtitle, write: set('subtitle') });
  bindInput(store, $('features-input'), { read: (st) => st.features, write: set('features') });
  bindChoice(store, $('font-options'), { options: TITLE_FONTS, read: (st) => st.titleFont, write: set('titleFont') });
  bindChoice(store, $('tone-options'), { options: TEXT_TONES, read: (st) => st.textTone, write: set('textTone') });
  bindInput(store, $('accent-input'), { read: (st) => st.accent, write: set('accent') });
  bindText(store, $('accent-value'), (st) => st.accent);

  // Fondo degradado
  bindChoice(store, $('preset-options'), {
    options: GRADIENT_PRESETS,
    read: (st) => st.preset,
    write: (id, st) => applyPreset(findById(GRADIENT_PRESETS, id), st),
    render: (button, p) => {
      button.className = 'swatch';
      button.title = p.name;
      button.setAttribute('aria-label', p.name);
      button.style.background = presetCss(p);
    },
  });
  const custom = (key) => (value) => ({ [key]: value, preset: null });
  bindInput(store, $('color-start'), { read: (st) => st.colorStart, write: custom('colorStart') });
  bindInput(store, $('color-mid'), { read: (st) => st.colorMid, write: custom('colorMid') });
  bindInput(store, $('color-end'), { read: (st) => st.colorEnd, write: custom('colorEnd') });
  bindText(store, $('color-start-value'), (st) => st.colorStart);
  bindText(store, $('color-mid-value'), (st) => st.useMidColor ? st.colorMid : 'Medio');
  bindText(store, $('color-end-value'), (st) => st.colorEnd);
  bindProp(store, $('color-mid'), 'disabled', (st) => !st.useMidColor);
  bindCheckbox(store, $('use-mid-color'), { read: (st) => st.useMidColor, write: custom('useMidColor') });
  bindChoice(store, $('gradient-options'), { options: GRADIENT_TYPES, read: (st) => st.gradientType, write: set('gradientType') });
  bindProp(store, $('angle-control'), 'hidden', (st) => st.gradientType !== 'linear');
  bindInput(store, $('angle-input'), { read: (st) => st.angle, write: (v) => ({ angle: Number(v), preset: null }) });
  bindText(store, $('angle-value'), (st) => st.angle + '°');

  // Dispositivo
  $('frame-control').hidden = FRAMES.length < 2;
  $('frame-select').replaceChildren(...FRAMES.map(({ id, label }) => new Option(label, id)));
  bindInput(store, $('frame-select'), { read: (st) => st.frame, write: set('frame'), event: 'change' });
  bindChoice(store, $('view-options'), { options: VIEWS, read: (st) => st.view, write: set('view') });
  bindInput(store, $('size-input'), { read: (st) => st.size, write: set('size', Number) });
  bindText(store, $('size-value'), (st) => st.size + '%');

  // Marca
  $('brand-options').replaceChildren(...BRAND_MARKS.map((mark) => {
    const row = document.createElement('div');
    row.className = 'row';
    const label = document.createElement('label');
    label.className = 'checkbox row__grow';
    const check = document.createElement('input');
    check.type = 'checkbox';
    const text = document.createElement('span');
    text.textContent = mark.label + ' ';
    const hint = document.createElement('span');
    hint.className = 'value';
    hint.textContent = mark.hint;
    text.append(hint);
    label.append(check, text);
    const swatch = document.createElement('label');
    swatch.className = 'color-field color-field--swatch';
    const color = document.createElement('input');
    color.type = 'color';
    color.setAttribute('aria-label', 'Color: ' + mark.label);
    swatch.append(color);
    row.append(label, swatch);
    bindCheckbox(store, check, { read: (st) => st.brand[mark.id].show, write: (show, st) => setBrand(st, mark.id, { show }) });
    bindInput(store, color, { read: (st) => st.brand[mark.id].color, write: (color, st) => setBrand(st, mark.id, { color }) });
    bindProp(store, color, 'disabled', (st) => !st.brand[mark.id].show);
    return row;
  }));

  // Efectos
  bindInput(store, $('shadow-input'), { read: (st) => st.shadow, write: set('shadow', Number) });
  bindText(store, $('shadow-value'), (st) => st.shadow + '%');
  // Primero las casillas simples (en dos columnas) y después los efectos con ajustes.
  $('effect-options').replaceChildren(...EFFECTS.filter((fx) => !fx.params).map((fx) => effectControl(store, fx)));
  $('effect-settings').replaceChildren(...EFFECTS.filter((fx) => fx.params).map((fx) => effectControl(store, fx)));
}
