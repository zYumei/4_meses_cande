# Registro de cambios — v17

## Correcciones respecto de v16

### 1. Cielo superior sin estiramiento
- Se sustituyó la proyección de bandas con filas UV fijas por una envolvente cilíndrica basada en ángulos de elevación.
- La franja central usa el campo vertical que corresponde a la relación de aspecto del panorama ultraancho (aprox. 69,6° para 4038 × 779).
- La geometría superior prolonga el cielo hasta 80° y usa nubes procedurales con coordenadas horizontales periódicas, movimiento lento y destellos.
- La extensión superior se mezcla con la fila superior real de la panorámica, evitando una costura brusca.

### 2. Niebla inferior
- Se eliminó el uso de un tono verde oscuro uniforme para prolongar el fondo bajo el panorama.
- La extensión inferior ahora genera capas de niebla azul grisácea, con movimiento lento y mezcla con el borde inferior de la imagen original.
- La envolvente alcanza una elevación inferior de −88° para permitir mirar hacia el abismo sin revelar el borde del cilindro.

### 3. Llanura con textura y relieve
- Se agregó `assets/parapet-meadow.webp`, textura cuadrada 1024 × 1024 de pasto húmedo, musgo, tierra y pequeñas piedras.
- Se corrigieron los bordes de la textura para que repita sin una costura evidente.
- Se reemplazó el color verde plano por muestreo de textura en coordenadas del mundo.
- Se amplió la malla del valle a 88 × 88 celdas, aproximadamente entre x = −2100 y 2100 y z = −2750 y 1900.
- Se incorporaron lomas suaves y normales calculadas a partir de la superficie.
- Se redujo la niebla fija sobre el terreno y se añadió transparencia gradual entre 350 y 1400 unidades para fundir la llanura con el horizonte.

### 4. Renderizado
- Se agregaron los uniformes de tiempo y destello al shader de entorno.
- Se habilitó composición alfa en el renderizado del mundo para que la llanura se desvanezca sin una línea recta.
- Se amplió el plano de recorte a 6000 unidades para incluir la extensión inferior de la envolvente.
- Se actualizó la referencia de caché del motor a `parapet3d.js?v=20261207v17`.

## Sin cambios intencionales

- Introducción, narración y transiciones anteriores al Parapeto.
- Ancho y textura base del puente.
- Botón de avance, controles de equilibrio y sensor.
- Viento, caídas, puntos de control y victoria.
- No se agregó el Gauntlet ni ninguna etapa posterior.


## v24 — El entrenamiento cinematográfico
- La pantalla 5 ahora utiliza la imagen de la sala de entrenamiento elegida, con versiones panorámica y vertical.
- Se añadió la llamada del instructor, un consejo de otra cadete y un pensamiento de Cande antes de entrar al combate.
- Se conserva el minijuego de tres respuestas: bloquear, esquivar y contraatacar.
