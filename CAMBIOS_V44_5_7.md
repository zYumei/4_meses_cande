# Basgiath · v44.5.7 LOCAL · experimental

Base: proyecto completo v44.5.6. Se conservaron los recursos originales, la mandíbula, el diseño de Vaerath y el resto de escenas. No se hizo ninguna modificación adicional de los dientes.

## Cambios realizados
- Apoyo: se identifican por pesos de skin los vértices pertenecientes a las cuatro patas (`hand`, `fingers`, `foot`, `toes`). Se toman hasta 96 muestras inferiores por pata y se compara su altura deformada con el terreno. Se ajusta el cuerpo y, estando quieto, se aplica una corrección limitada a las articulaciones de las patas. Durante los pasos se conserva la animación de caminar.
- Brazo: se reemplazaron las figuras geométricas por triángulos del brazo derecho del modelo original `girl.glb`, conservando piel, texturas, pesos y esqueleto. Se usa IK de dos segmentos para el codo y la muñeca; se orienta la palma hacia el dragón y el dorso hacia la cámara.
- Contacto: mano y hocico utilizan una misma posición objetivo en coordenadas del mundo. La mano se extiende primero, el dragón da un pequeño paso hacia ella y se refuerza el IK del cuello. El objetivo del hocico está ligeramente debajo y delante de la palma.
- Vínculo: Cande ya no tiene un desplazamiento artificial de cámara en fases 5–7; se ajusta el encuadre por campo de visión y orientación. La posición y la inclinación finales de la fase de elección coinciden con el comienzo del vínculo.
- Retroceso: se programaron 4.2 unidades de desplazamiento en un arco temporal suave con el clip Walk invertido, terminando antes del diálogo. Se eleva progresivamente el cuello y la cámara sigue los ojos.
- Diagnóstico: `?debug445=1` muestra en la consola las distancias de las patas al suelo, la distancia del hocico a la palma calculada y a la palma real estimada y la inclinación de cámara.

## Comprobaciones
Sintaxis JS, enlaces de módulos locales (Three.js simulado en esa prueba), controlador, 81 ramas narrativas y geometría matemática del valle: aprobados. La antigua prueba estructural v44.5 falla por buscar la firma anterior de contactIK; se conserva y se incorpora una prueba nueva v44.5.7. No se validó el render WebGL ni los contactos en ejecución: no se pudo cargar Three.js desde el CDN en este entorno. La corrección visual, el rendimiento y la sincronización exacta de los pasos siguen pendientes de confirmación. No se garantiza que la palma alcance el hocico ni que las cuatro patas queden perfectamente apoyadas en todos los fotogramas.

## Uso
Extraer todo en una carpeta nueva. Iniciar el servidor local habitual y abrir test-trilla-v44.html. La cabecera debe indicar v44.5.7 LOCAL. Requiere conexión al CDN de Three.js, como la versión anterior.
