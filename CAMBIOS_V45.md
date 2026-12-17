# Basgiath · Trilla v45 LOCAL

Base: ZIP completo v44.5.10. Se conservan todos los modelos, texturas, audio, escenas anteriores y mandíbula de Vaerath.

## Implementación
- Instructor: trayectoria Bézier parametrizada por distancia, orientación por tangente analítica, giro previo a la salida, retarget de huesos después de aplicar la posición y orientación. La ruta rodea la posición inicial de Cande; colisión del personaje durante exploración.
- Uniforme femenino: máscara espacial del atlas original Wolf3D_Avatar. Se conserva zona inferior izquierda de cara, pelo y boca y zona inferior derecha con ojos/piel; se oscurecen las regiones de uniforme. También en brazo de Cande.
- Encuentro: eje horizontal común a dragón, mano y cámara. Calibración del acercamiento antes de la elección final (segundo 26 de fase 6) con candidatos de posición y vértices reales de las patas; se resuelven poses de espera y contacto con la palma extendida. El cuerpo llega a la posición seleccionada durante la aproximación previa, y durante el contacto queda estable. Se guardan las poses de todo el rig y se interpolan los cuaterniones del cuello; se elimina la restricción contradictoria de 1,05 m. Se congela la base de animación durante la espera/contacto, y se transiciona al retroceso. La cámara usa un objetivo fijo independiente del hocico/mano durante la elección y el contacto. Se desactiva alphaHash tras aparecer por completo. No se cambiaron los dientes ni la mandíbula.
- Mano: malla original del brazo derecho de girl.glb, esqueleto real, orientación de palma/dorso y coordenadas de Cande. Objetivo calculado desde los vértices de la palma. El modo diagnóstico registra error de contacto calibrado, separación real y coordenadas proyectadas de la palma. Si el solver no alcanza 2 cm, emite aviso; no se da por probado el contacto físico.
- Las tres respuestas finales: primero se escucha la respuesta completa de Vaerath (hasta segundo 61 de fase 7). Luego mirada a la pata (61–63,5), caminata (63,5–68,5), fundido a negro (68,5–69,7), cambio de vista con negro completo (69,7), revelado (70,25–72), despegue a partir de 73 y diálogos a partir de 74. Fin a los 115 s.
- Caminata hacia la pata: huella de la malla deformada, separación de 0,55 m del mapa de ocupación y comprobación de recorrido a intervalos de 10 cm. Intenta desvío si no hay trayectoria directa; si no encuentra camino seguro, se detiene antes del obstáculo (se registra `clear:false`).
- Montura: intersecciones verticales con triángulos de la malla deformada del lomo; candidatos cerca de columna, detrás del cuello. Se rastrean las coordenadas baricéntricas del triángulo y vecinos en la animación; se comprueba de nuevo la superficie cada 0,2 s. Cámara a 1,02 m sobre la superficie calculada, orientada hacia la dirección de vuelo. No se usa el antiguo desplazamiento fijo desde hueso interno.
- Vuelo: Idle → Takeoff → Fly_Forward, elevación relativa al punto de despegue y movimiento continuo. Se actualizan sombras y visibilidad de bosque según cámara montada.
- Recursos: todos conservados byte por byte; archivos directamente en raíz del ZIP.

## Pruebas ejecutadas
- node --check en los módulos modificados.
- node test-trilla-controller-v45.mjs (controlador simulado).
- node --experimental-vm-modules test-trilla-v45-imports.mjs (enlace local, Three.js simulado).
- node test-trilla-v45-narrative.mjs (81 ramas, 7 fases y 4 decisiones).
- node test-trilla-v45-motion.mjs (tangente, separación de ruta respecto de posición inicial, las tres respuestas, orden de mirada/caminata/fundido/despegue, planificador con obstáculos sintéticos, regiones de atlas, continuidad temporal).
- python test-trilla-v45-assets.py (1.933 triángulos del brazo real, 76 vértices candidatos de palma, cinemática y proyección matemática horizontal/vertical).
- node test-trilla-v4458-geometry.mjs (continuidad del agua).

## Límites de validación
El CDN de Three.js 0.170.0 no resuelve en el entorno de trabajo. No se ejecutó el renderer WebGL completo. No se ha comprobado visualmente la oclusión real de la mano, el error final de contacto con el FBX, la trayectoria contra el FBX en ejecución, la montura en todas las poses de vuelo ni el rendimiento móvil. Las pruebas anteriores son lógicas, matemáticas y de recursos, no una validación visual definitiva.

Prueba rápida: test-trilla-v44.html?encounter=1&debug445=1. La consola muestra medidas de contacto y montura. Para revisar instructor, personajes y mirada al dragón rojo, usar test-trilla-v44.html sin parámetros. La cabecera debe indicar V45 LOCAL.
