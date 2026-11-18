# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

Mockup Studio: app web 100 % cliente (Vite + JS vanilla, sin framework ni backend) que coloca un
screenshot de Wear OS (450 × 450) en la foto de un reloj compuesta en canvas y exporta PNG. La interfaz, los
comentarios y los nombres de archivo exportados están en español; mantén ese idioma.

## Comandos

```bash
npm run dev       # servidor de desarrollo con recarga en caliente
npm run build     # genera un único dist/index.html autocontenido
npm run preview   # sirve el build
```

No hay tests ni linter configurados. Para verificar un cambio, ejecuta `npm run build` y revisa la
vista previa en el navegador.

## Restricciones del build

- `vite-plugin-singlefile` embebe JS, CSS, fuentes e imágenes en `dist/index.html`, que debe abrirse
  con doble clic (`file://`). No añadas recursos de red en tiempo de ejecución (CDN, `fetch`, Google
  Fonts): las fuentes están autoalojadas en `src/assets/fonts/` y las imágenes se importan desde JS
  (`import url from '...png'`) para que Vite las incruste.
- El logo y la marca de agua están en `src/assets/brand/` y las fotos de los relojes en
  `src/assets/frames/` (PNG ya recortados; ver «Marcos» abajo).

## Arquitectura

Flujo unidireccional: `ui/` → `store.setState(parche)` → suscriptores → los controles se resincronizan
y la vista previa se redibuja como mucho una vez por `requestAnimationFrame` (`ui/workspace.js`).

- **Estado** (`src/state.js`): única fuente de verdad. `lib/store.js` hace mezcla **superficial** y
  `watch` compara con `Object.is`, así que los campos anidados (`outputs[modeId]`, `brand[id]`,
  `effects[id]`) deben reemplazarse de forma inmutable (ver `setOutput`/`setBrand` en `ui/panel.js`).
  En `bindChoice`, `options` como función debe devolver la misma referencia mientras no cambie, o el
  grupo de botones se reconstruye en cada actualización.
- **Render** (`src/render/`): función pura del estado que no toca el DOM de la UI. `scene.js#renderMockup`
  lo usan tanto la vista previa (encajada en 1080 × 1920 por `previewSize`) como la exportación (lienzo
  aparte a la resolución exacta). Orden de dibujo: fondo → efectos `background` → reloj (sombra, canto
  lateral si está girado, foto con efectos `body`, pantalla, efectos `screen` y `device`) → texto de funcionalidades → marcas (logo/marca de agua).
- **Escalas**: dos sistemas de unidades.
  - Medidas del lienzo en px de un lienzo de referencia de 1080: multiplícalas por
    `scene.unit = min(W, H) / 1080`.
  - Medidas del reloj en unidades de diseño del marco, con origen en el centro de la pantalla y
    escaladas por `scene.scale`. La caja mide siempre `caseRadius` = 244 y `layout().device`
    equivale a 512 unidades (`DEVICE_SPAN` en `scene.js`); `frame.size` es el lado de la foto.
- **Registros extensibles**: `render/frames/index.js` (`FRAMES`) y `render/effects/index.js` (`EFFECTS`)
  documentan su contrato en el propio archivo; el panel genera sus controles a partir de ellos.
  `layer` de un efecto decide la capa y el sistema de coordenadas; sus `params` generan deslizadores y
  su estado es `effects[id] = { on, ...valores }`.
- **Datos** (`src/config/`): modos y su `layout(W, H)`, degradados, orientaciones, tipografías y
  marcas. Añadir una entrada basta para que aparezca en el panel. `OUTPUT_LIMITS` (64–4096 px) acota
  la resolución de exportación.
- **Recursos asíncronos**: el canvas no espera a fuentes ni imágenes. Una fuente nueva usada en canvas
  debe añadirse a `CANVAS_FONTS` (`config/typography.js`); una imagen nueva necesita una promesa de
  carga que dispare un redibujado, como `brandMarksReady` en `render/branding.js`.
- **Marcos**: fotos de relojes completos (con correa) sin fondo, cuadradas, centradas en la pantalla,
  con la pantalla en alfa 0 y los extremos de la correa desvanecidos. `render/frames/image-frame.js`
  las convierte en marcos a partir de sus medidas en px (`side`, `screenRadiusPx`, `caseRadiusPx`) y
  genera la silueta (sombra) y el color de los cantos (vistas giradas); `framesReady` dispara el
  redibujado cuando cargan. Se identifican con números (1–15) en el desplegable «Bisel». El predeterminado es «Sin marco»
  (`render/frames/bare-frame.js`, `bare: true`): solo el screenshot en círculo, sin viñeteado ni
  exportación de «Marco». Medidas y sombra comunes en `render/frames/shared.js`.
- **Marcas**: PNG monocromos sobre transparente que se recolorean con `source-in`; reservan una franja
  inferior (`brandBandHeight`) que el bloque de texto no invade.
- **Panel**: la numeración de secciones es automática (contadores CSS) y omite las ocultas
  (`hidden`). Para añadir un control: campo en `state.js` → marcado en `index.html` → enlace en
  `ui/panel.js` con los helpers de `ui/controls.js` → uso en `render/`.

El README detalla cómo añadir marcos, efectos, formatos y controles.
