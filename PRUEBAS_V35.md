# Pruebas v35

- Todos los archivos JavaScript y `carta.js` pasaron `node --check`.
- Las diez imágenes se copiaron sin recodificar.
- Chromium headless, escena aislada con HTML, CSS y JS reales y adaptadores mínimos de E/UI/Aud/Flow: captura de introducción en 393 × 760 y 1440 × 800, comprobación del renderizado y recorrido de las nueve pruebas mediante acciones y avance controlado del reloj de la escena. Se comprobó caída sin corregir equilibrio, salto prematuro, reintentos, éxito de los nueve obstáculos, resumen 5/5 y 9/9 y llamada de transición hacia escena 7. Sin errores de página en el ensayo.
- La navegación del navegador a localhost y al dominio de ensayo fue bloqueada por la configuración del entorno; por eso se ejecutó la escena con HTML local en memoria y adaptadores del motor. No es una prueba de integración completa ni del hardware Android. Pendiente: verificar desde el final del combate real, sonido y entrada multitáctil física, además de la transición efectiva al siguiente escenario.
