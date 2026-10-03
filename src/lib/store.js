/**
 * Contenedor de estado mínimo: un único objeto inmutable, actualizaciones
 * por mezcla superficial y suscriptores notificados en cada cambio.
 */
export function createStore(initialState) {
  let state = initialState;
  const listeners = new Set();

  function getState() {
    return state;
  }

  /** Acepta un objeto parcial o una función `(state) => parcial`. */
  function setState(patch) {
    const partial = typeof patch === 'function' ? patch(state) : patch;
    state = { ...state, ...partial };
    listeners.forEach((listener) => listener(state));
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  /** Ejecuta `effect` ahora y cada vez que cambie el valor devuelto por `select`. */
  function watch(select, effect) {
    let previous = select(state);
    effect(previous);
    return subscribe((next) => {
      const value = select(next);
      if (!Object.is(value, previous)) {
        previous = value;
        effect(value);
      }
    });
  }

  return { getState, setState, subscribe, watch };
}
