import { circlePath } from '../../lib/canvas.js';

export default {
  id: 'rings',
  label: 'Anillos',
  layer: 'background',
  enabledByDefault: false,
  draw(ctx, { cx, cy, deviceRadius, unit, light }) {
    ctx.strokeStyle = light ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5 * unit;
    [1.3, 1.62, 2.0, 2.45, 3.0, 3.6].forEach((m) => {
      circlePath(ctx, cx, cy, deviceRadius * m);
      ctx.stroke();
    });
  },
};
