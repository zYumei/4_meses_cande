# Registro de cambios — v16

## Correcciones respecto de v15

### 1. Orientación de la panorámica
- Se añadió el parámetro `flipY` a `makeTexture()` para controlar cada recurso por separado.
- La panorámica `parapet-environment-wrap.webp` se carga con `flipY=false`, coherente con la asignación UV que utiliza `v=0` arriba y `v=1` abajo.
- La textura de piedra mantiene `flipY=true`.

### 2. Proyección y encuadre
- Se sustituyó el cilindro vertical lineal y desproporcionado por una envolvente de mayor cobertura.
- Se añadieron cuatro bandas verticales UV para la panorámica ultraancha: cielo, horizonte, fortaleza y valle quedan distribuidos respecto de la altura de la cámara.
- La panorámica continúa envolviendo 360° y responde a la rotación de cámara.

### 3. Retirada de geometría que tapaba el destino
- Se eliminó del armado del mundo la llamada a `buildMountainAtEnd()`.
- Se eliminó la llamada a `buildDestinationKeep()`.
- Se retiró la generación de picos piramidales cercanos y del castillo cúbico de baja complejidad. El destino visible vuelve a ser la fortaleza cinematográfica del panorama, sin siluetas triangulares superpuestas.

### 4. Llanura inferior
- Se amplió la malla de terreno a 54 × 52 celdas, con límites mucho más lejanos.
- Se agregaron ondulaciones suaves de escala amplia.
- Se incorporó variación procedural de pasto en el shader.
- Se ajustó la niebla de distancia y profundidad para reducir la apariencia de una lámina verde y mantener la llanura parcialmente visible a través de la bruma.

### 5. Caché
- Se actualizó la referencia del motor en `index.html` a `parapet3d.js?v=20261207v16`.
- Se actualizó la referencia de los recursos WebGL a `v=16`.

## Sin cambios intencionales

- Secuencias previas a Basgiath.
- Narración de introducción al Parapeto.
- Controles de avance y equilibrio.
- Sistema de viento, caída, checkpoints y victoria.
- Ancho y textura base del puente.
