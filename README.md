# Basgiath — v16 · Parapeto corregido y horizonte alineado

Proyecto web interactivo para GitHub Pages. Los archivos están directamente en la raíz del ZIP.

## Qué corrige esta versión

La captura de la v15 mostraba tres errores visuales distintos:

1. **Panorámica invertida verticalmente.** El cargador aplicaba `UNPACK_FLIP_Y_WEBGL=true`, mientras el cilindro asignaba `v=0` a los vértices superiores. Esa combinación invertía el contenido del fondo. La textura panorámica ahora se carga sin volteo vertical; la textura de piedra conserva su propio ajuste.
2. **Picos triangulares delante del destino.** `buildMountainAtEnd()` construía una fila de pirámides low-poly a ambos extremos y `buildDestinationKeep()` añadía un castillo cúbico. Esas geometrías tapaban la panorámica y parecían montañas artificiales. Se retiraron del mundo renderizado.
3. **Llanura como plataforma verde rectangular.** La malla del valle era pequeña y plana, por lo que sus límites entraban en el campo visual. Ahora se extiende mucho más allá del área visible, tiene ondulaciones suaves, variación procedural de pasto y niebla progresiva.

## Cambios visuales

- El panorama de 360° conserva su resolución original (4038 × 779) y ahora está orientado correctamente.
- El horizonte se mapea por bandas verticales: Basgiath queda centrado a la altura de la mirada, el cielo arriba y el valle debajo. Esto evita estirar la altura completa de la imagen sobre un cilindro desproporcionado.
- Se mantiene el giro horizontal de cámara para mirar alrededor.
- Se retiraron las pirámides rocosas repetidas y el castillo de bloques que generaban la silueta triangular de la captura.
- El valle inferior se extiende entre x = −620 y 620 y z = −980 y 520, con lomas suaves y bruma que oculta progresivamente la distancia.
- Se mantiene el puente 3D de losas irregulares y el ancho útil aproximado de 1,1 m.
- Se conserva la lluvia 3D, el viento, el avance mantenido, el equilibrio, las caídas y los checkpoints de la versión anterior.

## Alcance técnico y limitación conocida

El puente, las plataformas y la llanura son geometría 3D en tiempo real. El paisaje montañoso y la arquitectura lejana de Basgiath siguen funcionando como una envolvente panorámica de 360° para el horizonte. Esta corrección los alinea y orienta correctamente, pero **no convierte el horizonte en una ciudad completamente modelada con parallax 3D**. Para que la fortaleza se acerque con parallax real hacen falta modelos y capas de profundidad independientes.

## Publicación

Subir el contenido completo del ZIP a la raíz del repositorio de GitHub Pages, reemplazando los archivos anteriores. No subir una carpeta contenedora adicional.

El archivo `index.html` referencia el motor del Parapeto con una versión de caché `v16`. Después de publicar, hacer una recarga forzada del navegador para descartar recursos antiguos en caché.

## Verificación

- Los archivos JavaScript se validan con `node --check`.
- Se verifican las referencias locales y la integridad del ZIP.
- Se generó `PREVISUALIZACION_PANORAMICA_V16.png`, una proyección matemática del panorama desde la cámara frontal para comprobar orientación y ubicación del horizonte. **No es una captura del juego ni sustituye una prueba WebGL real.**
- El intento de captura mediante Chromium no pudo inicializar WebGL en el entorno de creación (fallo EGL/ANGLE por `xcb_connect`). Por eso esta versión no declara pruebas visuales reales en navegador ni en teléfono.
