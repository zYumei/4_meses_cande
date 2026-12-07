# Pruebas v26 — Cuadrante de Jinetes

## Comprobaciones realizadas

- Sintaxis de JavaScript comprobada con `node --check` para todos los archivos de `js/`.
- Verificado que la pantalla 4 contiene cuatro pasos narrativos y que el texto solo cambia dentro del callback de «Siguiente diálogo».
- Verificado que «Siguiente diálogo» se asigna únicamente cuando hay otro diálogo pendiente.
- Verificado que el último paso presenta «Acercarme al patio de entrenamiento» y conduce a `Flow.go(5, 'black')`.
- Verificado que los temporizadores pendientes se cancelan al abandonar la escena.
- Verificados los recursos locales y la presencia de `assets/cuadrante-jinetes-patio-v25.webp`.
- Verificada la actualización de caché de `styles.css` y `js/scenes_b.js`.
- Verificada la integridad del ZIP.

## Pendiente

No se realizó una prueba en un teléfono físico ni una sesión de renderizado WebGL/navegador automatizada en esta entrega. Los cambios de tipografía y ubicación del botón se verificaron en CSS; la experiencia real en pantallas móviles deberá comprobarse en el dispositivo.
