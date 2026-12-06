# Cande: la elegida de Vaerath · Basgiath War College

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
