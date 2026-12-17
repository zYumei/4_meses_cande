# Basgiath — Trilla v50 LOCAL

Base: v49 LOCAL. Se conservan todos los archivos originales, incluso los recursos no utilizados actualmente. Cambios de código en ocho archivos existentes y módulos, recursos y pruebas adicionales.

## Entorno
- Superficie continua de terreno y cordilleras (332.820 vértices, 663.320 triángulos), sin las mallas superpuestas activas de v49. Relieve distante irregular; material de roca oscura coherente, normales y rugosidad empaquetadas a partir de los mapas disponibles. Se retiran las antiguas rocas escaneadas superpuestas de la escena, no del proyecto.
- Cielo panorámico existente `sky-v41.jpg` reproyectado; bruma menos dominante. Corregido el identificador GLSL reservado `flat` que impedía compilar el shader. Iluminación y reflejos ajustados.
- Vegetación distribuida en grupos, con escala y exclusiones revisadas. Se mantienen las hitboxes de dragones. Materiales del terreno y orillas húmedas revisados.
- Agua de tonalidad menos turquesa; formación rocosa escaneada existente en los flancos de la cascada. Se conserva el recorrido hidráulico anterior, no se reconstruye toda la geometría del cauce.
- Huellas con depresión y borde físico, derivadas de la máscara original de la pata; la función de altura y la navegación comparten esa modificación. Interacción única conservada.

## Narrativa, personajes y cámara
- Pantalla de carga con fondo existente y porcentaje de recursos; se conserva la barrera narrativa de v49.
- Ajuste de las posturas de reposo de los humanos, orientación de cabeza y límites de cámara. Talking_Instructor_v49.fbx conservado; nuevos puntos de inicio del clip. No se certifica todavía una alineación gestual por palabra.
- Movimientos ambientales de dragones con mayor variedad temporal. Encuadre bajo del dragón rojo calculado con las patas delanteras y el campo visual real.
- Coreografías de Vaerath con poses interpoladas por intervención, objetivos de mirada diferenciados y reflejos ambientales moderados. Se mantienen diseño, mandíbula y apoyo de patas.
- Ajuste individual de dedos, incluido el pulgar, durante contacto; subtítulos de contacto más amplios. Se conservan los tiempos de los 102 segmentos existentes (sin alineación fonética nueva).

## Montura y vuelo
- Se incluyen intactos los dos GLB suministrados: `Move_-_climb_up_1_m.glb` y `Move_-_climb_up_2_m.glb` (0,63 s y 1,30 s). Sus esqueletos difieren del de Cande; se extraen perfiles de flexión de codo, dedos y movimiento de muñeca, aplicados a la cinemática inversa, no se reproducen como clips directos.
- Ruta optimizada por separación y posibilidad de alcance; planificación de apoyos persistentes alternados. Comprobaciones de segmentos del brazo y apoyo real, alternativa segura cuando el agarre planificado no es alcanzable. No hay fundido ni salto deliberado a la montura.
- Mayor campo visual y pequeña elevación adicional en vuelo; se conserva la trayectoria, asiento y certificado. No se añade desplazamiento dorsal hacia atrás.

## Protecciones y límites
- Los 64 MP3, los módulos de mezcla y la animación del instructor son idénticos a la v49. No se modifica la lógica de hitboxes ni la narrativa aprobada.
- Las pruebas de geometría, estado y shader no equivalen a un render completo en Brave. Pendientes: verificar naturalidad visual de posturas, manos, agarres y cámara, ausencia de penetración de la malla completa de manos/brazos, aspecto del entorno y cascada, sincronización fonética de subtítulos y rendimiento móvil. Hay apoyos persistentes no válidos en parte de la escalada: se utiliza una alternativa, no se considera una escalada perfecta. Véase PRUEBAS_V50.txt.
