# Mockup Studio

Generador de mockups de smartwatch para Wear OS. Coloca un screenshot de 450 × 450 px en la foto de
un reloj (5 modelos, con su correa) compuesta en canvas y exporta:

- **Solo mockup** en 1:1, 4:5 o 9:16.
- **Gráfico de funcionalidades** (16:9 o 4:5) con título, subtítulo y lista con viñetas.
- **Marco** (PNG cuadrado de 731 a 791 px según el modelo): el reloj solo, con la pantalla transparente.

Todo se dibuja en el navegador; no hay backend.

## Uso

```bash
npm install
npm run dev       # servidor de desarrollo con recarga en caliente
npm run build     # genera dist/index.html
npm run preview   # sirve el build para revisarlo
```

`npm run build` produce un **único archivo** `dist/index.html` con el JS, el CSS y las fuentes
embebidos. Se puede abrir con doble clic, sin servidor, igual que el HTML original.

## Estructura

```
index.html                  Marcado del panel, el área de trabajo y el diálogo de resultado
src/
  main.js                   Punto de entrada: crea el store y monta la UI
  state.js                  Estado inicial (única fuente de verdad)
  config/                   Datos editables, sin lógica de dibujo
    modes.js                Tipos de mockup, formatos de salida y su layout
    backgrounds.js          Degradados predefinidos y tipos de degradado
    views.js                Orientaciones del reloj
    typography.js           Fuentes del título, tonos de texto y fuentes a precargar
  render/                   Dibujo en canvas (no toca el DOM de la UI)
    scene.js                Orquesta el mockup completo y el PNG del marco
    background.js           Degradado de fondo y detección de fondo claro
    view.js                 Proyección del giro del reloj
    device.js               Reloj: sombra, canto lateral, foto, pantalla, screenshot y efectos
    feature-list.js         Bloque de texto del modo funcionalidades
    frames/                 Registro de marcos (fotos de reloj) y `imageFrame`
    effects/                Registro de efectos visuales
  ui/                       Enlace entre el DOM y el store
    controls.js             Enlaces genéricos (texto, rangos, casillas, grupos de botones)
    panel.js                Panel lateral
    workspace.js            Vista previa, barra de herramientas y exportación
    result-dialog.js        Diálogo con la imagen generada
    screenshot.js           Carga del screenshot por clic o arrastrando
  services/                 Efectos con el navegador (lectura de archivos y descargas)
  lib/                      Utilidades genéricas: store, canvas, color, registro
  styles/                   tokens, fuentes, base, layout y componentes
  assets/fonts/             Fuentes woff2 autoalojadas
  assets/frames/            Fotos de los relojes (PNG sin fondo, pantalla transparente)
  assets/brand/             Logo y marca de agua
```

### Flujo de datos

1. La UI llama a `store.setState(parche)`.
2. El store notifica a los suscriptores.
3. Los controles se resincronizan y la vista previa se redibuja (como mucho una vez por frame).
4. `render/` lee el estado y pinta: fondo → efectos de fondo → reloj → texto → marcas.

El render es una función del estado: misma entrada, misma imagen. La vista previa y la exportación
usan el mismo código.

## Cómo extender

### Añadir un marco (modelo de reloj)

Cada marco es la foto de un reloj completo (caja, bisel, botones y correa) preparada así:

- PNG sin fondo (alfa 0) y con la pantalla vacía (alfa 0 dentro de su círculo).
- Cuadrado y centrado en el centro de la pantalla.
- Extremos de la correa desvanecidos, para que no terminen en un corte recto.

1. Guarda el PNG en `src/assets/frames/` e impórtalo en `src/render/frames/index.js`.
2. Añade su entrada a `FRAMES` con las medidas en px del PNG: `side` (lado), `screenRadiusPx`
   (radio del hueco de la pantalla) y `caseRadiusPx` (radio de la caja sin botones).

`imageFrame` (`src/render/frames/image-frame.js`) escala la foto para que la caja mida siempre lo
mismo y genera a partir de ella la silueta (sombra proyectada) y el color de los cantos (vistas
giradas). El marco aparece en el selector «Bisel» del panel, numerado. El primero de la lista,
«Sin marco» (`bare-frame.js`), es el predeterminado y muestra solo el screenshot recortado en círculo.

### Orientaciones

`src/config/views.js` define los giros del reloj (frontal, izquierda, derecha) en grados. El giro
es una proyección ortográfica (`render/view.js`): la cara se estrecha y asoma el canto lateral,
cuyo grosor da `depth` de cada marco. El canto se pinta extruyendo la silueta de la foto con el
color de su borde.

### Añadir un efecto visual

1. Crea `src/render/effects/mi-efecto.js` con `{ id, label, layer, enabledByDefault, params?, draw(ctx, env, values) }`.
2. Añádelo a `EFFECTS` en `src/render/effects/index.js`.

Su casilla aparece sola en la sección «Efectos». Si define `params`
(`[{ id, label, min, max, step, value, unit }]`), bajo la casilla aparecen sus deslizadores y `draw`
recibe sus valores en `values`. `layer` decide cuándo se dibuja:

| Capa         | Momento                                   | Coordenadas            |
| ------------ | ----------------------------------------- | ---------------------- |
| `background` | sobre el fondo, antes del reloj           | lienzo completo        |
| `body`       | sobre la foto del reloj, en un lienzo aparte (puede recortarla o teñirla) | locales del marco, sin giro |
| `screen`     | dentro de la pantalla, recortado          | locales del marco      |
| `device`     | encima del reloj terminado                | locales del marco      |

### Añadir formatos, degradados o fuentes

Son datos: añade una entrada en el archivo correspondiente de `src/config/` y el panel la muestra.
Un formato nuevo necesita su función `layout` (ver `modes.js`).

### Añadir un control al panel

1. Añade el campo y su valor inicial en `src/state.js`.
2. Añade el marcado en `index.html`.
3. Enlázalo en `src/ui/panel.js` con los helpers de `src/ui/controls.js`.
4. Úsalo desde `render/`.

La numeración de las secciones del panel es automática (contadores CSS) y omite las ocultas.
# generate-mockups-wearos
