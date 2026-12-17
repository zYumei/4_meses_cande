# Basgiath v42.2 — parche local
Aplicar sobre v42 (incluye corrección de arranque de v42.1), reemplazando los archivos.
- Charcoal no se carga: la malla estática original tiene postura aérea y no posee esqueleto. Sus plazas se cubren con European, Black y Mountain; 60 adultos + Andarna.
- Mountain: se congela el fotograma a los 8 s, inspeccionado mediante reconstrucción de vértices del modelo. European usa Idle Sit/Stand; Black usa muestra fija de Scene. Sin reproducción continua de clips de dragón.
- Los adultos se anclan al suelo de la pradera, no a la altura de la montaña. Se conserva el tamaño de Andarna y el rango de tamaños adultos.
- Mallas congeladas conservan todos los triángulos para no dañar las alas.
- Normalización de tonos de las rocas de pared y del macizo a gris cálido, preservando detalle, mapas normales y rugosidad. Rocas sueltas del suelo sin cambios.
- Marrones tierra/cuero, naranjas cobre/ámbar con textura de mayor luminosidad. Andarna conserva su material dorado.
- Cadetes, suelo, cámara, diálogos y resto de etapas intactos.
Pruebas: sintaxis Node; controlador simulado (70 s, 13 diálogos, transición única); selección de poses simulada; inspección numérica de mallas y poses originales; rutas de modelos presentes en v42. No se verificó el render WebGL real ni FPS.
Solo uso local hasta resolver las condiciones de distribución de Fab.
