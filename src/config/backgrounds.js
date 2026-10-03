export const GRADIENT_TYPES = [
  { id: 'linear', label: 'Lineal' },
  { id: 'radial', label: 'Radial' },
];

/** Degradados predefinidos. `mid` es opcional: si existe se usa como color intermedio. */
export const GRADIENT_PRESETS = [
  { id: 'ocaso', name: 'Ocaso', start: '#2b1055', end: '#ff7e5f', type: 'linear', angle: 150 },
  { id: 'aurora', name: 'Aurora', start: '#0b1e3f', end: '#1fb6a6', type: 'linear', angle: 160 },
  { id: 'brasa', name: 'Brasa', start: '#1a0b0b', end: '#e4572e', type: 'radial', angle: 180 },
  { id: 'neon', name: 'Neón', start: '#0a0a23', mid: '#7a2cff', end: '#00d4ff', type: 'linear', angle: 135 },
  { id: 'grafito', name: 'Grafito', start: '#3b3f47', end: '#0e0f12', type: 'radial', angle: 180 },
  { id: 'menta', name: 'Menta', start: '#e3f7ee', end: '#7fd1b9', type: 'linear', angle: 160 },
  { id: 'arena', name: 'Arena', start: '#f6eee0', end: '#d2a679', type: 'linear', angle: 170 },
  { id: 'hielo', name: 'Hielo', start: '#eef3ff', mid: '#b9ccff', end: '#7f9cf5', type: 'linear', angle: 145 },
];
