# Basgiath v46.1 LOCAL — pulido audiovisual y navegación

Base: ZIP completo de v46. Se preservan todos los recursos de la versión anterior, mandíbula, sistema de reverencia/contacto, cronología y anclaje dorsal de Vaerath. No se reemplazan los modelos, texturas ni clips originales.

## Sonido e inmersión
- 26 archivos OGG nuevos, procedurales (no se presentan como grabaciones reales): 4 respiraciones, 5 impactos graves, 3 garras, 3 roces de escamas, 3 contactos de guante, 2 resonancias de aceptación, 2 respiraciones humanas, 2 vientos de vuelo y 2 latidos. Se mantienen 21 audios anteriores del valle.
- La respiración de Vaerath ahora se reproduce continuamente durante el encuentro, en una fuente posicional que sigue la superficie del hocico y aumenta de intensidad al acercarse. Se varían muestras y velocidad. Se atenúa durante voces y cesa al volar.
- Ambiente, efectos y voces tienen buses separados. Música y ambiente se atenúan durante el contacto; voces también reducen sonidos competidores. Viento de vuelo en función de velocidad real. Emisores 3D para respiración, pisadas, garras y voces de los NPC; Cande, pensamientos, narración y telepatía centrados.
- Botón ⚙ junto al volumen, con controles Música, Ambiente, Efectos y Voces; el volumen/mute global se conserva. Se limpia el audio y el panel al salir.

## Voz local provisional
- 64 frases completas OGG (Cande, pensamientos, Vaerath, instructor, cadetes, narración y las ramas de decisión de la Trilla). Las frases se disparan al cambiar el subtítulo, nunca al mostrar una opción no elegida. El pensamiento conserva la condición de contacto real. Cada frase se ajustó al intervalo narrativo original; no se cambian los tiempos de v46. La voz del dragón tiene registro grave y eco discreto; pensamientos tienen tratamiento más íntimo.
- IMPORTANTE: las voces son síntesis local eSpeak, en español latinoamericano, no voces neurales naturales ni clonaciones. El servicio Runway requiere plan habilitado y fal rechazó la generación por falta de créditos. La descarga de modelos alternativos tampoco fue accesible desde el entorno. Por eso son un doblaje de respaldo, no la interpretación definitiva propuesta. Se pueden desactivar con el control Voces.
- `assets/private/v461/voices/manifest.json` relaciona hablante y texto exactos con archivo/duración/ventana. Para reemplazar las voces posteriormente: generar un archivo por frase, conservar nombres y ajustar duración a `slot` o recalibrar cronología con pruebas. No hace falta modificar el rig. El script de generación de respaldo y el catálogo se incluyen en `tools/`.
- Alcance de doblaje: La Trilla (escenas 7/8), no todas las escenas anteriores del juego.

## Animaciones secundarias
- Leve oscilación aditiva de las raíces de las alas durante la respiración en posturas estables, sin intervenir en huesos cervicales, manos o pose de contacto. La respiración del torso original del clip Idle se mantiene; no se añade otra flexión/escala del torso por riesgo de regresión.
- El detector de pisadas observa la altura efectiva de las cuatro patas sobre el terreno. Umbrales de subida y descenso, histéresis y pausa mínima evitan repetir el impacto cuando una pata permanece apoyada. Se generan sonidos graves, roces de garras y partículas pequeñas de polvo/debris otoñal. Vibración de cámara leve solo durante la aparición, no en el contacto.
- El vuelo utiliza velocidad de altura de articulaciones de alas para disparar aleteos y aplicar oscilación vertical limitada a ±3,5 cm e inclinación vertical limitada a ±0,69°. No modifica la trayectoria, el asiento ni el FOV aprobado. No se agrega balanceo lateral (se prioriza estabilidad en móvil).

## Instructor y cadetes
- Reemplazo de metas que avanzaban con el reloj por seis destinos secos y un punto de salida del instructor. Salidas escalonadas después de la charla; instructor espera hasta 29 s para dar espacio. Separación explícita de cápsulas, margen de 16 cm, giro antes de avanzar, barrido de cada segmento y rutas A* persistentes con replanificación al bloquearse. El instructor no atraviesa a un NPC; si no puede avanzar, espera o busca ruta.
- La validación de terreno incluye toda la huella de la cápsula, lago, cauce, pendientes, límites, obstáculos y huellas de dragones. La altura de cada actor utiliza el terreno triangulado renderizado. Se evita caminar hacia objetivos acuáticos. Los dragones residentes toman en cuenta cápsulas NPC al desplazarse.
- Ante un destino inalcanzable se permite detenerse en terreno seguro; no se fuerza la entrada al agua ni se promete que todos los obstáculos dinámicos sean resolubles. Las pruebas usan el terreno real y obstáculos simulados; no validación visual de todas las colisiones del valle.

## Pruebas
Ver PRUEBAS_V46_1.txt. Contacto central del modelo original: 7.142 mm, idéntico a v46 en el ensayo, 3.8 s de contacto. Control narrativo completo, montaje, vuelo, detección de pies/alas, rutas secas, 7 actores y ventanas de audio verificados. La apariencia final, el mezclado percibido, el rendimiento en móvil y las rutas dentro de la escena WebGL completa deben comprobarse en el navegador del usuario. No se declara una aprobación visual que no se realizó.

## Ejecución
`py -m http.server 8000` desde la carpeta extraída. Abrir `http://localhost:8000/test-trilla-v44.html?debug445=1` para Trilla completa; añadir `&encounter=1` para el encuentro directo. `index.html` para proyecto completo. Three.js local, no depende de servicios de voz en ejecución. Consola: `__basgiath461.snapshot()` (alias compatible `__basgiath46`). El diagnóstico incluye `polish` con contadores de pisadas/aleteos, rutas, actores, estado seco y audio.
