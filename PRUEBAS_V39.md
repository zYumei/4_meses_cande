# Pruebas v39
- Sintaxis de `js/presentacion3d.mjs` y `js/presentacion.js`: `node --check`, ambas correctas.
- Controlador en Node con DOM, reloj y renderizador simulados: 70 s de tiempo activo, 13 subtítulos, 100 % de progreso, una transición automática a escena 7 (`fog`), botón oculto y limpieza en leave. Correcto.
- Integridad CRC del ZIP: correcta. Comparación de CRC con v38: solo cambian `js/presentacion3d.mjs`, `js/presentacion.js`, `index.html` y `presentacion.css`; se reemplaza el HTML de prueba por v39 y se agregan notas. Los recursos y scripts de las demás etapas se conservan.
- El bucle de formación crea 15 × 2 lados × 2 rangos = 60 adultos, más Andarna. La simulación anterior no ejecuta el renderizador.
- No verificados: aspecto visual, compilación de shaders GLSL en GPU, encuadre real, mezcla de los FBX, LOD, FPS, carga y estabilidad en móvil. Las pruebas de JS no sustituyen estas comprobaciones.
