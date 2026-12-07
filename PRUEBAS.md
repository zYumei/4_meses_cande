# Pruebas — v16

| Comprobación | Resultado | Alcance |
|---|---|---|
| `node --check` en JavaScript | Correcto (18 archivos) | Sintaxis de scripts |
| Rutas locales HTML/CSS/JS | Correcto | No se encontraron rutas faltantes |
| Referencia de caché del motor | Correcta | `parapet3d.js?v=20261207v16` |
| Carga vertical del panorama | Corregida en código | `flipY=false` para el horizonte |
| Bandas UV del horizonte | Verificadas matemáticamente | Castillo a la altura de la mirada |
| Geometría triangular de montañas | Retirada del armado | Ya no se invoca `buildMountainAtEnd()` |
| Castillo cúbico low-poly | Retirado del armado | Ya no se invoca `buildDestinationKeep()` |
| Llanura inferior | Ampliada | Malla extensa, ondulada y con niebla |
| ZIP | Verificado | Integridad del archivo |
| Captura WebGL real | No completada | Chromium no inicializó EGL/ANGLE en este entorno |
| Prueba en teléfono físico | Pendiente | Requiere dispositivo real |

## Evidencia visual disponible

`PREVISUALIZACION_PANORAMICA_V16.png` es una proyección matemática del recurso panorámico en la cámara frontal con el mapeo UV actualizado. Permite revisar que la fortaleza está derecha y centrada, pero no muestra el puente, el HUD ni el shader WebGL completo; no debe confundirse con una captura del juego ejecutándose.
