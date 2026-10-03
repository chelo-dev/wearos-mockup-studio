/** Diálogo con la última imagen generada y su enlace de descarga. */
export function mountResultDialog(dialog, store) {
  const image = dialog.querySelector('#result-image');
  const name = dialog.querySelector('#result-name');
  const download = dialog.querySelector('#result-download');

  store.watch((st) => st.result, (result) => {
    if (result) {
      image.src = result.url;
      name.textContent = result.name;
      download.href = result.url;
      download.download = result.name;
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  });

  // Cubre el botón «Cerrar» y la tecla Escape.
  dialog.addEventListener('close', () => {
    if (store.getState().result) store.setState({ result: null });
  });
  dialog.querySelector('#result-close').addEventListener('click', () => dialog.close());
}
