# Pruebas v18

## Verificaciones de archivos
- Integridad del ZIP: pendiente de empaquetado; se verificará con `unzip -t`.
- Referencia de la imagen vertical: comprobada contra `assets/parapet-intro-mobile.webp`.
- HTML/CSS: selectores dedicados a móvil añadidos al final de la hoja para prevalecer sobre las reglas responsive heredadas.
- JavaScript: no se modificó ningún archivo JavaScript.

## Verificación visual
Se debe revisar en un teléfono real que la imagen vertical cubra el viewport completo, que el panel de texto no tape la unión entre fortalezas y que el botón respete el margen inferior del navegador. El modo de escritorio conserva la imagen panorámica horizontal original.

No se declara validación en dispositivo físico si no se ejecuta allí.
