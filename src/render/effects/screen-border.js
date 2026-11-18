/** Px de la foto que el borde invade por fuera de la pantalla para tapar el halo del recorte. */
const SEAM_PX = 1.5;

/**
 * Borde negro entre la pantalla y el bisel, como el marco inactivo de una
 * pantalla real. Por fuera tapa el halo claro y los dientes que deja el hueco
 * recortado de la foto; por dentro entra `width` unidades en la pantalla y se
 * funde con el screenshot según `softness`. Sin marco solo dibuja por dentro.
 */
export default {
  id: 'screen-border',
  label: 'Borde de pantalla',
  layer: 'device',
  enabledByDefault: true,
  params: [
    { id: 'width', label: 'Grosor', min: 0, max: 24, step: 0.5, value: 4, unit: '' },
    { id: 'softness', label: 'Fundido', min: 0, max: 100, step: 1, value: 60, unit: '%' },
  ],
  draw(ctx, { frame }, { width, softness }) {
    const r = frame.screen.radius;
    const outer = r + SEAM_PX * frame.photoPixel;
    const inner = Math.max(0, r - width);
    if (outer - inner < 0.01) return;
    const g = ctx.createRadialGradient(0, 0, inner, 0, 0, outer);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(Math.min(1, width * softness / 100 / (outer - inner)), '#000');
    g.addColorStop(1, '#000');
    ctx.beginPath();
    ctx.arc(0, 0, outer, 0, Math.PI * 2);
    ctx.arc(0, 0, inner, 0, Math.PI * 2, true);
    ctx.fillStyle = g;
    ctx.fill();
  },
};
