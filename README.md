# Basgiath — revisión v9

Proyecto web estático para GitHub Pages. Los archivos principales (`index.html`, `styles.css`, `carta.js`, `js/` y `assets/`) están directamente en la raíz del ZIP; no hay una carpeta contenedora.

## Correcciones de esta revisión

- Los botones de las pantallas de entrada están disponibles para interacción táctil y no quedan bloqueados por la precarga de fotogramas.
- Los pensamientos de la puerta y del umbral aparecen por encima de la secuencia cinematográfica.
- En el patio, el diálogo y el botón están en franjas separadas; el texto de los botones está centrado.
- El botón de la introducción panorámica al Parapeto acepta el toque incluso durante el fundido anterior y pone el inicio en cola hasta que la transición termina.
- Se añadió un nivel de viento válido para la escena 12 y se protegió el sistema de audio para que un parámetro incorrecto no interrumpa un cambio de escena.
- El Parapeto usa un renderizador WebGL local, sin Three.js, CDN ni dependencias JavaScript externas. El juego se renderiza en tiempo real; no es una sucesión de imágenes estáticas.
- Si el navegador no puede crear un contexto WebGL, aparece un diagnóstico legible en lugar de una pantalla negra.

## Requisitos

- Navegador moderno con JavaScript y WebGL habilitados.
- No requiere instalar aplicaciones, plugins ni bibliotecas.
- Publicar el contenido del ZIP en la raíz de GitHub Pages.

## Controles del Parapeto

- **Celular:** mantener `AVANZAR`; tocar izquierda/derecha para corregir el equilibrio; deslizar lateralmente sobre la escena también corrige.
- **Computadora:** `W` o espacio para avanzar, `A` / `D` para equilibrio y `S` para retroceder.

## Diagnóstico WebGL

No se instala un complemento para WebGL. Si aparece el aviso de entorno no disponible, actualizá Chrome o Brave y el sistema operativo. En una computadora, comprobá que esté activa la aceleración por hardware. En un teléfono, si el aviso persiste con el navegador actualizado, puede existir una limitación de la GPU o de WebGL del dispositivo.

## Verificación de esta revisión

Se comprobaron la sintaxis de los scripts, las referencias a los recursos locales, la integridad del ZIP y la navegación móvil automatizada en viewports de 360×740 y 412×915: los tres pensamientos aparecen, los botones no se superponen, se puede entrar en la introducción panorámica y se alcanza la escena del juego. El entorno de prueba no proporciona un contexto WebGL, por lo que no permite validar la representación gráfica 3D en hardware real; en ese entorno se verificó que se muestre el diagnóstico en lugar de una pantalla negra.
