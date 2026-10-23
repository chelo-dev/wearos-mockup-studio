/**
 * Degradado cónico centrado en el origen con paradas [posición, color]. Si el
 * navegador no lo soporta, cae a un degradado lineal en diagonal de radio `radius`.
 */
export function conicGradient(ctx, rotation, radius, stops) {
  const g = ctx.createConicGradient
    ? ctx.createConicGradient(rotation, 0, 0)
    : ctx.createLinearGradient(-radius, -radius, radius, radius);
  stops.forEach(([offset, color]) => g.addColorStop(offset, color));
  return g;
}

/** Degradado metálico (cónico si el navegador lo soporta) con las paradas de un acabado. */
export function metalGradient(ctx, finish, rotation, radius) {
  const n = finish.stops.length;
  return conicGradient(ctx, rotation, radius, finish.stops.map((color, i) => [i / (n - 1), color]));
}
