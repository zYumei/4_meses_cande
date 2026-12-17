# Basgiath · La Trilla v45.2 LOCAL

Base: proyecto completo v45.1. Se mantienen los recursos originales, incluidos el FBX de Vaerath, cierre de mandíbula y dientes aprobados, modelo real del brazo, escenarios previos, terreno, agua, texturas de cadetes y clips de vuelo. No hay parche ni carpeta contenedora adicional.

## Cambios implementados

1. **Aparición:** materiales de Vaerath opacos (sin alphaHash ni animación de opacity); aumento y reducción progresiva de niebla atmosférica. La niebla, no el cuerpo, oculta la criatura.
2. **Frente y mirada:** calibración horizontal del modelo por centros de hombros y caderas; eje facial horizontal; límite de inclinación aumentado; recálculo de orientación de cabeza a partir de la posición efectiva de los ojos en dos iteraciones. No se modificó el FBX.
3. **Cuello:** curva inicial repartida entre tres articulaciones, límites angulares más conservadores en FABRIK y búsqueda de contacto, penalización de cambio de rotación. La pose de espera calculada se mezcla desde el inicio de la aproximación, evitando que una solución procedural distinta alcance primero una posición extrema y vuelva de golpe a la pose almacenada. Se conserva el sistema de cinemática inversa y longitudes de huesos. No se rehicieron los pesos de skinning.
4. **Cámara:** lente estable durante el encuentro (82° escritorio y 104° retrato, establecidos antes de la elección), objetivo suavizado calculado con ambos ojos y hocico; sin ampliar FOV al extender la mano ni cambiar la posición de Cande. La reducción adaptativa de resolución ya no restablece el FOV incorrecto. Se mantiene la cámara humana a 1,69 m sobre el terreno.
5. **Contacto:** se ajustó el objetivo de mano y se preserva el brazo de girl.glb. La pose se selecciona con restricciones del cuello, distancia de patas a Cande y medición del punto de la superficie del hocico. Se distingue plan válido de contacto alcanzado (distancia real medida durante el gesto). Diagnóstico incluye normal de un triángulo del hocico. No se garantiza todavía ausencia de intersección de todos los dedos con la superficie.
6. **Pensamiento:** «Me tiembla la mano… Después de todo lo que pasé, estoy acá. ¿De verdad me está eligiendo a mí?». Aparece en la fase de contacto si se alcanzó el hocico; se reduce el ambiente y se dispara un latido una sola vez. Se conserva el resto de la narrativa.
7. **Ritmo:** cronología central de tiempos reales frente a marcadores narrativos: fase 3, 40→24 s; fase 5, 50→23 s; fase 6, 48→30 s; fase 7, 115→91,3 s. Encuentro principal 213→144,3 s nominales, sin tiempo de elección ni posibles esperas físicas. Bajada de cuello 7→4 s. Respuesta final completa antes de mirada y caminata. La apertura y salida del instructor conservan sus tiempos para no desincronizar su recorrido. Las duraciones presuponen avance normal de reloj (10 FPS o más).
8. **Patas y respiración:** mayor amortiguación del Idle; más iteraciones de apoyo individual al detenerse; corrección final de altura después de mezclar poses. Velocidad de Walk ajustada al reloj de coreografía, incluyendo retroceso animado. No se implementó un sistema completo de fijación de cada pisada en coordenadas mundiales; puede persistir deslizamiento o levantamiento de alguna pata.
9. **Personajes:** orientación real del paso al caminar, conservación de último rumbo al bloquearse; comprobación de posiciones iniciales y búsqueda de lugar libre cercano antes de aparecer. Se conserva detección barrida y navegación existente. Falta validar colisiones integradas en el valle completo.
10. **Montura:** búsqueda dorsal ampliada; prioridad al eje central y a una ubicación 4,1 unidades detrás de la base del cuello en vez de 2,8. Cámara un poco más alta (altura base 1,62) y mayor separación de las espinas. Se conservan los anclajes a triángulos de malla real y validación del punto de llegada antes de fundir a negro. El desplazamiento se mantiene únicamente dentro de la transición negra.
11. **Vuelo:** se mantienen Idle → Takeoff → Fly_Forward. La trayectoria se calcula en segundos reales, no en reloj de diálogos comprimido; aceleración suave y mismo destino nominal de 112,05 m de avance y 40,8975 m de elevación. La secuencia termina al cumplir altura, avance y margen de montura.
12. **Cielo:** coordenada vertical esférica continua sin repetir la fila .53; mezcla de horizonte con atmósfera; se ocultan los planos de rayos solares del valle durante el vuelo. No se tocó el HDR del agua ni los mapas de terreno.
13. **Three.js:** r170 local desde vendor.rar suministrado. Import maps apuntan a vendor/three-r170; licencia MIT incluida. Ya no es necesario descargar la biblioteca para jugar. Los builds alternativos no utilizados se excluyen; se mantienen fuentes, módulos y loaders.

