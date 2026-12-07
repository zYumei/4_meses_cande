# Auditoría del Parapeto — v16

## Diagnóstico de la captura v15

La captura mostraba el contenido del panorama orientado al revés respecto de los UV de la envolvente. El problema estaba en la combinación de `UNPACK_FLIP_Y_WEBGL=true` con UV superiores iguales a 0 e inferiores iguales a 1. Al corregir la carga de la panorámica por separado de la textura de piedra, la arquitectura queda derecha.

La silueta de picos triangulares no pertenecía al panorama: era geometría cercana generada por `buildMountainAtEnd()`. El castillo cúbico de `buildDestinationKeep()` también se superponía al destino fotográfico. Ambos elementos se retiraron de `buildWorld()`.

La zona verde inferior era una malla de terreno finita de aproximadamente 360 × 310 unidades, casi plana y demasiado cerca del campo de visión. Se sustituyó por una llanura ondulada mucho más extensa, con variación de pasto y niebla progresiva.

## Correcciones técnicas

- Carga independiente de texturas con control explícito de `flipY`.
- Envolvente panorámica con 192 segmentos alrededor del eje horizontal y bandas UV verticales.
- La banda central sitúa el horizonte en `v = 0.30`, alineando la base de Basgiath con el eje de mirada frontal.
- Sin pirámides de montaña ni torreones low-poly delante del destino.
- Llanura inferior de 54 × 52 celdas, límites x −620/620 y z −980/520, y altura nominal −142 con ondulaciones.
- Niebla de valle y variación procedural de pasto.

## Verificación realizada

- Se comprueba la sintaxis de los archivos JavaScript con Node.js.
- Se revisan las rutas locales de recursos y los puntos de entrada del motor.
- Se calcula y guarda una previsualización de la proyección frontal del panorama con el mismo mapeo UV vertical. El resultado ubica Basgiath erguido en el centro, con cielo arriba y valle abajo.
- Se intenta una captura real usando Chromium headless; la inicialización de WebGL falla en este entorno en EGL/ANGLE (`xcb_connect() failed`). No se considera superada la prueba WebGL real.

## Limitación conocida

La fortaleza y las montañas lejanas son una panorámica envolvente, no una escena arquitectónica enteramente modelada. El puente y la llanura sí son geometría 3D en tiempo real. Para añadir parallax real del destino habrá que reemplazar progresivamente la panorámica por modelos/relieves separados y materiales de entorno.
