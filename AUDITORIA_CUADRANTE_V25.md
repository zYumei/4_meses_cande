# Auditoría — Pantalla 4: El Cuadrante de Jinetes (v25)

## Problema
La pantalla 4 seguía utilizando un escenario lateral dibujado con mampostería procedural y cadetes vectoriales. Su estética no coincidía con las imágenes cinematográficas fotográficas aprobadas para Basgiath.

## Corrección
Se sustituyó el renderizado del escenario de la pantalla 4 por la imagen panorámica proporcionada por el usuario. Se aplica una escala `cover` calculada según la proporción del viewport, sin deformar la imagen. El recorte en formato vertical mantiene el eje arquitectónico central y los cadetes del primer plano. Un zoom/paneo muy leve simula el desplazamiento de Cande sin introducir un movimiento brusco.

## Narrativa
La escena ahora transmite que sobrevivir al Parapeto no elimina el peligro: los propios compañeros pueden ser rivales letales. Cande siente la tensión, pero recuerda que superó el Parapeto y que se ganó estar en el Cuadrante. La escena termina ofreciendo la transición a entrenamiento.

## Alcance
Solo se reemplazó la pantalla 4 y sus estilos. La pantalla 5, el Gauntlet, las mecánicas del Parapeto y las escenas anteriores no se alteraron intencionalmente.
