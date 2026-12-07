# Pruebas — v17

| Comprobación | Resultado | Alcance |
|---|---|---|
| `node --check` en JavaScript | Correcto | Sintaxis de todos los scripts |
| Referencias locales | Correcto | HTML, CSS, JS y recursos presentes |
| Referencia de caché del motor | Correcta | `parapet3d.js?v=20261207v17` |
| Proyección panorámica | Corregida en código | Banda central por elevación angular, sin filas UV estiradas |
| Extensión superior | Implementada | Nubes procedurales y destellos en shader |
| Extensión inferior | Implementada | Niebla azul grisácea hasta −88° |
| Textura de prado | Verificada | 1024 × 1024; diferencias medias de borde inferiores a 1,3 niveles RGB |
| Malla de valle | Verificada en código | 88 × 88 celdas, lomas suaves y terreno extendido |
| Fundido del terreno | Implementado | Alfa gradual entre 350 y 1400 unidades |
| Integridad del ZIP | Verificada | `unzip -t` sin errores |
| Renderizado WebGL en Chromium | No completado | El proceso EGL/ANGLE/SwiftShader no finalizó correctamente aun con Xvfb |
| Prueba en teléfono físico | Pendiente | Requiere dispositivo real |

## Alcance de la evidencia

Las verificaciones anteriores cubren sintaxis, rutas, recursos y estructura del renderizador. No equivalen a una captura del juego en ejecución. No se certifican todavía 60 FPS, calidad visual final en navegador ni comportamiento en hardware móvil.


## v24 — El entrenamiento
- JavaScript de la escena 5 y scripts del proyecto revisados con `node --check`.
- Imagen horizontal y recorte móvil decodificados y comprobados.
- Rutas nuevas de recursos comprobadas.
- Los tres controles de combate y la transición hacia la pantalla 6 siguen presentes.
- No se pudo hacer una prueba visual en un teléfono físico desde este entorno.
