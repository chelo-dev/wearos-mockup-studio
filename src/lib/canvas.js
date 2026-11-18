/** Primitivas de trazado para CanvasRenderingContext2D. */

export function circlePath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Parte `text` en líneas que caben en `maxWidth` con la fuente actual de `ctx`. */
export function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  words.forEach((word) => {
    const candidate = current ? current + ' ' + word : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

const scratch = new Map();

/**
 * Contexto 2D de un lienzo auxiliar reutilizable (uno por `key`), vacío,
 * de `width` × `height` y con el estado por defecto (sin transformación).
 */
export function scratchContext(key, width, height) {
  let ctx = scratch.get(key);
  if (!ctx) {
    ctx = document.createElement('canvas').getContext('2d');
    scratch.set(key, ctx);
  }
  // Asignar el tamaño, aunque no cambie, vacía el lienzo y reinicia su estado.
  ctx.canvas.width = width;
  ctx.canvas.height = height;
  return ctx;
}
