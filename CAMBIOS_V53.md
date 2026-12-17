# Basgiath v53 — candidata de validación local

Base: Basgiath_v52_COMPLETA.zip. Se conservan todos sus archivos, incluido el FBX corregido de Vaerath, el diseño del dragón, la mandíbula, los recursos de agua/cielo/montañas, los diálogos y el certificado formal de Joaquina Candelaria Sanchez Marzuil (Ala Cuatro, sección Garra, primer pelotón, sello aún no manifestado). No se incorporan descargas externas ni se eliminan recursos.

## 1. Diagnóstico y rendimiento
- `trilla3d.mjs`: instrumentación de asiento dorsal, planificación de ruta, manos/ascenso, cámara, cadetes, detalle ambiental, reflejos, renderizado, intervalo entre fotogramas y costo no atribuido. `trilla-cinematics-v53.mjs` guarda estadísticas acumuladas por fase, 300 muestras recientes y hasta 120 muestras lentas. `__basgiath53.downloadPerformance53()` exporta JSON.
- La causa concreta del cuello de botella de la montura es que cualquier morph activo anulaba el descarte espacial de toda la malla; el algoritmo visitaba 160.866 vértices en la prueba de diagnóstico. Ahora se agrupan triángulos por región y huesos, se calculan límites conservadores de desplazamiento morph por componente, se reutilizan transformaciones de huesos y se mantiene el cálculo exacto de los 12 sondeos y de las comprobaciones de espinas/altura. No se desactiva la protección durante el vuelo.
- Prueba aislada de 65 poses (Node/Three.js, FBX real, sin GPU): antes de corregir el descarte por morph, 94,04 ms de media; después, 4,00 ms. La posición y holguras finales coinciden dentro de precisión numérica. No equivale a un aumento medido de FPS en navegador.
- Pasto masivo: clúster procedural de 36 triángulos en lugar de instancias del escaneo de 24.730 triángulos; se mantienen los originales en assets. Seccionamiento espacial de lotes grandes, reducción de elementos pequeños de alto costo y sombras según distancia, menor frecuencia de animación de secundarios lejanos y suspensión de sus reconstrucciones de colisión durante el vuelo. No se ha generado una cadena de LOD de mallas para todos los árboles/rocas/raíces: es una optimización parcial de geometría.

## 2. Introducción
- `trilla-state.mjs`: mantener movimiento y mirada manual aunque el reloj de voz esté bloqueado por un límite de frase.
- `trilla3d.mjs`: transferir una vez la orientación visible a yaw/pitch del jugador y abandonar la transición automática; objetivo persistente Instructor → Cadete → Otro cadete → frase de Cande mirando al segundo. Los silencios no restablecen al instructor.
- Se calcula la dirección facial usando el centro de los ojos del rig, en lugar de asumir un mismo eje Z para los dos esqueletos. Se apuntan los cadetes al instructor durante su discurso y el instructor a la altura real de los ojos de Cande; no se alteran audios/subtítulos. El seguimiento de mirada requiere confirmación visual de los modelos.

## 3. Cinemática
- `trilla-cinematics-v53.mjs`: filtro persistente de cuaterniones con velocidad y aceleración angular acotadas en todas las fases automáticas; libre exploración sin filtro. Se preservan los objetivos de diálogo durante los silencios y se mantiene el objetivo del encuentro entre fotogramas. No se añade suavizado independiente de posición durante la escalada para no desalinear la mano respecto de la superficie; falta verificar continuidad visual completa.

## 4. Movimiento de Vaerath
- `trilla-v45-motion.mjs`: fase 5 pasa de 25 a 31 s base; segmento de descenso/caminata de la fase 6 (27–34 narrativos) pasa de 3 a 4,2 s; el reloj de las voces conserva sus límites. La cadencia y desplazamiento comparten el reloj, con menor velocidad del paso. `trilla-polish.mjs`: intervalo de detección de pisada aumentado de 0,30 a 0,40 s. El apoyo real de las patas y el ritmo visual se deben revisar en video.

