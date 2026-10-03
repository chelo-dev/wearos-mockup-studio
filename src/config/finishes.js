/**
 * Acabados metálicos del reloj.
 *   stops: paradas del degradado cónico de la caja.
 *   bezel: color del bisel interior.
 *   crown: [claro, oscuro] de la corona y el botón.
 */
export const FINISHES = [
  { id: 'grafito', label: 'Grafito', stops: ['#2b2d31', '#6a6e75', '#1b1c1f', '#4a4d53', '#2b2d31'], bezel: '#0b0c0e', crown: ['#5d6168', '#1f2023'] },
  { id: 'plata', label: 'Plata', stops: ['#b3b8bf', '#f5f7f9', '#8a9098', '#e1e5ea', '#b3b8bf'], bezel: '#111214', crown: ['#f0f2f5', '#838991'] },
  { id: 'oro', label: 'Oro', stops: ['#a8783c', '#f6dcaa', '#86602f', '#dcb679', '#a8783c'], bezel: '#15110c', crown: ['#f1d49c', '#86602f'] },
  { id: 'titanio', label: 'Titanio', stops: ['#6d6862', '#c4bdb3', '#4f4b46', '#a19a90', '#6d6862'], bezel: '#100f0f', crown: ['#b8b1a7', '#4a4742'] },
];
