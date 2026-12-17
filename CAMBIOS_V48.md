# Basgiath — Trilla v48 LOCAL

Base exacta: Basgiath_Trilla_v47_LOCAL.zip. Versión completa, no parche.

## Cambios activos

- **Sonido:** buses independientes, respiración 45% en reposo y 11,7% de su canal durante voces; ganancia de proximidad acotada; filtro paso alto a 65 Hz y compresor de picos; ducking inmediato en voz y recuperación suave. Sin solapar aceptación y exhalación; latidos y respiración humana controlados. Conserva controles de música, ambiente, efectos, respiración, latidos y voces.
- **Voces y subtítulos:** los 64 MP3 y manifiesto original conservados byte por byte. 102 segmentos, 25 líneas divididas en frases según pausas acústicas estimadas; el texto aprobado no se cambia. Reloj de AudioContext para presentación; mayor tamaño y zona de contacto/vertical. Las opciones esperan a la voz. Sin nueva síntesis ni red.
- **Instructor y cadetes:** posiciones diferenciadas, instructor a ~6,2 m, dos modelos masculinos identificados por personaje, mezcla Talking/Idle/Walking, mirada y giro, retardo de salida del par de cadetes hasta terminar el intercambio. La reflexión de soledad depende de posiciones reales. A* y margen de separación conservados y ampliados.
- **Valle:** material de seis capas con texturas ya disponibles (hojas, tierra, pasto seco, barro, grava de río, roca con musgo); mapas normales y rugosidad empaquetados a 1024; sin modificar geometría transitable. Vegetación agrupada por sectores, orillas con detalle, rocas escaneadas y dos capas de relieve lejano. Perfil móvil reduce detalle visible, sombras y frecuencia de reflejos. Se conservan modelos originales y agua continua.
- **Exploración:** oscilación y sonidos ligados a distancia recorrida, opción del sistema de movimiento reducido, mayor margen de colisión. Dragones secundarios con poses variadas y animación cerca del jugador; actualización de cuadrícula de contacto. Dragón rojo: mirada baja dirigida a región de patas, no a los pies de Cande; reacciones de cabeza/ojos/alas.
- **Huellas:** v063 se reproduce una sola vez por partida; se mantiene la observación visual posterior. Relieve visual derivado de la silueta real, tierra más visible, vegetación baja retirada de las marcas.
- **Vaerath:** composición, mirada y animaciones secundarias por intervención y posición de audio, con amplitudes suaves y protección de poses de contacto/montura. Niebla por zonas y cambios leves de iluminación del vínculo. Mano derecha y geometría intactas; temblor previo condicionado, flexión de dedos limitada por error de palma <=2 mm; encuadre ajustado para contacto.
- **Montura:** conserva ruta y posición dorsal validadas; elevación inicial de cámara de hasta 0,32 m y mirada hacia la pata durante la transición. Se mantiene fundido como alternativa segura. NO se ha construido una escalada continua con manos agarradas a la geometría: no está validada.
- **Vuelo:** arco lateral suave de hasta 9 m elegido según altura del relieve; conserva velocidad/elevación base y asiento anclado; vista de paisaje, giro limitado de mirada, menor niebla a altura, reaparición de dragones distantes, sonidos de alas y viento sujetos a mezcla. Certificado con entrada gradual y animación de fondo.

## Límites y pruebas pendientes

Esta versión implementa el plan en código y recursos; no equivale a aprobación audiovisual. Se realizó prueba de escena completa con modelos/rig reales y GPU/DOM/audio simulados, además de compilación de los dos shaders del terreno con Mesa OpenGL ES 3.2. Chromium no permitió abrir localhost (ERR_BLOCKED_BY_ADMINISTRATOR). Falta observar el resultado en Brave/PC y móvil, calibrar mezcla y tiempos de subtítulos según escucha, revisar aspecto/fluidez de gestos, detalle y rendimiento. No se garantiza sincronía palabra a palabra. No se añadieron manos de escalada sin validar ni profundidad de campo costosa. No se tocaron 64 MP3, escenas anteriores ni animación base de Vaerath. Los 81 caminos narrativos pasaron en simulación lógica, no como 81 sesiones audiovisuales.

## Inicio

Desde esta carpeta: `py -m http.server 8000` (o `python -m http.server 8000`).

- Trilla completa: http://localhost:8000/test-trilla-v44.html?debug445=1
- Encuentro directo: http://localhost:8000/test-trilla-v44.html?encounter=1&debug445=1
- Juego: http://localhost:8000/index.html

Los archivos originales están en la raíz del ZIP. No hacen falta Gemini ni Whisper para jugar. Se conservan tests y código histórico; algunos tests antiguos de importaciones fijan la etiqueta de una versión previa. Usar los tests v48 para enlaces/etiqueta actuales.
