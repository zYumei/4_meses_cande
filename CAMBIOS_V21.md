# Registro de cambios — v21

## Compatibilidad móvil

- Las imágenes se convierten a Canvas antes de `texImage2D` para normalizar la decodificación WebP/HTMLImageElement.
- Se respeta `MAX_TEXTURE_SIZE` y se reduce la resolución de cada recurso antes de subirlo.
- Las cargas asíncronas vuelven a seleccionar la unidad correspondiente y se esperan antes de iniciar el recorrido.
- Se verifica `gl.getError()` tras subir las imágenes; los mipmaps tienen fallback a filtrado lineal si el controlador no logra generarlos.
- Se añade una pantalla de preparación para evitar iniciar el juego con texturas placeholder de 1×1.
- Se añade compatibilidad `mediump` para fragment shaders sin soporte de `highp`.

## Terreno

- El mapa aéreo del valle pasa a 2048×1024 y utiliza mipmaps para reducir aliasing/pixelación en escritorio.
- Se añade una textura repetible de detalle para hierba, musgo y suelo.
- Se amplía la amplitud del relieve y se agregan colinas de distintas escalas.
- El cauce del río tiene depresión y bancos elevados integrados en la malla.
- Se activa filtrado anisotrópico cuando la extensión está disponible.

## Cielo y caída

- Se incorpora `parapet-sky-v21.webp` como textura dedicada para el hemisferio superior.
- La zona por encima del borde panorámico deja de generarse mediante nubes procedurales que producían bandas y apariencia estirada.
- La zona inferior toma el mapa aéreo del valle y lo mezcla con niebla continua según el ángulo de visión.

## Conservado

- Geometría y ancho útil del puente.
- HUD, botón de avance, equilibrio, viento, checkpoints y secuencia de caída.
- Introducción panorámica y resto de escenas narrativas.
