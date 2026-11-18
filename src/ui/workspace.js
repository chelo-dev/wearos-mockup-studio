import { findById } from '../lib/registry.js';
import { CANVAS_FONTS } from '../config/typography.js';
import { FRAMES, framesReady } from '../render/frames/index.js';
import { previewSize, renderFrame, renderMockup, resolveOutput } from '../render/scene.js';
import { brandMarksReady } from '../render/branding.js';
import { exportPng } from '../services/download.js';
import { bindProp, bindText } from './controls.js';
import { bindDropTarget } from './screenshot.js';

/** Vista previa en vivo, barra de herramientas y exportación. */
export function mountWorkspace(root, store) {
  const $ = (id) => root.querySelector('#' + id);
  const canvas = $('preview');

  // Render: como mucho una vez por frame de animación, con la proporción de la salida.
  let pending = 0;
  const draw = () => {
    pending = 0;
    const state = store.getState();
    renderMockup(canvas, state, previewSize(resolveOutput(state)));
  };
  store.subscribe(() => {
    if (!pending) pending = requestAnimationFrame(draw);
  });
  draw();
  // El canvas no espera a las fuentes web: redibuja cuando terminan de cargar.
  if (document.fonts) {
    Promise.all(CANVAS_FONTS.map((font) => document.fonts.load(font))).then(draw).catch(() => {});
    document.fonts.ready.then(draw);
  }
  // Igual con las fotos de los marcos y las imágenes del logo y la marca de agua.
  framesReady.then(draw).catch((error) => console.error(error));
  brandMarksReady.then(draw).catch((error) => console.error(error));

  bindDropTarget(store, root);
  bindText(store, $('output-size'), (st) => {
    const { width, height } = resolveOutput(st);
    return width + ' × ' + height + ' px';
  });
  bindText(store, $('output-mode'), (st) => resolveOutput(st).mode.caption);
  bindText(store, $('export-frame'), (st) => 'Marco ' + findById(FRAMES, st.frame).size + ' · PNG transparente');
  bindProp(store, $('export-frame'), 'hidden', (st) => findById(FRAMES, st.frame).bare === true);

  const deliver = (source, name) => exportPng(source, name)
    .then((result) => store.setState({ result }))
    .catch((error) => console.error(error));

  // Se exporta en un lienzo aparte, a la resolución exacta elegida.
  $('export-mockup').addEventListener('click', () => {
    const state = store.getState();
    const output = resolveOutput(state);
    const target = document.createElement('canvas');
    renderMockup(target, state, output);
    deliver(target, 'mockup-' + output.mode.fileTag + '-' + output.width + 'x' + output.height + '.png');
  });

  $('export-frame').addEventListener('click', () => {
    const state = store.getState();
    const frame = findById(FRAMES, state.frame);
    deliver(renderFrame(state), 'marco-smartwatch-' + frame.id + '-' + frame.size + '.png');
  });
}
