# Basgiath · Trilla v49 local

Base: proyecto completo v48. Se incorporan las decisiones de la auditoría de 38 puntos y el FBX Talking entregado por el usuario. Esta entrega es una versión de prueba técnica, no una aprobación audiovisual definitiva.

## Carga y narrativa (1–2)
- Pantalla temática, progreso de recursos detectados por los gestores de Three, espera a la carga/decodificación de voces y texturas, primer render y revelado antes del reloj narrativo. Los mensajes de progreso son conteos de recursos detectados, no porcentaje de bytes descargados.

## Instructor y cadetes (3–8)
- Nuevo Talking_Instructor_v49.fbx (10,25 s, original sin modificar), usado únicamente para el instructor; el clip anterior se conserva para los cadetes. Mezcla de conversación y reposo, fase de gesto al iniciar la intervención, aproximación del instructor, orientación progresiva de cámara, aceleración de rutas y conservación de la regla de soledad. La orientación de cabeza todavía requiere comprobar su naturalidad en pantalla.

## Entorno (9–16)
- Texturas PBR existentes: mayor variación de suelo y relieve normal, material oscuro común para relieve y rocas de escaneo, menor contraste de franjas, enterramiento de las bases de escaneos, siluetas distantes más irregulares. Cielo existente combinado con HDR ya disponible, menor niebla distante y ajuste de iluminación.
- Vegetación de densidad irregular; los detalles se filtran por huella conservadora del cuerpo de los dragones en reposo y el radio de movimiento de los que caminan. Respeta los sectores despejados y las zonas reservadas del encuentro. Las hitboxes y el sistema de movimiento del jugador no se sustituyeron.
- Piedras de orilla parcialmente sumergidas, gradiente de humedad, material de lecho y ajustes de iluminación. Se conserva la cascada continua y su sistema de espuma; no se ha construido una cascada distinta ni probado su aspecto desde todos los ángulos.
- Se conserva el movimiento de cámara y ciclo de pasos de v48; su calibración visual sigue pendiente. La vegetación adicional sigue siendo instanciada y tiene menor densidad móvil.

## Dragones y huellas (17–24)
- Variaciones de reposo y movimientos secundarios, sin modificar las hitboxes del jugador. En la opción de bajar la mirada ante el dragón rojo se orienta al suelo cerca de las patas, con transición gradual. El encuadre exacto y las reacciones son pendientes de ver en pantalla.
- Examinar huellas queda bloqueado después de la primera interacción; nueva partida lo restablece. Textura de la huella real enriquecida con borde de tierra, relieve normal y compresión visual. No se deforma el suelo físico.

## Vaerath, mano y vínculo (25–35)
- Niebla baja y ambiental diferenciadas, luz ajustada y reacciones de cuello, cabeza y alas de mayor amplitud según intervención. Mandíbula, esqueleto original y apoyo de patas conservados.
- Encuadre de contacto y desplazamiento de atención hacia ojos; subtítulo de contacto más ancho y legible. Se ajustan articulaciones de dedos mediante muestras de la superficie de la piel y se protege la posición de la palma. No está demostrada la adaptación perfecta de los cinco dedos: las pruebas certifican la palma y flexión, no toda la superficie de contacto.
- 64 MP3 y mezcla v48 intactos. 102 fragmentos de subtítulos originales conservados; se revisaron sus puntos de corte buscando pausas próximas y no apareció un cambio suficientemente fiable para aplicarlo. Alineación fonética palabra por palabra no disponible.

## Montura, vuelo y final (36–38)
- Se elimina el fundido de montura. Se calcula un recorrido tridimensional exterior usando los triángulos reales del dragón en pose estable. Se valida separación de cámara, suelo y asiento, y se bloquea el avance de la narración hasta llegar al asiento. Las manos se muestran al encontrar puntos de apoyo alcanzables; no se ha probado ausencia de intersección de cada vértice del brazo/mano ni una escalada biomecánicamente completa.
- En la ruta de prueba, la cámara recorrió 11,994 m y la distancia mínima a triángulos fue 0,363 m. Máximo avance entre muestras de 0,1 s: 0,110 m. Alguna mano estaba activa en 89 de 134 muestras del ascenso. El sistema conserva el asiento dorsal y eleva la vista 8 cm, modifica la mirada y amplía FOV durante vuelo. El certificado conserva su contenido y presentación animada.

## Recursos
No se necesitan descargas adicionales. Se conservaron todos los archivos de v48, incluyendo animaciones y pruebas históricas. Nuevos recursos: Talking_Instructor_v49.fbx, dos mapas de huella derivados de los originales, módulo de ascenso y pruebas v49.

## Limitaciones
Chromium de este entorno rechazó localhost (ERR_BLOCKED_BY_ADMINISTRATOR). No se realizó prueba de renderizado y reproducción audiovisual real, ni medición de FPS móvil, ni comprobación visual de cada punto. Las pruebas con Three ejecutan geometría y esqueletos reales pero simulan la GPU y la salida sonora. Los shaders/mezcla final y el aspecto de las montañas, cielo, agua y vegetación deben probarse en Brave. La continuidad de cámara en una ruta no certifica todas las ramas ni ausencia de penetraciones de toda la malla humana.
