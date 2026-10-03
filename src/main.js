import { createStore } from './lib/store.js';
import { createInitialState } from './state.js';
import { mountPanel } from './ui/panel.js';
import { mountWorkspace } from './ui/workspace.js';
import { mountResultDialog } from './ui/result-dialog.js';

const store = createStore(createInitialState());
const app = document.getElementById('app');

mountPanel(app.querySelector('.panel'), store);
mountWorkspace(app.querySelector('.workspace'), store);
mountResultDialog(document.getElementById('result-dialog'), store);

// Un único atributo controla el resaltado de arrastre en panel y escenario.
store.watch((st) => st.dragging, (dragging) => app.toggleAttribute('data-dragging', dragging));
