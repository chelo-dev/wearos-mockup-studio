import { getNoiseTile } from '../../lib/noise.js';

export default {
  id: 'grain',
  label: 'Grano',
  layer: 'background',
  enabledByDefault: true,
  draw(ctx, { width, height }) {
    ctx.globalAlpha = 0.09;
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = ctx.createPattern(getNoiseTile(), 'repeat');
    ctx.fillRect(0, 0, width, height);
  },
};
