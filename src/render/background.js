import { luminance } from '../lib/color.js';

/** Colores del degradado de fondo, en orden (inicio, medio si lo hay, final). */
export function gradientColors(state) {
  return state.useMidColor ? [state.colorStart, state.colorMid, state.colorEnd] : [state.colorStart, state.colorEnd];
}

/** true si el fondo es claro: decide el tono automático de texto y efectos. */
export function isLightBackground(state) {
  const colors = gradientColors(state);
  return colors.reduce((sum, c) => sum + luminance(c), 0) / colors.length > 0.42;
}

export function paintBackground(ctx, { width: W, height: H, cx, cy }, state) {
  let g;
  if (state.gradientType === 'radial') {
    g = ctx.createRadialGradient(cx, cy - H * 0.08, 0, cx, cy, Math.hypot(W, H) * 0.62);
  } else {
    const a = state.angle * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
    const half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2;
    g = ctx.createLinearGradient(W / 2 - dx * half, H / 2 - dy * half, W / 2 + dx * half, H / 2 + dy * half);
  }
  g.addColorStop(0, state.colorStart);
  if (state.useMidColor) g.addColorStop(0.5, state.colorMid);
  g.addColorStop(1, state.colorEnd);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
