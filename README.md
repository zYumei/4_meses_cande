# Cande · Colegio de Guerra de Basgiath

Experiencia web interactiva de once pantallas. Sin dependencias ni build: HTML + CSS + JavaScript (la tipografía viene de Google Fonts).

## Publicar en GitHub Pages
1. En tu repositorio, borrá el contenido anterior y subí **todo** el contenido de esta carpeta (no la carpeta en sí).
2. Settings → Pages → Branch `main` / carpeta `/ (root)` → Save.
3. Abrí la URL de Pages. Para probar en local: `python3 -m http.server` y abrir http://localhost:8000

## Editar la carta
`carta.js`: `destinataria`, `saludo`, `parrafos` (uno por párrafo) y `firma`.

## Estructura
- `js/sprites.js` + `assets/dragones/` — dragones con tus ilustraciones, separados en capas (cuerpo, alas y, en Vaerath, cuello y cabeza) para aletear y bajar la cabeza
- `js/rig.js` — figuras humanas articuladas · `js/scenery.js`, `js/gfx.js` — escenarios y utilidades
- `js/scene1.js`, `scenes_a/b/c.js`, `dossier.js`, `finale.js` — las once pantallas
- `js/audio.js` — música y efectos sintetizados · `js/engine.js` — cámara, partículas y navegación

Acceso directo para pruebas: `index.html?escena=N` (N = 1 a 11).


## Entrada a Basgiath (revisión visual)

La primera escena mantiene cuatro etapas: aproximación a Basgiath, acercamiento al portón cerrado, apertura visual del portón y patio interior. El acercamiento combina un zoom largo de cámara con un fundido cruzado entre la vista lejana y la imagen del portón, para evitar el salto brusco entre fondos. El avance de cada etapa depende de una acción de la persona que está leyendo.

El patio utiliza la segunda imagen de referencia enviada por el usuario en escritorio (`assets/patio-cadetes-panoramico.webp`) y una composición vertical adaptada para móviles (`assets/patio-cadetes-vertical.webp`). Ya no conserva el encabezado «Cande» ni el pie de la escena anterior. El pensamiento de Cande y los controles de lectura están separados del encuadre principal. Para pasar al Parapeto hay que pulsar «Ya terminé de leer» y confirmar en un segundo diálogo; «Seguir leyendo» mantiene la escena abierta. Cande aún no ha cruzado el Parapeto en esta parte de la historia.
