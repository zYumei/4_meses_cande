# Basgiath — v15 · Parapeto abierto y tormenta cinematográfica

Proyecto web interactivo para GitHub Pages. Los archivos están directamente en la raíz del ZIP.

## Cambios de esta versión

- Se conserva la llegada a Basgiath y la introducción narrativa del Parapeto.
- Se corrigió la navegación que podía volver a abrir la panorámica mientras el jugador ya estaba en el cruce. La ruta de entrada al Parapeto ahora está protegida por escena activa y por un bloqueo de una sola entrada; la repetición completa solo se habilita al reiniciar explícitamente la experiencia.
- Se corrigió el renderizado del horizonte 360°: antes el draw call enviaba 6 vértices de los 960 disponibles, por lo que casi toda la panorámica nunca se dibujaba.
- Se eliminó la geometría 3D que formaba muros, fortines y torres pegados a ambos lados de la pasarela.
- El puente vuelve a estar visualmente suspendido entre dos extremos montañosos, sin paredes ni barandas laterales.
- Se incorporó una nueva panorámica de alta calidad con Basgiath como destino frontal, montañas abruptas, asentamientos lejanos, cascadas, llanuras y niebla.
- Se añadieron macizos rocosos únicamente en los extremos del cruce, una estructura 3D de llegada y una llanura herbosa muy por debajo del puente.
- Se reforzó la niebla de valle para ocultar progresivamente la profundidad del terreno inferior.
- Se reemplazó la lluvia de líneas simples por gotas 3D en múltiples profundidades, con estelas suaves, transparencia, deriva por viento y oclusión respecto del puente.
- Se intensificaron los reflejos especulares y el brillo húmedo de las losas.
- Se conserva el ancho útil de aproximadamente 1,1 m, el avance mantenido, el equilibrio por inclinación, el control alternativo, el viento, las caídas y los checkpoints.
- Se actualizaron las referencias de caché de los archivos críticos para evitar que GitHub Pages siga sirviendo scripts anteriores.

## Publicación

Subir el contenido completo del ZIP a la raíz del repositorio publicado con GitHub Pages, reemplazando la versión anterior. No subir una carpeta contenedora adicional.

La lectura del giroscopio requiere HTTPS y permiso del navegador. En computadora se mantienen W/espacio para avanzar y A/D para equilibrarse.

## Verificación

Se revisó la causa de la reentrada a la panorámica y se añadieron guardas en la navegación y en el respaldo táctil. Todos los archivos JavaScript pasan `node --check`; se verificaron referencias, estructura, recursos y la integridad del ZIP.

La prueba visual WebGL en Chromium no pudo completarse en el entorno de creación: la inicialización de ANGLE/SwiftShader y la navegación local fueron bloqueadas por el entorno. Por eso esta entrega no afirma una validación visual real en navegador ni en teléfono. La geometría, la composición panorámica y los shaders están implementados, pero deben probarse en el navegador y dispositivo de publicación.
