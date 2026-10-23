# Mockup Studio

Generador de mockups de smartwatch para Wear OS. Coloca un screenshot de 450 × 450 px en un reloj
renderizado en canvas y exporta:

- **Solo mockup** en 1:1, 4:5 o 9:16.
- **Gráfico de funcionalidades** (16:9 o 4:5) con título, subtítulo y lista con viñetas.
- **Marco** (PNG de 512 px, o 576 px con el bisel Realista): el reloj solo, con la pantalla transparente.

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
    finishes.js             Acabados metálicos
    straps.js               Estilos de correa
    views.js                Orientaciones del reloj
    typography.js           Fuentes del título, tonos de texto y fuentes a precargar
  render/                   Dibujo en canvas (no toca el DOM de la UI)
    scene.js                Orquesta el mockup completo y el PNG del marco
    background.js           Degradado de fondo y detección de fondo claro
    strap.js                Correa y asas
    view.js                 Proyección del giro del reloj
    device.js               Reloj: cuerpo, pantalla, screenshot y efectos de pantalla
    feature-list.js         Bloque de texto del modo funcionalidades
    materials.js            Degradado metálico reutilizable
    frames/                 Registro de marcos (modelos de reloj)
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
```

### Flujo de datos

1. La UI llama a `store.setState(parche)`.
2. El store notifica a los suscriptores.
3. Los controles se resincronizan y la vista previa se redibuja (como mucho una vez por frame).
4. `render/` lee el estado y pinta: fondo → efectos de fondo → correa → reloj → texto.

El render es una función del estado: misma entrada, misma imagen. La vista previa y la exportación
usan el mismo código.

## Cómo extender

### Añadir un marco (modelo de reloj)

1. Crea `src/render/frames/mi-marco.js` siguiendo el contrato documentado en
   `src/render/frames/index.js` (`round.js` sirve de ejemplo; las piezas comunes
   —corona, pulsadores, escalas grabadas— están en `parts.js`).
2. Añádelo a la lista `FRAMES`.

El marco aparece en el selector «Bisel» del panel. Los efectos, la correa, sus asas, el canto
lateral de las vistas giradas y la exportación del marco leen sus medidas del propio marco.

### Orientaciones

`src/config/views.js` define los giros del reloj (frontal, izquierda, derecha) en grados. El giro
es una proyección ortográfica (`render/view.js`): la cara se estrecha y asoma el canto lateral,
cuyo grosor da `depth` de cada marco.

### Añadir un efecto visual

1. Crea `src/render/effects/mi-efecto.js` con `{ id, label, layer, enabledByDefault, draw(ctx, env) }`.
2. Añádelo a `EFFECTS` en `src/render/effects/index.js`.

Su casilla aparece sola en la sección «Efectos». `layer` decide cuándo se dibuja:

| Capa         | Momento                                   | Coordenadas            |
| ------------ | ----------------------------------------- | ---------------------- |
| `background` | sobre el fondo, antes de correa y reloj   | lienzo completo        |
| `screen`     | dentro de la pantalla, recortado          | locales del marco      |
| `device`     | encima del reloj terminado                | locales del marco      |

### Añadir formatos, degradados, acabados o correas

Son datos: añade una entrada en el archivo correspondiente de `src/config/` y el panel la muestra.
Un formato nuevo necesita su función `layout` (ver `modes.js`).

### Añadir un control al panel

1. Añade el campo y su valor inicial en `src/state.js`.
2. Añade el marcado en `index.html`.
3. Enlázalo en `src/ui/panel.js` con los helpers de `src/ui/controls.js`.
4. Úsalo desde `render/`.

La numeración de las secciones del panel es automática (contadores CSS) y omite las ocultas.
# generate-mockups-wearos
