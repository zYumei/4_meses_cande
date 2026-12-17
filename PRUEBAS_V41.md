# Verificaciones v41
- Node --check: correcto en presentacion3d.mjs.
- Prueba de controlador con renderizador simulado: PASS (70 s, 13 intervenciones, 100 %, transición única a escena 7, limpieza).
- GLB nuevos: 16 comprobados estructuralmente, tamaños, bufferViews y referencias básicas válidas.
- Triángulos de las once rocas optimizadas (sin instancias): 118,572.
- Comparación CRC v40: cambiados ['js/presentacion3d.mjs', 'js/presentacion.js', 'index.html']; retirados ['test-presentacion-v40.html', 'test-presentacion-control-v40.cjs']; las demás entradas existentes permanecen sin cambios.
- HDRI originales truncados en la copia accesible: el HDRI Valley se reconstruyó a 1024 × 512 con filas válidas y el HDRI anterior en el hemisferio inferior. ZIP de grava incompleto: se conserva la textura anterior.
- No hay prueba de render WebGL real: no se puede resolver el CDN de Three.js desde este entorno. No se verificaron visualmente shaders, retarget de esqueletos, apariencia, colisiones ni FPS en celular. Probar con test-presentacion-v41.html antes de validar.
