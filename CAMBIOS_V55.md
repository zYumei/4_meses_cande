# Basgiath v55 — corrección de terreno y apoyo
Base: Basgiath_v54_COMPLETA.zip. Conservar la v54 original.

## Terreno
- El shader forestGround elimina la máscara rectangular del claro. El atributo grassCover48 pasa a representar cobertura de pasto natural en todo el valle, con reducción para senderos, orillas, huellas, roca y pendientes.
- Los dos atlas de color/normales/rugosidad (escritorio y móvil) se regeneran. La ranura izquierda contiene Leafy Grass mezclado con Sparse Grass; la derecha contiene Ground 037, sin pasto seco anterior. Se reemplazan los cuatro atlas existentes, sin duplicarlos. El nuevo shader mezcla ambos con mayor peso de Ground037 y compensa el tinte beige solo en zonas cubiertas.
- Se desactiva la instanciación de hierba triangular en forestScatter y valleyDetail48, y se elimina el cuarto grupo de clearingDetails462. No se añaden matas 3D nuevas. Se preservan los otros detalles y las secuencias aleatorias de los sistemas compartidos.
- No se añade desplazamiento geométrico ni se cambia la forma de la malla.

## Apoyo de Vaerath
- renderedGround consulta los mismos vértices y la misma diagonal de triángulo que forestGround, incluyendo la cuadrícula no uniforme.
- stance55 corrige las cuatro patas en reposo y al menos un apoyo delantero y trasero durante la caminata, usando los vértices deformados de las patas y la cinemática inversa existente. Se usa en aparición y comienzo de elección. Los fotogramas de balanceo conservan una pata levantada; no se intenta fijar todas durante cada paso.
- Se mantiene el sistema anterior en la coreografía de contacto, escalada y vuelo para evitar alterar poses aprobadas; comparte la consulta exacta al suelo.

## Validación realizada
- Sintaxis JavaScript e importación Node/Three.js, con texturas sustituidas por objetos de prueba.
- Comparación entre raycast a la malla y consulta de altura: error máximo 5.7e-14 m en 11 puntos.
- FBX real recuperado de las entradas locales válidas de la copia v54: 241 muestras de aparición, estado x=4,z=-105. Separación máxima de patas en reposo: v54 0.2012 m; v55 0.0228 m. Máximo de la menor separación de las delanteras: v54 0.6477 m; v55 0.00000052 m. Se conservan las patas de balanceo. No es validación visual ni garantiza ausencia de penetración de todos los vértices.
- Prueba de generación en archivo de prueba parcial con los cinco archivos base exactos y los PBR reales; no equivale a validar el proyecto completo.
- No se pudo reconstruir un ZIP completo en este entorno porque la copia disponible de la v54 está truncada (sin directorio central). El generador exige la copia íntegra del usuario y verifica los hashes de los archivos que modifica y la integridad del ZIP de salida.

## Pendiente
- Renderizado WebGL y evaluación visual del material, sombras de contacto y marcha.
- Prueba de regresión de toda la Trilla y medición de rendimiento en el equipo del usuario.

## Ampliación v55 — Aerial Rocks 02
- Se exige el cuarto ZIP PBR, `aerial_rocks_02_2k.zip`.
- Se preparan cuatro atlas de roca: color sRGB y normal GL + rugosidad lineales, en perfil escritorio (2048×1024) y móvil (1024×512). Conservan el material rocoso original en la ranura izquierda y Aerial Rocks 02 en la derecha. La AO nueva se incorpora moderadamente al color. No se usa desplazamiento.
- forestGround() añade una máscara por vértice para roca baja y bordes de cascada, con reducción por altura, distancia al valle, pendiente y humedad. El shader triplanar aplica la roca musgosa solo en la contribución rocosa del terreno, con ruido espacial suave. Las zonas sumergidas y pendientes pronunciadas no reciben musgo. Los atlas sustituyen los dos samplers de roca del material, sin sumar samplers.
- Se conservan las correcciones de pasto y de apoyo de la v55; no se modifica el FBX ni la geometría, las rutas, la cámara o el cierre.
- Caché del módulo y HTML actualizada a 5501. La prueba del generador utiliza una base parcial (fixture), no el ZIP íntegro del usuario; queda pendiente validar el resultado visual WebGL y FPS.
