# Basgiath v43 — La Trilla (desarrollo local)

Base: ZIP v42 + parche v42.1 + parche acumulativo v42.4. Se conserva la Presentación y el archivo original `carta.js` sin modificaciones. El único archivo anterior modificado es `index.html`, para cargar los nuevos módulos y la interfaz.

## Siete secuencias
1. Instrucciones del superior y dispersión de los cadetes (30 s).
2. Exploración 3D con control de cámara, movimiento y carrera; dragones en vuelo, sonidos, vegetación y hojas.
3. Encuentro con un dragón rojo: tres decisiones, diferentes respuestas narrativas y ajustes de cámara/cabeza (40 s de tiempo narrativo, pausa para elegir).
4. Búsqueda: huellas, ramas partidas, marcas, niebla y respiración/rugidos ambientales. E o botón contextual para examinar huellas.
5. Vaerath aparece físicamente (40 s): movimiento en el espacio, clips de caminata, reposo, rugido y articulaciones de cuello/alas.
6. Elección no verbal (42 s, pausa para decisión).
7. Vínculo (48 s): la comunicación mental está bloqueada hasta que la variable bonded se activa; después, subtítulos de diálogo. Botón final hacia el expediente existente.

Duración simulada sin correr y con decisiones breves: ~5 min 18 s. La duración real depende de la exploración y las pausas. No hay voz mental antes del vínculo. No se generan imágenes con IA para esta versión. No se cambia la carta ni el expediente ni el vuelo final existentes. Las escenas 7 y 8 se sustituyen en la ruta principal por la nueva secuencia continua: el antiguo minijuego del signet no se ejecuta en esta ruta; su código original queda preservado para una etapa posterior si se decide recuperarlo.

## Recursos
Sakura FBX animado original: 17 stacks, 72 huesos LimbNode en el archivo (comprobar importación en navegador), cuatro materiales y 38 shapes; texturas PBR recoloreadas a verde oscuro, ojos cálidos, sin mapas de emisión rosa; mapas reducidos a 2K. Escala objetivo de cabeza ~9,7 m, en función de la pose. Maza geométrica articulada al extremo de la cola; placas dorsales adicionales solamente donde una prueba de intersección encuentra la piel. No se ha rediseñado manualmente la malla anatómica original.
Seis variantes de Trees60, tres texturas de follaje otoñal con alfa conservado, aspen y materiales de hojas caídas. Se omiten island tree, jacaranda y tree_pack de esta versión para reducir memoria/tiempo de carga. Se reutilizan rocas, vegetación, personajes y dragon europeo de la Presentación. Luz direccional y sombras, niebla localizada, rayos de luz simulados (no volumetría físicamente renderizada), hojas en movimiento y sombra de dragones cuando están dentro del área iluminada.

## Controles
WASD, flechas, mouse (clic para captura de puntero o arrastrar), Shift, E, 1–3 para elecciones. Móvil: joystick, deslizar para mirar, botón de carrera y botones contextuales. No se implementó giroscopio opcional.
