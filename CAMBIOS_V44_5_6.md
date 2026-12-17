# v44.5.6 — compilación completa, experimental

Se recuperó el RAR original (471 entradas, sin errores de extracción), se incorporó v44.5.1 y los cambios de código v44.5.6. Se conservaron modelos, texturas, audio y demás escenas. No se modificó Vaerath.fbx. Se conserva el módulo de agua de v44.5.1, sin sustituir el audio por stubs.

Cambios de la escena: pose mandibular de Fly_Forward con rotación local adicional positiva de 24° (8° en labios); canales de mandíbula filtrados; cubiertas geométricas del hocico heredadas. Cuello: arco de tres articulaciones, límites ampliados, IK hacia la cara/palma, orientación de cabeza separada. Apoyo: cálculo de caja y huesos de patas. Mano: geometría procedural, coordenadas de cámara y alcance acotado. Retroceso: 1,10 unidades en 4,6 s, Walk reproducido al revés. No son resultados visualmente confirmados.

Pruebas: sintaxis JS, simulación de 81 ramas, controlador y terreno v44.4 correctos. La prueba histórica v445-geometry falla en una aserción textual de una llamada IK antigua (no comprueba el render). No se ejecutó WebGL ni se comprobó visualmente la mandíbula, contacto, apoyo o pasos. No es una versión final aprobada.

Ejecutar desde una carpeta nueva con `python -m http.server 8000`, abrir http://localhost:8000/test-trilla-v44.html para probar la escena o http://localhost:8000/ para el proyecto. Requiere acceso a las dependencias CDN de Three.js.
