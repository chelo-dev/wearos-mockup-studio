let lastUrl = null;

/**
 * Convierte el canvas a PNG, inicia la descarga y devuelve { url, name }
 * para mostrar la vista previa. Libera la URL de la exportación anterior.
 */
export function exportPng(canvas, name) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('No se pudo generar el PNG'));
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = lastUrl;
      link.download = name;
      link.click();
      resolve({ url: lastUrl, name });
    }, 'image/png');
  });
}
