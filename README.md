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

La primera escena ahora sigue cuatro etapas separadas: aproximación a la fortaleza, presentación del portón cerrado, apertura de las dos hojas extraídas del nuevo portón y transición al patio interior. La aproximación permanece visible hasta que se pulsa «Comenzar el recorrido»; después, el botón cambia a «Abrir las puertas». La cámara se restablece a escala normal antes de mostrar el patio.

La entrada comienza con la vista de aproximación a Basgiath, continúa con el portón cerrado y una apertura por revelado cinematográfico del fondo de puertas abiertas. El patio usa `assets/patio-interior-cadetes.webp`, con cadetes y familiares integrados en el fondo. Cande aún no ha cruzado el Parapeto en esta parte de la historia.
