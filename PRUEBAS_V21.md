# Pruebas — v21

## Ejecutadas

- `node --check` sobre todos los archivos JavaScript del proyecto.
- Verificación de referencias locales `src`, `href` y rutas de textura del renderizador.
- Decodificación de las imágenes WebP nuevas y existentes.
- Verificación de dimensiones, recursos de texturas y estructura del ZIP.
- Inspección del flujo de carga: el renderizador espera las texturas antes de iniciar el bucle de juego.

## No completadas

- No se pudo completar el renderizado real en Chromium de este entorno: ANGLE/SwiftShader no pudo inicializar EGL (`EGL_NOT_INITIALIZED`).
- No se pudo validar en el Motorola ni en otra GPU Android física.
- No se pudo certificar el aspecto final de las vistas hacia arriba, suelo y caída en GPU real.

## Diagnóstico para la prueba física

Al entrar al juego, `window.Parapet3DDiagnostics` informa:

- `maxTextureSize`
- `maxTextureUnits`
- `fragmentHighp`
- `textureStatus.panorama`, `piedra`, `valle`, `cielo` y `detalle-del-terreno`, incluyendo resolución final y si se generaron mipmaps.

Si una textura esencial no se puede cargar, v21 muestra un error explícito en lugar de renderizar un mundo sin texturas.
