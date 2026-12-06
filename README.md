# Basgiath — versión v10

Proyecto completo para GitHub Pages. Los archivos del sitio se encuentran directamente en la raíz del ZIP.

## Ajustes de esta versión

- Refuerzo de la zona táctil de los botones de avance: toda la superficie visible del botón es interactiva, no solo sus bordes.
- Las capas decorativas, imágenes, textos y lienzos no interceptan pulsaciones; los controles mantienen eventos táctiles propios. Los botones de escenas apagadas y el panel del patio con atributo `hidden` quedan realmente fuera del hit-testing.
- Los botones de la entrada y del patio usan una distribución de tres columnas simétricas para centrar el texto aunque tengan ornamentos laterales.
- Los pensamientos de Cande quedan ligeramente por encima del botón correspondiente.
- En la entrada al patio, el encuadre cambia suavemente a vertical durante el recorrido en celular, no al terminar.
- En celulares, los últimos fotogramas panorámicos se funden hacia la fotografía vertical del patio; la fotografía vertical es idéntica al recurso final, evitando el salto de encuadre.
- En escritorio, la secuencia conserva su versión panorámica y el fotograma final coincide con el fondo panorámico del patio.

## Uso

Subir el contenido completo de este ZIP a la raíz del repositorio publicado con GitHub Pages, reemplazando la versión anterior. No requiere instalar bibliotecas ni extensiones para la interfaz; el juego del Parapeto sigue utilizando el renderizador WebGL local incluido en `js/parapet3d.js`.

## Pruebas estáticas

Se comprobaron sintaxis de JavaScript, referencias locales de recursos, IDs HTML únicos e integridad del archivo ZIP. Se ejecutaron pruebas de hit-testing en Chromium emulado a 360×740, 412×915 y 1365×900: las cuatro esquinas y el centro de los botones visibles reciben el evento correcto; los botones de escenas inactivas no interceptan toques. También se verificaron separaciones entre diálogos y botones (11–14 px en entrada/patio, 8 px en la introducción móvil, 12 px en escritorio). Esto valida la composición DOM/CSS, pero no sustituye la comprobación final en un dispositivo físico.
