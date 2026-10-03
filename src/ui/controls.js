/**
 * Enlaces entre controles del DOM y el store. Cada función sincroniza el
 * control con el estado (estado → DOM) y traduce la interacción en un
 * parche de estado (DOM → estado) mediante `write(valor, state)`.
 */

/** Asigna `el[prop]` al valor seleccionado cada vez que cambia. */
export function bindProp(store, el, prop, select) {
  store.watch(select, (value) => { el[prop] = value; });
}

export function bindText(store, el, select) {
  bindProp(store, el, 'textContent', select);
}

/**
 * Campo de texto, número, color o rango. Por defecto escucha `input` para
 * actualizar en vivo; con `event: 'change'` solo confirma al salir del campo
 * o pulsar Enter. Tras escribir, el campo muestra el valor que aceptó el
 * estado (p. ej. un número ajustado a sus límites).
 */
export function bindInput(store, input, { read, write, event = 'input' }) {
  const sync = (value) => {
    if (input.value !== String(value)) input.value = value;
  };
  input.addEventListener(event, () => {
    store.setState(write(input.value, store.getState()));
    sync(read(store.getState()));
  });
  store.watch(read, sync);
}

export function bindCheckbox(store, input, { read, write }) {
  input.addEventListener('change', () => store.setState(write(input.checked, store.getState())));
  store.watch(read, (value) => { input.checked = !!value; });
}

function defaultOption(button, option) {
  button.className = 'segmented__option';
  button.textContent = option.label;
}

/**
 * Grupo de botones excluyentes (aria-pressed).
 *   options  Lista [{ id, label }] o función (state) => lista. Debe devolver
 *            la misma referencia mientras no cambie, para no reconstruir.
 *   read     (state) => id activo.
 *   write    (id, state) => parche de estado.
 *   render   (button, option) => void, para personalizar cada botón.
 */
export function bindChoice(store, container, { options, read, write, render = defaultOption }) {
  let rendered = null;
  const sync = (state) => {
    const list = typeof options === 'function' ? options(state) : options;
    if (list !== rendered) {
      rendered = list;
      container.replaceChildren(...list.map((option) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.id = option.id;
        render(button, option);
        button.addEventListener('click', () => store.setState(write(option.id, store.getState())));
        return button;
      }));
    }
    const active = read(state);
    for (const button of container.children) {
      button.setAttribute('aria-pressed', String(button.dataset.id === active));
    }
  };
  sync(store.getState());
  store.subscribe(sync);
}
