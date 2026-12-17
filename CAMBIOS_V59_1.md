# Basgiath v59.1 — Dark Rock sin mezcla de Aerial Rocks en las montañas

- Base: v59 original. Se mantienen sus cuatro texturas Dark Rock, incluida la versión de escritorio 2K.
- Eliminada la mezcla de Aerial Rocks dentro de las muestras antirrepetición de montaña (`rockAnchor58`).
- Ampliada la máscara de montaña para abarcar sus pies y laderas, incluidas las laderas rocosas de la cascada, sin cambiar las alturas.
- El atlas anterior solo se conserva en las contribuciones rocosas del terreno no montañoso, incluido el fondo sumergido, para no cambiar el valle aprobado. Existe una transición estrecha en la interfaz con el valle.
- No se modifican geometría, agua, árboles, materiales base del suelo, animaciones ni recursos de las otras etapas.
- Prueba real Three.js / Mesa OpenGL ES 3.2: shaders de vértices y fragmentos compilados, programa enlazado.
- Comparación de 193.333 vértices: atributos de geometría y capas de suelo idénticos; 116.968 vértices de región montañosa seleccionada con máscara Dark Rock = 1; 5.659 vértices sumergidos sin cambio de máscara.
- Falta validación visual del juego completo y FPS.
