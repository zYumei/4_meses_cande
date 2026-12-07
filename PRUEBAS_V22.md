# Pruebas — v22

## Ejecutadas localmente

- `node --check` sobre todos los archivos JavaScript.
- Verificación de rutas `src`, `href` y dependencias locales.
- Verificación de que el HTML principal referencia `parapet3d.js` y `parapet_scene.js` con caché v22.
- Verificación de que el botón muestra la instrucción vertical durante la calibración.
- Pruebas unitarias aisladas de promedio circular y normalización de diferencias angulares.
- Verificación de estructura e integridad del ZIP.

## Pendiente en dispositivo físico

No pude ejecutar el sensor de orientación real desde este entorno. La calibración debe comprobarse en Android sosteniendo el teléfono vertical durante el inicio, y luego inclinándolo suavemente a izquierda y derecha. No se afirma una validación física que no se realizó.
