# Basgiath · Trilla v51 LOCAL

Base: v50 completa. Se respetan las instrucciones de la auditoría final. No se cambia la posición inicial del instructor (0, -5.6), ni la dentadura, diseño o proporciones de Vaerath, ni la trayectoria espacial de la escalada, ni el catálogo de voces y subtítulos, ni las funciones de colisión de dragones.

## Animaciones y cámaras
- Controlador persistente de las coreografías de Vaerath con velocidad y aceleración acotadas, en vez de saltar entre poses de cada voz. Transiciones de mirada y recuperación del vínculo más graduales. Mandíbula original conservada.
- Mountain Dragon: extracción de dos ventanas de Take 001 (71–77 s y 68–70 s), 19 pistas cada una, con pose de soporte de patas y raíz preservada. Se reproducen mediante AnimationMixer en criaturas cercanas; la malla estática sigue como nivel de detalle distante. European Dragon: reposo animado (30 pistas) y giro, velocidad y mezcla de marcha acotados. No se necesita nuevo rig.
- Cadetes: se localizó la articulación cervical masculina omitida (CC_Base_NeckTwist01), se reconstruyó su cadena de retargeting y se estabilizó la orientación de cabeza y columna de los dos modelos. Instructor: se conserva su posición y Talking_Instructor_v49.fbx, con selección de inicio del gesto al comenzar a hablar y mezcla de torso/brazos. Cámara de la conversación y retorno al frente: conserva la dirección anterior en la transición de fase.
- Dragón rojo: la raíz se conserva fija y la reacción se distribuye sobre cabeza/cuello/alas, con mirada amortiguada; cámara baja 0.12 radianes menos que antes y sigue la posición de las patas.
- Palma: alineación gradual con la normal exterior del hocico y ajuste iterativo de la posición medida de la piel. Búsqueda de flexión individual de dedos ampliada. No se modifica la bajada del hocico. La recuperación de mirada se prolonga gradualmente después del contacto.
- Escalada: misma ruta espacial de v50, misma planificación de apoyos y asiento. Se favorece encuadrar los apoyos reales, orientación suave y alternativas de mano dentro del campo visual. Se mide la proyección de vértices de ambas manos, no solamente el flag visible. Se conservan ambos GLB originales de escalada.

## Entorno
- Relieve lateral suavizado, apertura axial hacia el horizonte por ambos extremos; cordillera no cerrada completamente. Geometría periférica más ligera y extendida, cuadrícula fina de la zona transitable y las huellas conservada. Vuelo orientado progresivamente hacia el horizonte.
- Cauce de cascada más estrecho e irregular, depresión física del lecho, materiales húmedos y reducción de espuma/reflejo blanco fuera de las caídas. El origen exacto de la franja blanca de la grabación no ha sido aislado visualmente: ésta es una corrección de una causa plausible, no una eliminación visual demostrada.
- Vegetación: escala vertical y altura de pasto corregidas, materiales de doble cara y alfa, agrupaciones junto a transición y bordes del claro, 10 árboles adicionales en la simulación de escritorio, evitando las reservas de dragones. Se mantienen zonas desnudas naturales. Texturas existentes reutilizadas.
- Huellas: relieve anterior preservado, opacidad y rugosidad ajustadas, hojas desplazadas instanciadas sobre los bordes elevados.
- Escamas: menor intensidad de reflejos, sin recolorear la textura original. Cielo visible de v50 conservado. Mantiene los controles, agua continua, sonidos, diálogos y certificado.

## Importante
El resultado visual no está aprobado: Chromium bloqueó el acceso local por política del entorno. Las pruebas Three.js usan esqueletos y vértices reales pero textura/render/audio simulados. El porcentaje de manos proyectadas no mide oclusión, ni garantiza que todos los dedos estén apoyados sin penetración. La escalada sigue utilizando alternativas donde no logra un agarre persistente. El rendimiento real del celular, la mejora perceptible de las posturas y animaciones, la desaparición visual de la franja y los reflejos y el cauce deben verificarse en Brave.
