const TILE = 180;
let noiseTile = null;

/** Tesela de ruido monocromo de 180 × 180 px; se genera una sola vez por sesión. */
export function getNoiseTile() {
  if (!noiseTile) {
    noiseTile = document.createElement('canvas');
    noiseTile.width = noiseTile.height = TILE;
    const nctx = noiseTile.getContext('2d');
    const data = nctx.createImageData(TILE, TILE);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = Math.random() * 255 | 0;
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
      data.data[i + 3] = 255;
    }
    nctx.putImageData(data, 0, 0);
  }
  return noiseTile;
}
