# Basgiath · v46.2 LOCAL

Base: v46.1 completa. Alcance: Trilla, pulido audiovisual y navegación; los recursos previos, mandíbula, coreografía cervical, posición de Cande, contacto, montura, trayectoria y textos existentes se conservan.

## Cambios
- Cadetes: asignación de seis destinos junto a dragones residentes laterales, fuera del camino principal; búsqueda de rutas en suelo seco con márgenes y obstáculos; prioridad a destinos distintos, aproximaciones separadas si comparten dragón y destino terrestre de respaldo cuando no hay camino. Al llegar dentro de 28 cm se detienen y miran al dragón. El instructor conserva su ruta segura. Se evita ocultar de golpe a los cadetes.
- Dedos: flexión gradual de las falanges distales de cuatro dedos, máximo 0,045 rad; se revierte si la palma se desplaza más de 2 mm. No se cambia el objetivo de la mano ni la cinemática cervical.
- Vida secundaria: morphs reales de parpadeo del FBX, microgestos de ojos, cabeza, alas y torso en reposo; apoyo de patas delanteras compensado. La respiración secundaria usa la envolvente del audio. Se desactiva en las fases delicadas del contacto, marcha y montura.
- Pisadas: evento por pata al descender tras levantarse, con umbrales, histéresis, separación temporal y comprobación del vértice de apoyo deformado contra terreno real. Diferenciación anterior/posterior de sonido, tono, polvo y posición. No equivale a garantizar ausencia de deslizamiento visual en cada fotograma.
- Escamas: rugosidad .94 → .98; intensidad del mapa de entorno .34 → .29; no se modifica textura, color ni FBX.
- Montañas: malla más densa, crestas suavizadas, variaciones de roca y vegetación mediante sombreado triplanar, profundidad atmosférica. Suelo: detalles de hojas, piedras pequeñas, raíces, ramas, hierba, variaciones oscuras sin colisionadores nuevos. Se conserva terreno transitable y corredor de la coreografía. Cielo: mezcla de horizonte y costura panorámica, tratamiento del polo superior. Falta comprobar shaders y rendimiento real.
- Audio: 10 efectos procedurales locales nuevos (4 inhalaciones, 4 exhalaciones, 2 respiraciones cercanas), ciclos con pausas naturales, exhalación cercana y resonancia tranquila durante el vínculo. Emisores independientes que siguen las alas izquierda/derecha. Buses separados para respiración y latidos; reducción diferenciada durante diálogo; música íntima en contacto y recuperación gradual con tema mayor al despegar.
- Voces: conserva 64 OGG provisionales de la v46.1. Se mide duración real del archivo cargado y adapta ritmo narrativo, mantiene subtítulo y espera voz antes de continuar; las tres respuestas finales deben terminar antes de caminar. El sistema no exige igualar duración nominal con la voz nueva. Si la voz está silenciada/no disponible, continúa con tiempos de lectura.
- Diagnóstico: contactFoley = reproducción activa; contactFoleyPlayed = histórico. Se registran fase respiratoria, emisores de alas, progreso de voz, impactos y destinos.

## Doblaje definitivo
No se han generado voces neurales nuevas. Utilizar el guion GUION_VOCES_V46_2.txt o TSV: 64 frases, identificador por línea. Cande y pensamientos comparten voz; Vaerath y sus alias comparten voz. Generar cada frase por separado, sin leer ID ni etiqueta. Guardar MP3/WAV/OGG con nombre v000, v001, etc. Importar desde raíz: `py tools\importar-voces-v462.py "C:\ruta\voces" --fuente ElevenLabs`. Acepta lotes parciales y conserva los audios originales. No requiere FFmpeg. Conservar atribuciones/licencias del proveedor.

## Prueba en Windows
Desde raíz: `py -m http.server 8000`.
- Trilla completa: http://localhost:8000/test-trilla-v44.html?debug445=1
- Encuentro directo: http://localhost:8000/test-trilla-v44.html?encounter=1&debug445=1
- Diagnóstico: `__basgiath462.snapshot()`.

## Limitaciones
Pruebas geométricas con modelos reales, simulaciones y controlador con audio simulado. No hubo validación visual WebGL integrada ni escucha humana de esta versión. Las mejoras de ambiente, parpadeo, movimiento, mezcla, navegación con obstáculos completos y calidad percibida deben revisarse en Brave y celular. No se da por confirmado el doblaje final ni la ausencia total de deslizamiento de patas.
