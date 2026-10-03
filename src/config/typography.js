/** Tipografías del título. `scale` compensa el tamaño óptico de cada familia. */
export const TITLE_FONTS = [
  { id: 'sora', label: 'Sora', weight: '700', family: 'Sora, sans-serif', scale: 1 },
  { id: 'chakra', label: 'Chakra', weight: '700', family: '"Chakra Petch", sans-serif', scale: 1 },
  { id: 'serif', label: 'Serif', weight: '400', family: '"Instrument Serif", serif', scale: 1.22 },
];

export const TEXT_TONES = [
  { id: 'auto', label: 'Auto' },
  { id: 'light', label: 'Claro' },
  { id: 'dark', label: 'Oscuro' },
];

/** Fuentes que dibuja el canvas: se precargan para redibujar cuando estén listas. */
export const CANVAS_FONTS = [
  ...TITLE_FONTS.map((f) => `${f.weight} 40px ${f.family}`),
  '600 20px Manrope',
  '500 20px Manrope',
  '500 15px "JetBrains Mono"',
];
