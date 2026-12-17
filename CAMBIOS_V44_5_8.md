# Basgiath · Trilla v44.5.8 LOCAL

Base: ZIP completo v44.5.7. No se han creado imágenes para sustituir escenas. Los modelos FBX/GLB, texturas, audio y resto de recursos se conservan sin alteración.

## Cambios reales

1. **Distancia antes de elegir:** el objetivo del hocico pasa de 0,24 m a 2,15 unidades delante de Cande, ligeramente por encima de su vista. La parada corporal calibrada incluye un margen mayor. La IK comprueba la separación mínima axial del hocico y vuelve a intentar una pose segura si se invade. Esto evita buscar la posición de contacto antes de elegir. No es un colisionador completo de la cabeza.
2. **Mano:** se conserva la malla real de `girl.glb`, eliminando el resto del personaje por pesos de skinning. Se resuelve el brazo derecho en coordenadas del mundo, con alcance limitado por las longitudes de brazo/antebrazo, dorso hacia cámara, pulgar orientado anatómicamente y palma hacia el dragón. Se reduce el near plane a 0,045, se desactiva la niebla en la mano y se adapta el encuadre para incluirla. La mano se calcula antes que Vaerath para entregar su posición real. No se añaden primitivas geométricas para representarla.
3. **Contacto:** se muestrean vértices reales de la palma y de la parte superior del hocico; el objetivo es la posición deformada de la palma, con margen de 0,018. Al elegir mano, se prueban nueve posiciones del cuerpo dentro de un desplazamiento adicional de hasta 2,4 unidades y se elige la de menor error con penalización de invasión. Se restauran las poses de calibración antes de renderizar. El acercamiento ocurre suavemente después de extender la mano, no de golpe. La IK del cuello conserva el mejor resultado de hasta 20 iteraciones y limita el giro adicional de cada articulación. No se garantiza convergencia física sin ejecutar el rig en WebGL.
4. **Continuidad:** módulo `trilla-encounter-v4458.mjs` con reloj compartido para aparición, elección y vínculo. Al cruzar la fase 6 a 7, se conservan valores de posición, inclinación y contacto. La mano se mantiene al inicio del vínculo; se retira antes de finalizar el retroceso. La cámara mantiene las coordenadas de Cande y adapta su orientación/FOV, sin traslado de cámara.
5. **Retroceso:** 5,3 unidades en 4,6 s, desde 1,2 a 5,8 segundos del vínculo. Usa el clip original `Walk` en sentido inverso, con velocidad objetivo según la derivada del desplazamiento; la conversión a velocidad del clip usa el factor nominal 1,35 de la implementación previa, no una medición de zancada. El diálogo mental comienza a los 6 s. La inclinación del cuello se reduce de forma continua y la cabeza se orienta hacia los ojos de Cande.
6. **Fondo:** todos los dragones secundarios voladores se ocultan durante las fases 5–7; se mantiene su comportamiento durante la exploración.
7. **Conservado:** mandíbula, dientes, FBX original, geometría de labios de la versión aprobada, función de apoyo de patas, agua, demás escenas, diálogos y recursos originales.

## Pruebas efectivamente ejecutadas

- `node --check js/trilla3d.mjs` y `node --check js/trilla.js`.
- `node test-trilla-v4458-encounter.mjs`: continuidad de valores de la coreografía para tres elecciones, mano antes del contacto, retroceso antes del diálogo.
- `node test-trilla-v444.mjs`: 81 ramas narrativas.
- `node test-trilla-controller-v4458.mjs`: controlador de siete fases con renderer simulado.
- `node --experimental-vm-modules test-trilla-v4458-imports.mjs`: enlace real de los módulos locales con Three.js simulado.
- `node test-trilla-v4458-geometry.mjs`: geometría del agua sin cambios.
- `python test-trilla-v4458-assets.py` (requiere NumPy y SciPy): lectura del FBX binario, existencia de articulaciones y clip Walk; 1.933 triángulos del brazo, 76 candidatos de palma, cinemática y skinning independiente del GLB real, proyección de mano en dos encuadres representativos. No simula el dragón ni renderiza la escena.
- Comparación literal de los bloques de mandíbula, labios y plantado al suelo frente a v44.5.7.

## Límites

No se pudo ejecutar Three.js/WebGL porque el CDN externo no se resuelve desde el entorno de trabajo. En consecuencia no se verificó visualmente la oclusión mano/hocico, la distancia final real de contacto, los apoyos durante el paso ni la continuidad de la malla animada. La v44.5.8 es una implementación con pruebas parciales, no una versión visualmente certificada. Los diagnósticos de `debug445=1` informan contacto previsto, separación real de muestras, cámara y apoyos. Para saltar directamente al encuentro solo en la página de pruebas, abrir `test-trilla-v44.html?encounter=1&debug445=1` y pulsar Entrar al valle; el juego normal no cambia de ruta.
