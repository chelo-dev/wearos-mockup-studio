/** Degradado metálico (cónico si el navegador lo soporta) con las paradas de un acabado. */
export function metalGradient(ctx, finish, rotation, radius) {
  const g = ctx.createConicGradient
    ? ctx.createConicGradient(rotation, 0, 0)
    : ctx.createLinearGradient(-radius, -radius, radius, radius);
  const n = finish.stops.length;
  finish.stops.forEach((color, i) => g.addColorStop(i / (n - 1), color));
  return g;
}
