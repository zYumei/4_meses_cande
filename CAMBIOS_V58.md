# Basgiath v58 — montañas naturales
Base: v57 aprobada. Solo se modifica el muestreo del PBR de las montañas y laderas rocosas de la cascada.
- Se conserva el relieve, los árboles, la hojarasca, la mezcla de pasto y tierra, el agua y los sistemas narrativos.
- Nuevo muestreo triplanar antirrepetición: tres anclas compartidas por triángulos vecinos, rotaciones, escalas y desplazamientos reproducibles.
- Gradientes explícitos para mipmaps, transformación inversa de normales y muestreo sincronizado de color, normales y rugosidad; variación tonal de roca a escala grande.
- Máscara nueva limitada a la masa montañosa y laderas rocosas; excluye terreno sumergido y puntos con cobertura de roca inferior a 0.12.
- No se alteran mapas PBR, geometría, colisiones ni atributos de terreno de v57.
Pruebas: sintaxis, compilación/enlace de shaders reales Three.js en OpenGL ES 3.2, comparación aislada de albedo en malla real, hashes de todos los atributos originales y los índices idénticos (193333 vértices, 384896 triángulos); 79995 vértices con cobertura de roca <0.12 sin máscara nueva. Pendiente prueba visual completa en el navegador y medición de FPS. La corrección puede aumentar lecturas de textura en roca; no agrega samplers.
