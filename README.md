# Basgiath — v14 · Parapeto envolvente

Proyecto completo para GitHub Pages. Todos los archivos están directamente en la raíz del ZIP.

## Alcance de esta versión

Esta entrega trabaja exclusivamente sobre el Parapeto. No incorpora el Gauntlet ni modifica deliberadamente la secuencia de entrada a Basgiath, sus escenas narrativas o sus diálogos.

## Cambios de v14

- Se conserva la panorámica cinematográfica envolvente de 360° ya incluida en v13 como horizonte lejano.
- Se añadió un conjunto de acantilados tridimensionales alrededor del puente, con relieve irregular, estratos, espolones rocosos y profundidad vertical.
- Se incorporaron fortines, torres, ventanas cálidas y puentes secundarios en geometría 3D para que el paisaje no dependa exclusivamente de la panorámica.
- Se conserva la pasarela estrecha de aproximadamente 1,1 m, sus losas irregulares, la textura húmeda y la ausencia de barandas.
- Se mantiene el recorrido WebGL en primera persona, avance sostenido, equilibrio por inclinación, alternativa de deslizamiento, controles de teclado, viento, lluvia, caída y puntos de control.
- Se incorporó control de mirada vertical mediante arrastre sobre la escena; en escritorio, el botón derecho permite girar la vista horizontal y verticalmente; en celular, con el sensor activo el arrastre permite mirar y la inclinación sigue controlando el equilibrio.
- La cámara vuelve a su orientación inicial al reiniciar explícitamente la partida.

## Recursos reutilizados

Se mantienen los fondos cinematográficos y las texturas existentes, incluidos `assets/parapet-environment-wrap.webp`, `assets/parapet-stone.webp` y `assets/fortalezas-abismo-brumoso.png`. No se reemplazaron por nuevas imágenes ni se modificó la secuencia de entrada.

## Uso

Subir el contenido completo del ZIP a la raíz del repositorio publicado con GitHub Pages, reemplazando los archivos anteriores. No requiere instalación de dependencias. Para utilizar la inclinación del teléfono, abrir el sitio mediante HTTPS y conceder el permiso de orientación si el navegador lo solicita.

## Verificación realizada

- Sintaxis de los 18 archivos JavaScript comprobada con `node --check`: sin errores.
- Se verificó la presencia de las texturas panorámica y de piedra utilizadas por el renderizador.
- Se verificó que el ZIP conserva los archivos en la raíz y mantiene los recursos locales.
- Se intentó una captura de navegador Chromium en este entorno, pero el proceso headless no terminó correctamente. Por eso **no se declara validación visual WebGL ni certificación de 60 FPS**.
- No se pudieron validar aquí, en un dispositivo físico, los giros de cámara, la lluvia, los puntos de control ni las vistas de 360°. Esas comprobaciones siguen pendientes de una prueba en Chrome/Brave con aceleración gráfica real y en el celular objetivo.

## Limitación técnica conocida

La panorámica de 360° es una textura de horizonte y, por sí sola, no genera paralaje real. En v14 se complementa con geometría 3D para añadir relieve y profundidad en el entorno cercano y medio, pero no equivale a un mundo escaneado ni a una escena PBR con iluminación global. La apariencia final y el rendimiento deben comprobarse en hardware real.
