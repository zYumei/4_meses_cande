# Auditoría de fallos visuales — Parapeto v20

## 1. Plano blanco y bandas de colores en el valle

**Causa identificada en el código v19:** `makeTexture()` creaba cada textura en el contexto WebGL, pero el callback asíncrono `Image.onload` llamaba a `gl.bindTexture()` sin volver a seleccionar la unidad de textura que correspondía a esa imagen. WebGL enlaza texturas en la unidad activa. Entre la creación y el evento `load`, el renderizador podía haber cambiado de `TEXTURE0` a `TEXTURE1`; entonces la panorámica podía reemplazar la textura del terreno, o el terreno la de otro material. El síntoma depende del orden de descarga y coincide con el plano blanco/claros y las bandas de color de las capturas.

**Corrección v20:** unidad reservada y explícita por recurso (panorama `TEXTURE0`, piedra `TEXTURE1`, valle `TEXTURE2`) tanto al crear como dentro del callback de carga. El callback restaura la unidad activa al finalizar. Los samplers se enlazan a esos mismos índices durante cada render.

## 2. Estiramiento al mirar hacia el cielo

**Causa:** el panorama se proyectaba sobre una envolvente cilíndrica triangulada y las extensiones superiores/inferiores se calculaban con UV interpoladas sobre esos triángulos. En ángulos altos y con cámara inclinada, la interpolación de la geometría podía concentrar o distorsionar la imagen.

**Corrección v20:** se reemplaza la envolvente por un cuadrilátero a pantalla completa. Cada fragmento calcula un rayo de cámara con los ejes `forward/right/up`, convierte ese rayo en azimut y elevación y consulta el panorama con coordenadas equirectangulares. El cielo cenital se genera en el mismo shader atmosférico, sin estirar la fila superior ni proyectar triángulos.

## 3. Niebla facetada durante la caída

**Causa:** la niebla inferior estaba asociada a la envolvente subdividida; el terreno, por su parte, tenía normales planas por celda y una pequeña variación aleatoria de altura, que acentuaba la lectura poligonal al girar la cámara.

**Corrección v20:** la niebla se calcula por fragmento y con ruido continuo; se elimina cualquier lámina de niebla geométrica. La llanura usa normales suavizadas calculadas a partir de la derivada de la función de altura, sin jitter por vértice, y una malla de 240 × 135 celdas.

## 4. Separación de materiales del valle

**Causa complementaria:** la versión anterior identificaba el pasto mediante umbrales RGB del color del vértice y derivaba las UV de coordenadas de mundo grandes. Eran dos supuestos frágiles para el renderizado móvil.

**Corrección v20:** las UV normalizadas y un atributo numérico de material se envían explícitamente en los buffers. El mapa aéreo ya contiene cauce, praderas, lomas, zonas rocosas y suelo expuesto; el shader añade únicamente reflejos sutiles en los píxeles que el mapa identifica como agua.

## Alcance

No se modifican la lógica de avance, equilibrio, sensor, viento, caída, respawn, checkpoints ni victoria. Tampoco se cambia la introducción narrativa ni el diseño aprobado del puente.
