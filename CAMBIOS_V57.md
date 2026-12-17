# Basgiath v57 — terreno otoñal por distribución real

Base: Basgiath_v56_1_COMPLETA.zip.

- `js/trilla3d.mjs`: `crownShape57()` mide la proyección de las copas de los seis FBX normalizados; cada árbol conserva su posición y escala y añade la información de su copa a los registros existentes. `crownCoverage57()` genera una máscara espacial de hojarasca; mezcla irregular en los bordes. La hojarasca tiene prioridad sobre pasto y tierra.
- `forestGround()`: elimina `pathWear`, `clueWear` y `openingWear`; mantiene la ruta navegable de las versiones anteriores, sin pintar un sendero. Dos variantes de pasto existentes se muestrean con escalas/desplazamientos diferentes y ruido espacial multiescala; mezcla irregular con tierra, verde menos saturado y variaciones de tono. Usa el material original de hojas bajo los árboles. El relieve y la malla de colisión permanecen idénticos.
- Aerial Rocks 02: mezcla con las rocas originales en pendientes bajas y medias según normales reales, altura y cercanía a bordes; transición variable hacia roca alta. Protege agua y grava húmeda.
- No añade samplers, geometría ni hierba triangular. Se conservan los modelos y texturas originales.
- `js/trilla.js`, HTML: versión visible V57, caché 5700 y función de descarga `window.__basgiath57.downloadPerformance57()`; nueva página test-trilla-v57.html.

## Validación efectuada
- Sintaxis JS y generación de programas reales de Three.js.
- Compilación y enlace del shader de terreno en OpenGL ES 3.2 Mesa.
- Prueba con seis FBX y 113 árboles: radios de copa 2,41–8,49 m. En las muestras de terreno plano y seco con cobertura de copa superior a 80 %, peso medio de hojarasca 97,4 % (17.665 vértices). En muestras abiertas con cobertura inferior a 5 %, peso medio 0,067 % (49.065 vértices).
- Posiciones, UV, normales e índices del terreno idénticos a v56.1, verificados por SHA-256: 193.333 vértices / 384.896 triángulos.
- Prueba visual integral pendiente: Chromium bloqueó la navegación local (ERR_BLOCKED_BY_ADMINISTRATOR). No se certifica apariencia, FPS ni ausencia de regresiones de juego en ejecución. Además, una prueba auxiliar de material renderizó la malla real con los seis mapas de color y la misma función GLSL de mezcla en OpenGL ES; confirma que el material se dibuja, con hojarasca localizada y variaciones de suelo. Es una vista superior de material aislado, no una captura del juego, sin sus árboles, agua, sombras o iluminación completa.
