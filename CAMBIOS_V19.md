# Basgiath · Parapeto v19

## Correcciones principales

- La introducción móvil ahora tiene un override inline de alta prioridad en el propio `index.html`, además de una hoja de estilos con identificador nuevo (`styles.css?v=20261207v19`). Se cambió el nombre de la imagen vertical a `parapet-intro-mobile-v19.webp` para evitar reutilización de caché.
- El terreno bajo el abismo usa un mapa aéreo de alta resolución, no repetido, con un río sinuoso, praderas, roquedales, suelo expuesto y manchas de bosque.
- El shader recibe UV normalizadas desde el vertex shader. Se elimina el muestreo a partir de coordenadas absolutas grandes que podía perder precisión en GPUs móviles con `mediump`.
- Se evita aplicar el material triplanar de piedra sobre el terreno verde.
- La llanura se amplía a 16 × 9 km y se añade relieve de colinas suaves, un cauce rebajado y bancos elevados.
- Se agrega al río una respuesta especular discreta y se reduce la luminosidad de la niebla inferior para que el valle no quede oculto por un velo casi blanco.
- Se conservan el puente, los controles, el viento, la caída y los checkpoints.
