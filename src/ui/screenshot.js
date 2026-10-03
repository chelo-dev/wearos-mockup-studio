import { loadScreenshot } from '../services/screenshot.js';

export function acceptScreenshot(store, file) {
  loadScreenshot(file)
    .then((screenshot) => { if (screenshot) store.setState({ screenshot }); })
    .catch((error) => console.error(error));
}

/** Convierte `el` en zona donde soltar el screenshot. */
export function bindDropTarget(store, el) {
  el.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    if (!store.getState().dragging) store.setState({ dragging: true });
  });
  el.addEventListener('dragleave', (e) => {
    if (!el.contains(e.relatedTarget)) store.setState({ dragging: false });
  });
  el.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    store.setState({ dragging: false });
    acceptScreenshot(store, e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
  });
}
