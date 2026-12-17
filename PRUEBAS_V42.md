# Pruebas v42
- Node --check: presentacion3d.mjs, presentacion.js y test-presentacion-control-v42.cjs: OK.
- Controlador simulado: 70 s, 13 diálogos, 100%, transición única a escena 7, limpieza: OK.
- Los 11 GLB de roca tienen cabeceras y tamaños coherentes, índices dentro de rango, posiciones/UV/normales finitos y sin triángulos de área cero en las comprobaciones realizadas. Normales renormalizadas. Algunos escaneos originales tienen bordes abiertos; el nuevo terreno continuo y el enterramiento de las bases buscan ocultarlos.
- Verificación del clip original Mountain: muestreo de articulaciones de manos y pies a intervalos de 0,1 s; pose 71,1 s estable, no se reproduce la secuencia.
- Código de suelo y cadetes idéntico a v41; se verificó que los archivos ajenos a la escena no se modificaron.
- Pendiente: prueba WebGL real, aspecto de los bordes y texturas, orientación del gesto de cabeza, proporciones en pantalla y FPS en PC/celular. El entorno de desarrollo no tiene acceso al CDN de Three.js.
