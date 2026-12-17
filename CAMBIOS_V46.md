# Basgiath · Trilla v46 LOCAL

Base: ZIP completo v45.2 adjuntado por el usuario. Los modelos, texturas, audio, Three.js local y escenas anteriores se conservan. La auditoría adjunta es la especificación de esta versión.

## Cambios implementados

| Problema | Implementación | Qué se conserva |
|---|---|---|
| Aparición demasiado rápida | Fase 5: 23 → 25 segundos efectivos, sin contar decisiones ni retrasos del dispositivo. Se prolonga la niebla ambiental y su retirada progresiva. | Materiales opacos, sin transparencia ni alphaHash en Vaerath. |
| Deformación al bajar la cabeza | Se retiran los solvers cervicales CCD/FABRIK superpuestos del encuentro. Nueva reverencia coordinada: tres articulaciones del torso, tres del cuello, orientación del cráneo y ajuste analítico de dos segmentos en cada pata delantera. Una sola pose objetivo precalculada y blend desde la animación; no se estiran huesos para alcanzar la mano. | Escala, rig, malla y mandíbula aprobada. |
| Mano sin contacto | Se calcula una pose segura contra el vértice real de la superficie superior del hocico y la palma real del personaje. Los candidatos se evalúan por separación, distancia de patas y profundidad delante de los ojos. Se refina la meta de la mano contra la normal de la superficie, con 5 mm nominales de margen exterior y corrección limitada a 9 cm. Vaerath se acerca otros 0,68 m tras extenderse el brazo; pasos alternados. | Malla real del brazo derecho, ropa y textura. Cámara humana. |
| Recomposición defectuosa | La reverencia se mezcla de salida mediante el mismo parámetro continuo; no se carga una segunda pose cervical independiente. El retroceso reproduce Walk en sentido inverso. | Secuencia narrativa, continuidad de posición de Cande. |
| Bajada demasiado lenta | Tramo de bajada: 4 → 3 segundos efectivos (25 % menos), con interpolación suave. | Sin corte instantáneo. |
| Diálogos lentos | Reloj narrativo por tramos: fase 6 pasa de 30 a 24,6 s; fase 7 de 91,3 a 87,2 s, sin tiempo de elección. Se conserva el tiempo para escuchar las respuestas y la presentación larga del nombre (15,5 s). | Respuestas, opciones y montaje posterior a la respuesta. |
| Cámara y brazo | Cámara de contacto conserva la dirección frontal calculada antes de elegir extender la mano, posición fija y lente estable. Se mide el error en cada fotograma. | Sin teletransporte ni giro brusco de Cande. |
| Montura adelantada | Objetivo de anclaje dorsal 4,1 → 5,4 m detrás de la base del cuello. Se elige triángulo real de la espalda; altura nominal de ojos 1,62 → 1,72 m sobre la piel, con comprobaciones de espinas y malla. | Caminata hacia pata, fundido, montaje y despegue original. |
| Final/cielo | Mezcla suave de los extremos de la textura panorámica para atenuar la costura vertical, con clamp en el eje vertical. | Certificado y texto final sin cambios. |
| Pensamiento emocional | «Me tiembla la mano… Después de todo lo que pasé, estoy acá. ¿De verdad me eligió a mí?» Solo aparece durante contacto validado en vivo; si no hay contacto, no se afirma que lo haya. | No se convierte en diálogo hablado. |

## Pruebas y límites

Se ejecutó Three.js r170 real en Node con FBX de Vaerath y GLB de Cande, simulando el recorrido temporal y calculando vértices deformados. Solamente la carga de imágenes/texturas está simulada en esa prueba. Se ejecutaron también pruebas de controlador, importaciones, trayectoria, colisión, temporización, transición al vuelo y anclaje. Los valores específicos de las pruebas están en PRUEBAS_V46.txt.

No se obtuvo una ejecución visual WebGL: Chromium bloqueó la navegación local con ERR_BLOCKED_BY_ADMINISTRATOR. Las pruebas geométricas no garantizan que no haya artefactos de skinning, que toda la palma haga contacto sin oclusiones, que todas las posiciones posibles de entrada funcionen ni que cada pisada sea perfecta. No se modificó el FBX original ni los pesos originales de skinning. Es necesario comprobar visualmente el resultado en Brave y móvil. Los tests históricos de versiones previas se conservan como historial, los tests v46 son los relevantes para esta entrega.

## Ejecución

Extraer el ZIP completo a una carpeta. `index.html`, `assets/`, `js/` y `vendor/` deben quedar directamente en su raíz. Dentro de ella, ejecutar `py -m http.server 8000` y abrir:

- Proyecto completo: http://localhost:8000/index.html
- Trilla: http://localhost:8000/test-trilla-v44.html
- Encuentro directo + diagnóstico: http://localhost:8000/test-trilla-v44.html?encounter=1&debug445=1

Three.js está incluido; no ejecutar ningún instalador adicional. En consola: `__basgiath46.snapshot()`.

Pruebas en Node 22.15+ desde la raíz:

```
node test-trilla-controller-v46.mjs
node test-trilla-v46-regressions.mjs
node --experimental-vm-modules test-trilla-v46-imports.mjs
node --import ./tools/three-node-loader.mjs test-trilla-v46-rig.mjs
node --import ./tools/three-node-loader.mjs test-trilla-v46-contact.mjs 0 -104
node --import ./tools/three-node-loader.mjs test-trilla-v46-contact.mjs 8 -103
```
