# Basgiath — Etapa posterior al Parapeto v23

Versión de trabajo del proyecto interactivo para GitHub Pages. Esta entrega se concentra en compatibilidad de texturas WebGL en móviles, mayor definición del terreno y una extensión fotográfica independiente para el cielo.

## Publicación

El ZIP contiene los archivos directamente en la raíz. Extraer su contenido sobre la raíz del repositorio de GitHub Pages, conservando `assets/` y `js/`.

## Cambios v21

- Carga de imágenes convertida a Canvas 2D antes de subirlas a WebGL, con reducción automática según `MAX_TEXTURE_SIZE` del dispositivo.
- Cada textura mantiene su unidad WebGL reservada y la carga termina antes de iniciar la partida.
- Pantalla de preparación mientras se descargan y preparan los recursos; se informa un error explícito si falta una textura esencial.
- Textura aérea del valle con mipmaps en dimensiones POT, filtrado anisotrópico cuando está disponible y textura de detalle de pasto repetible.
- Relieve del valle ampliado con colinas de varias escalas, cauce fluvial deprimido y bancos elevados.
- Cielo superior separado del panorama principal: evita estirar la última franja de la imagen al mirar hacia arriba.
- La vista inferior del fondo usa el mapa del valle, mezclado con niebla atmosférica.
- Shader con alternativa `mediump` cuando el dispositivo no ofrece `highp` en fragmentos.

## Diagnóstico en el navegador

Después de entrar al Parapeto, la consola expone `window.Parapet3DDiagnostics` con `MAX_TEXTURE_SIZE`, unidades disponibles y el estado/dimensiones de cada textura. También queda disponible `test-webgl.html` para iniciar el renderizador de forma directa.

## Compatibilidad

El código contempla GPUs móviles con límites de textura menores y ausencia de `highp` en fragment shaders. La validación de sintaxis, referencias y recursos no sustituye una prueba en el Android físico ni en la GPU de escritorio.


## v22 — Calibración del equilibrio móvil

- El teléfono sostenido en vertical durante el inicio establece el punto neutro (0) del sensor.
- La referencia se obtiene promediando varias lecturas circulares, en lugar de tomar un único evento inicial.
- Se añadió una zona muerta de 3,5° y suavizado progresivo para reducir vibraciones y deriva.
- Si el sensor no proporciona lecturas suficientes, se activa el control alternativo por deslizamiento.
- El diagnóstico `Parapet3D.diagnostics` expone el estado y la referencia de calibración.


## v23 — Llegada al patio de supervivientes

La pantalla «Los que lograron cruzar» utiliza la imagen cinematográfica elegida para el patio, con encuadre proporcional adaptable a móvil y escritorio. Incluye diálogos breves de los cadetes y pensamientos de Cande antes de continuar hacia la siguiente etapa.


## v24 — El entrenamiento
La pantalla «El entrenamiento» utiliza la imagen cinematográfica seleccionada para el patio de combate, con variantes horizontal y vertical para escritorio y móvil. La secuencia presenta a cadetes practicando, el llamado del instructor, el consejo de una compañera y los pensamientos de Cande antes de iniciar el desafío de bloquear, esquivar y contraatacar.


## Pantalla 4 · El Cuadrante de Jinetes (v25)
La escena del recorrido por el Cuadrante utiliza ahora la fotografía panorámica suministrada del patio gótico de Basgiath. Se retiró el pasillo lateral ilustrado y se reemplazó por una composición cinematográfica a pantalla completa, con movimiento de cámara lento, llovizna residual y partículas discretas. La secuencia narrativa presenta la advertencia sobre el peligro de los propios compañeros y el pensamiento de Cande: reconoce el riesgo, no subestima a nadie y recuerda que ya se ganó su lugar al superar el Parapeto. El botón final conduce a la pantalla de entrenamiento existente.

## Pantalla 4 · Diálogos manuales (v26)
Los textos del Cuadrante ahora permanecen visibles hasta que el usuario avance con el botón centrado «Siguiente diálogo». El botón cambia a «Acercarme al patio de entrenamiento» únicamente en la última intervención. Se aumentó ligeramente la tipografía y se ajustaron el botón y los márgenes para móviles.

## Versión actual: v46.1 LOCAL

Ver `CAMBIOS_V46_1.md` y `PRUEBAS_V46_1.txt`. Audio de respaldo local (voces sintéticas provisionales), pulido de Vaerath y rutas secas de cadetes.

## Versión anterior: v46 LOCAL

Consultar `CAMBIOS_V46.md` para cambios, instalación, pruebas y límites de verificación.

## v46.2 LOCAL

Ver CAMBIOS_V46_2.md, PRUEBAS_V46_2.txt y GUION_VOCES_V46_2.txt. Trilla local: `py -m http.server 8000`; abrir `test-trilla-v44.html?debug445=1`. Doblaje provisional reemplazable mediante `tools/importar-voces-v462.py`.

## v47 LOCAL (actual)

Doblaje definitivo integrado (64 MP3 locales, no requiere API ni instalación de voces). Ver `CAMBIOS_V47.md`, `PRUEBAS_V47.txt` y `GUION_VOCES_V47.tsv`. La Trilla y su coreografía parten de v46.2 sin cambios visuales. Arrancar desde raíz con `py -m http.server 8000` y abrir `index.html` o `test-trilla-v44.html?debug445=1`. Diagnóstico: `__basgiath47.snapshot()`.
