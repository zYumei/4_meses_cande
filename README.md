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

La primera escena utiliza **36 fotogramas de alta resolución (1672 × 941)**, divididos en tres tramos de 12: aproximación al portón, apertura de la entrada e ingreso al patio. Las imágenes se generan desde los fondos originales en resolución completa y se guardan en WebP de alta calidad; no se extraen de pequeñas celdas de una hoja de contactos. Los fotogramas 12, 13, 24, 25 y 36 coinciden con los fondos estáticos correspondientes para evitar saltos al detener o terminar cada tramo.

El avance queda pausado entre cada etapa y requiere un único botón para continuar; no hay avance automático ni diálogo de confirmación de lectura. El patio utiliza `assets/patio-cadetes-panoramico.webp` en escritorio y `assets/patio-cadetes-vertical.webp` en móviles. La capa de animación permanece por encima de los fondos estáticos hasta que termina cada secuencia, evitando que aparezca el patio antes de tiempo. El pensamiento y el botón final ocupan zonas separadas para evitar superposiciones. Cande todavía no ha cruzado el Parapeto.


## v7 — Vista panorámica y Parapeto 3D

- Se corrige el espacio móvil entre pensamientos, textos y botones de avance en la llegada a Basgiath.
- Antes del juego aparece una vista exterior panorámica basada en `Fortalezas sobre el abismo brumoso`, con la narración de la mortalidad anual indicada para esta historia.
- El Parapeto se reemplaza por una escena WebGL/Three.js en primera persona: movimiento continuo sobre un puente estrecho, control lateral del equilibrio, empujes de viento, lluvia, tormenta, puntos de control y caída animada con recuperación.
- En celular: mantener `AVANZAR` y usar las flechas de equilibrio o deslizar sobre la escena. En escritorio: `W` o `Espacio` para avanzar, `A`/`D` para corregir el equilibrio y `S` para retroceder.
- Three.js se carga desde jsDelivr (`three@0.160.0`), por lo que el primer acceso al Parapeto requiere conexión a Internet y un navegador con WebGL. El resto del proyecto conserva sus rutas relativas para GitHub Pages.
