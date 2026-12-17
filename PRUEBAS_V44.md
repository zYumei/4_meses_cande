# Verificaciones v44

- Node: sintaxis de los módulos, controlador y audio.
- test-trilla-v44.mjs: 81 combinaciones de 4 decisiones, siete fases, pausa al esperar elección, rechazo de elecciones repetidas, huellas, pensamiento contextual sin repetición, movimiento lateral libre, callback de colisión, una activación del vínculo, prohibición de voz de Vaerath antes de vínculo. Duración simulada: ~312 s con una trayectoria directa y pausas breves; la exploración real puede durar más.
- test-trilla-controller-v44.mjs: controlador real en DOM y renderizador simulados, teclado, subtítulos, opciones, paso único al expediente y limpieza del renderer.
- Pruebas de Presentación existentes: 70 s, 13 subtítulos, avance automático, transición a escena 7; poses fijas; 60 adultos con distribución de colores y Andarna única dorada.
- Inspección binaria del FBX Sakura: mandíbula Idle X ~−39°, Fly_Forward X −23,36°, se usa la pose del clip Fly_Forward. Esto no equivale a verificar el encaje visual de dientes/hocico.
- Los archivos de audio se decodificaron con ffmpeg; los recortes, tasas y origen están en audio-cuts.json. Selección heurística, no una prueba auditiva de calidad final.
- Comparación SHA-256 contra v43 y comprobación CRC del ZIP: ver INTEGRIDAD_V44.json.

## Pendientes
No se pudo probar Three.js/WebGL en este entorno: Three.js no está instalado localmente y el acceso a su CDN falló. No se afirma haber comprobado el reflejo del lago, los shaders, las animaciones, la boca, el encuadre, la navegación física completa o FPS en un navegador real. Las colisiones son aproximadas, no por malla. Prueba en PC y celular necesaria, en especial el rendimiento del bosque denso y la transición entre fases. Los recursos se mantienen para uso local hasta verificar licencias y protección de activos. No se integran los archivos de cascadas alternativos ni TreeLog008, ya que se optó por agua procedural y troncos Poly Haven.
