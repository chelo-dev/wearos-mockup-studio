/** Carga un archivo de imagen. Resuelve null si no es una imagen. */
export function loadScreenshot(file) {
  if (!file || !/^image\//.test(file.type)) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ image, name: file.name, width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen: ' + file.name));
    };
    image.src = url;
  });
}
