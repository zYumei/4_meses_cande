# Registro de cambios — v22

## Equilibrio del giroscopio

- Se corrigió la calibración inicial del sensor `deviceorientation`.
- El punto neutro se calcula promediando 12 muestras circulares del eje lateral activo.
- Durante la calibración se solicita mantener el teléfono vertical y el botón de entrada muestra esa indicación.
- Se aplica una zona muerta de 3,5° respecto del punto neutro, para que el teléfono vertical mantenga el equilibrio en cero.
- Se añadió suavizado de entrada y recentrado progresivo al volver a la posición vertical.
- Si el dispositivo no entrega al menos cuatro muestras en 1,2 segundos, se habilita el deslizamiento horizontal alternativo.
- Se conserva el eje apropiado según la orientación de pantalla: gamma en vertical y beta en horizontal.
- Se actualizó el identificador de caché de `parapet3d.js` a v22.

## Conservado

- Movimiento, viento, dificultad, checkpoints, caídas y recuperación.
- Texturas, entorno, puente, HUD e introducción de la v21.
