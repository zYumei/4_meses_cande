# Pruebas y verificaciones — v15

## Comprobaciones completadas

- `node --check` sobre todos los archivos JavaScript de `js/`: correcto.
- Estructura de carpetas y referencias de scripts: revisadas.
- Recurso panorámico final: WebP RGB, 4038 × 779 px.
- Integridad del ZIP: se verificó después de generarlo.
- Confirmado que el renderizador ya no contiene la rutina `buildCliffsAndKeeps()` ni el dibujo de lluvia con `gl.LINES`.
- Confirmado por inspección que la geometría panorámica contiene 960 vértices y el draw call utiliza ese total, no 6.
- Confirmado que el único origen de navegación normal hacia `Flow.go(12)` es el botón de entrada al Parapeto desde el patio, ahora protegido por comprobaciones de escena activa y entrada única.

## Pruebas no completadas

No se pudo completar una prueba visual WebGL real en Chromium dentro del entorno de creación. El proceso de navegador devolvió errores de inicialización de ANGLE/SwiftShader y bloqueo administrativo al abrir la página local. Por esa razón no se adjuntan capturas del juego ejecutándose ni se declara validado el renderizado en hardware real.

Quedan pendientes en un navegador/dispositivo de publicación: vistas frontal, laterales, trasera y hacia abajo; recorrido y aproximación al destino; lluvia y reflejos; equilibrio, ráfagas, caída, checkpoints y recuperación; prueba vertical móvil y escritorio.

La imagen panorámica incluida en el ZIP es un recurso ambiental, no una captura del juego en ejecución.
