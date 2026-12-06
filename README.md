# Basgiath — revisión v8

Proyecto web estático para GitHub Pages. Los archivos principales (`index.html`, `styles.css`, `carta.js` y `js/`) están directamente en la raíz del ZIP; no hay una carpeta contenedora.

## Cambios de esta revisión
- Reorganización móvil de los pensamientos de la entrada y del patio para separar texto y botones.
- Centrado explícito del texto de los botones de avance en pantallas táctiles.
- Introducción panorámica del Parapeto con narración y botón en zonas independientes, evitando que el bloque de texto invada el botón.
- La secuencia de 36 fotogramas mantiene el último fotograma visible entre etapas. Ya no retira la capa animada para revelar una imagen estática desfasada debajo.
- El Parapeto 3D intenta iniciar con Three.js. Si la biblioteca externa no responde, activa un modo alternativo jugable en perspectiva con movimiento, viento, equilibrio, caídas animadas, puntos de control y controles táctiles/teclado, en vez de dejar una pantalla negra.

## Requisitos
- Navegador moderno con JavaScript habilitado.
- Conexión a Internet para la versión WebGL completa (Three.js desde jsDelivr). Si no está disponible, se usa el modo alternativo incluido localmente.
- Publicar el contenido del ZIP en la raíz de GitHub Pages.

## Controles del Parapeto
- Celular: mantener `AVANZAR`; tocar izquierda/derecha para corregir el equilibrio; deslizar lateralmente sobre la escena también corrige.
- Computadora: `W` o espacio para avanzar, `A` / `D` para equilibrio y `S` para retroceder.

La revisión estática incluye comprobación de sintaxis JavaScript, referencias locales y estructura del ZIP. La prueba interactiva automatizada del navegador no pudo completarse en el entorno de trabajo.