## 5. Contacto
- `createFirstPersonHand`: pose de caricia distinta al agarre; flexión relajada específica por dedo (no extensión rígida ni búsqueda agresiva de una garra cerrada), normal de palma, apoyo medido por muestras de piel reales. Corrección adicional de penetraciones en palma/yemas dentro del alcance del brazo.
- `trilla-encounter-v4458.mjs`: separación por la normal del hocico desde 48,6 s narrativos; descenso de brazo entre 50 y 51,7; retroceso del dragón a partir de 52. Protección se mantiene durante retirada. La posición debe validarse visualmente, no se garantiza ausencia absoluta de penetraciones en cada fotograma.

## 6. Escalada y montura
- Las manos usan bases anatómicas de lateralidad distinta derivadas de sus respectivos huesos; no se refleja la malla derecha. Se prepara ruta dorsal cerca del punto de llegada, se inicia el ascenso cuando se alcanza el punto seguro y se elimina la dependencia adicional de que el reloj de caminata alcance el final.
- `trilla-v50.mjs`: búsqueda de agarre alternativo sobre la superficie real, comprobación del alcance y la holgura del brazo; si falla, se oculta el brazo en lugar de inventar un agarre en el aire. Se registra el encuadre de agarres. Mantener una mano apoyada es prioritario, pero todavía hubo cuadros sin agarre válido en la simulación. No se declara solucionada la anatomía visual en todos los fotogramas.

## 7. Claro
- `forestGround()`: cobertura potencial de pasto del 34% al 94% dentro de la reserva, menor enmascaramiento por hojas/barro, matiz verde en albedo del área. Esto es un factor de cobertura, no una medición de la superficie final.
- `clearingDetails462()`: 2.800 grupos bajos adicionales/configurados de pasto verde (antes 460), sin exclusión central para hierba baja; se conservan piedras y hojas existentes. `valleyDetail48()`: grupos de hierba procedural y protección para vegetación alta. No se modifica colisión de Vaerath. No se necesita PBR adicional para esta prueba; se debe evaluar la calidad del verde en pantalla.

## 8. Validación
- Sintaxis JavaScript y pruebas de políticas (Node 22 / Three r170). Simulación con modelos, huesos, terreno, rutas y colisiones originales; renderer GPU sustituido por stub de prueba. Se recorrió introducción, encuadre rojo en escritorio y retrato, encuentro con la primera opción de cada elección, mano, escalada, montura y vuelo hasta `done`.
- Durante el contacto, distancia centro de palma–hocico ~0,023 m en muestra de la fase 6 (no prueba de toda la superficie). Escalada: 217 cuadros de simulación; 189 con al menos un brazo validado, 163 con al menos un brazo visible en el encuadre según métrica; 140 con ambos visibles. Desplazamiento máximo de cámara de 0,095 m por paso simulado de 0,1 s. Ruta de 12,697 m; cobertura de agarres planeados 86,6%; 171/213 muestras con agarre bloqueado validado. Quedan cuadros sin agarre; no se ha validado la naturalidad visual de dedos ni muñecas. Vuelo: 231 muestras de montura, 3,05 ms de CPU media (12,04 ms máximo), sin render GPU; holgura vertical final 1,05 m.
- El navegador Chromium de este entorno bloqueó la navegación al servidor de prueba (`ERR_BLOCKED_BY_ADMINISTRATOR`). No hubo validación visual real ni medición de FPS/GPU. Tampoco se reprodujeron todos los caminos de decisiones, el audio real, todas las escenas anteriores ni todos los dispositivos móviles. Certificado, audios, CSS, FBX y demás recursos quedan preservados por comparación de archivos. No se garantiza 30/60 FPS hasta probar en el equipo del usuario.

## Ejecutar
Extraer el ZIP directamente en una carpeta nueva. `py -m http.server 8000` y abrir `http://localhost:8000/test-trilla-v44.html?debug445=1`. El acceso directo al encuentro añade `&encounter=1`. Después del certificado: F12 → Console → `window.__basgiath53.downloadPerformance53()` para descargar rendimiento_v53.json. El informe también se conserva tras liberar el mundo 3D. Guardar logs y video como antes.
