# Basgiath v44.5.1 LOCAL — Corrección de carga

Extraer sobre la instalación actual v44.5, conservando todos los modelos, texturas y audio. Reemplazar archivos si se solicita. Abrir `test-trilla-v44.html` desde el servidor local con Ctrl+F5. Cabecera esperada: `BASGIATH · TRILLA V44.5.1 LOCAL`.

El RAR recibido contiene la exportación `shoreWetness`, pero el error del navegador indica que la versión servida de `trilla-world-v442.mjs` no la contiene. Se evita reutilizar esa URL con el nuevo archivo `js/trilla-world-v4451.mjs`, que conserva todas las funciones y geometría de v44.5. Se actualizan las URL de CSS, controlador, renderer, estado y audio a la revisión 4451 en ambas entradas. No se modifican las animaciones ni los materiales de v44.5.

Pruebas aprobadas: sintaxis JS/MJS; enlace y evaluación de módulos locales reales con sustitutos de Three.js (`node --experimental-vm-modules test-trilla-v4451-imports.mjs`); 81 ramas narrativas; controlador simulado; pruebas geométricas v44.4 y v44.5. No se ha ejecutado WebGL con Three.js real porque el CDN no es accesible en el entorno de prueba. No se certifica el resultado visual ni el rendimiento. Si reaparece un error, verificar que el servidor local esté sirviendo la carpeta actualizada.