## Pruebas

- `node test-trilla-v45-narrative.mjs`: 81 combinaciones de decisiones, 7 fases, 4 elecciones, nombre de Vaerath revelado tras vínculo.
- `node test-trilla-v452-regressions.mjs`: ruta, heading, bloqueo de montaje, geometría de superficie, vuelo en tiempo real y pensamiento condicionado.
- `node test-trilla-controller-v452.mjs`: flujo de interfaz con renderer simulado.
- `node test-trilla-v45-motion.mjs`: orden de las tres respuestas, recorrido, fundido, monta y vuelo.
- `node --experimental-vm-modules test-trilla-v452-imports.mjs`: enlaces ESM con stubs de terceros, no render.
- `node test-trilla-world-v444.mjs`: regresión del terreno, agua y colisiones.
- `node --import ./tools/three-node-loader.mjs test-trilla-v452-rig.mjs`: Node 22.15 o posterior, biblioteca r170 real, carga de FBX y GLB reales, animaciones, skinning, apoyo, distancia palma–hocico, proyecciones horizontal/vertical y anclaje dorsal. Texturas simuladas únicamente en esta prueba; no se crea un contexto WebGL. Permite cambiar punto de entrada, por ejemplo agregando `9 -101`.

## Cómo ejecutar

Desde PowerShell en la carpeta raíz extraída:

```powershell
py -m http.server 8000
```

Abrir en Brave `http://localhost:8000/test-trilla-v44.html` o, para ir al encuentro, `http://localhost:8000/test-trilla-v44.html?encounter=1&debug445=1`. La cabecera debe decir V45.2 LOCAL. Para la experiencia completa usar `http://localhost:8000/index.html`.

Diagnóstico en la consola: `__basgiath452.snapshot()`. Devuelve estado, cámara, FOV, posiciones, separación de patas respecto al terreno, error angular del eje facial, normal del hocico, plan y distancia efectiva de contacto, proyección del brazo, montura. `elapsed` conserva marcadores de coreografía para compatibilidad; `total` es tiempo de simulación. `contact.valid` es plan; `state.contactReached` es contacto en ese instante. El modo manual de pruebas sólo está en la página de test con `debug445=1&manual452=1`, no en la experiencia normal.

## Límites de verificación

Chromium del entorno rechazó cargar la URL local por política de administración (ERR_BLOCKED_BY_ADMINISTRATOR). Por eso no se pudo inspeccionar una captura WebGL integrada del valle ni comprobar el resultado estético definitivo. Las pruebas con el rig real sí ejecutan los mismos algoritmos con geometría y animaciones reales. Todavía requieren validación visual en Brave: deformaciones de piel en poses extremas, alineación exacta de pupilas, dedos y oclusión, naturalidad de pasos y despegue, cielo y niebla, colisiones de todos los NPC en el recorrido. No se afirma que todas esas cuestiones estén visualmente resueltas. La advertencia de FBXLoader sobre más de cuatro pesos por vértice sigue presente; no se editó el modelo para evitar dañar las poses ya aprobadas.
