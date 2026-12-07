# Pruebas y límites — v19

## Verificaciones realizadas

- `node --check` en todos los JavaScript del proyecto: correcto.
- Referencias locales extraídas del HTML: 29 verificadas, sin archivos faltantes.
- IDs del HTML: 69 identificadores, sin duplicados.
- Imagen vertical v19 y mapa aéreo del valle: incluidos en `assets/`.
- Se comprobó estáticamente que el shader usa UV normalizadas, cauce de río y niebla inferior atenuada.
- Integridad del ZIP: verificada después de empaquetar.

## Pendiente de validación visual en dispositivo real

- No pude ejecutar una captura en Chromium de este entorno porque el navegador bloqueó la carga local y del servidor de prueba (`ERR_BLOCKED_BY_ADMINISTRATOR`).
- Por eso no afirmo haber validado el renderizado WebGL en una GPU Android real.
- En el teléfono hay que confirmar la introducción a pantalla completa y, durante la caída, la visibilidad del río, las colinas y las zonas de suelo con niebla moderada.
