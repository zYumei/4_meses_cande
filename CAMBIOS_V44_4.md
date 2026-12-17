# Basgiath v44.4 LOCAL — Trilla

Instalar encima de v44.3 LOCAL, conservando todos sus recursos. Extraer a la raíz de
Basgiath y aceptar reemplazo. Abrir test-trilla-v44.html por HTTP y recargar con Ctrl+F5.
La cabecera debe indicar TRILLA V44.4 LOCAL.

## Cambios
- Agua: el perfil de la cascada ahora termina por debajo del nivel del lago y el
  shader desvanece su superficie al entrar en él. Normales, UV, reflejos y espuma
  pasan progresivamente al tratamiento común del lago. Espuma espacial animada
  y hasta 64 sprites de salpicadura en la intersección calculada; no en una
  posición arbitraria. Se mantienen los HDRI y texturas de v44.3.
- Huellas: PNG generado a partir de 1229 polígonos inferiores de la pata
  delantera izquierda del FBX real Sakura (pesos hand_l y fingers_l), usando la
  textura de tierra del proyecto. Se alterna el espejo para ambas patas. La
  geometría de la impresión sigue la triangulación del terreno. Es una huella
  visual, no deformación física del terreno.
- Interfaz: el botón Examinar huellas forma parte del pie de diálogo y se oculta
  durante la descripción, pudiendo reaparecer después.
- Aparición: zona natural reservada para la envergadura y recorrido; exclusión de
  árboles, dispersión de rocas, troncos y dragones terrestres. Entrada desde el
  norte con niebla y revelado progresivo, primera parada más alejada y segundo
  acercamiento breve. Cámara a altura humana. El disparador se activa en la
  mitad sur del claro para mantener la orientación del encuentro; sin camino
  artificial ni teletransporte del jugador.
- Cuello: se sustituyen los pequeños límites del CCD por un arco de tres
  segmentos con orientaciones mundiales progresivas. Se calibra la distancia
  de parada en carga usando el hocico (muestras de vértices skinned del hueso
  head), los ojos y el torso. El cuerpo queda anclado durante la elección
  salvo retirada de seguridad. La mano original se mantiene. La mirada se
  controla independientemente del cuello.

## Pruebas y límites
- ZIP base v44.3: CRC íntegro.
- Node --check: cuatro módulos y tres pruebas nuevos, sin errores.
- 81 combinaciones narrativas; controlador y transición al expediente: aprobados.
- Perfil de agua: terminación sumergida a todo el ancho e impacto dentro del lago.
- Control de botón de inspección, reaparición tras el texto, entrada al claro,
  reserva de espacio, población nominal y funciones de colisión: aprobados.
- Comprobación de geometría FBX: cadena de cuello en pose de referencia de
  aproximadamente 1.48, 1.38 y 1.58 m; el objetivo geométrico de inclinación
  baja el origen de cabeza desde 9.70 m hasta 2.44 m y extiende 1.88 m hacia
  delante. Es una aproximación de referencia, no medición del render animado.
- No fue posible ejecutar Three.js r170 real: CDN inaccesible por DNS en el
  entorno. Falta comprobar shader, niebla, deformación real de la malla,
  contacto de mano, colisiones en movimiento y rendimiento móvil.
- No se modifican textos narrativos aprobados, carta.js, Presentación ni
  etapas anteriores. Se mantienen los recursos/licencias pendientes de v44.3.
