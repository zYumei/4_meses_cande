# Basgiath · v47 LOCAL

Base: archivo completo Basgiath_Trilla_v46.2_local.zip aportado por el usuario. Alcance: integración del doblaje aprobado de la Trilla; sin rediseño visual ni modificación de la geometría, animaciones, rutas, cámaras, montaje, iluminación, efectos existentes o historia.

- 64 MP3 definitivos, mono 48 kHz, incorporados sin recodificar desde el paquete aprobado. Los hashes SHA-256 de los 64 coinciden con la auditoría de transcripción suministrada. Se conservan los 64 OGG provisionales y su manifiesto como respaldo histórico (no son las voces activas).
- Reparto: Cande y pensamientos, Leda (26); Vaerath y alias, Algenib con tratamiento original (9); narración, Charon (23); superior, Orus (4); cadete, Puck (1); otro cadete, Zubenelgenubi (1).
- v006: «Si es que conseguimos salir de acá.» en el controlador de texto, clave del manifiesto activo y guion v47. Se mantienen los otros 63 textos, nombres ficticios y puntuación aprobados. La auditoría automática y la revisión manual del usuario no exigieron regenerar voces.
- Manifiesto con duración PCM medida, voz, origen y SHA-256. El motor sigue usando duración real del AudioBuffer y adapta el reloj narrativo sin acelerar el audio; 31 clips superan la ventana nominal y se gestionan por el mecanismo ya presente en v46.2. El subtítulo permanece hasta finalizar el audio y las respuestas finales preceden a caminar/montar.
- Se mantiene mezcla, posiciones de voces y efectos. Panel informa 64/64 voces definitivas si todas se cargan. Se añade al botón de examinar huellas la misma protección durante una voz que ya existía para la tecla E y las opciones de diálogo.
- Identificador de versión visible y URLs de caché actualizados; diagnóstico nuevo __basgiath47.snapshot() y alias anteriores conservados. No requiere API, Whisper ni instalar dependencias para jugar.

## Pruebas
Ver PRUEBAS_V47.txt. Ejecutar desde raíz `py -m http.server 8000` y abrir http://localhost:8000/test-trilla-v44.html?debug445=1; encuentro directo: http://localhost:8000/test-trilla-v44.html?encounter=1&debug445=1. Experiencia completa: http://localhost:8000/index.html.

Limitación: simulaciones y decodificación de archivos verificadas; Chromium del entorno bloqueó la navegación local (ERR_BLOCKED_BY_ADMINISTRATOR). No se efectuó prueba audiovisual integrada en navegador, ni prueba de rendimiento en celular. Se recomienda comprobar en Brave, especialmente apertura con ambos cadetes, nombre de Vaerath y transición después de las tres respuestas finales. Las pruebas históricas que exigían duración <= ventana nominal no aplican a este doblaje y se incluye una prueba v47 adaptada.
