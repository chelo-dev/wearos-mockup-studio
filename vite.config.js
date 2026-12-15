import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// El build genera un único dist/index.html autocontenido (JS, CSS y fuentes
// embebidos) que funciona sin servidor, igual que el HTML original.
export default defineConfig({
  base: '/',, // '/wearos-mockup-studio/',
  plugins: [viteSingleFile()],
});
