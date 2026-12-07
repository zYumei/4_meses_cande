# Basgiath — v17 · Proyección atmosférica y valle integrado

Proyecto web interactivo para GitHub Pages. Los archivos están directamente en la raíz del ZIP.

## Qué corrige esta versión

La captura de la v16 mostraba dos defectos de proyección:

1. **Estiramiento en el cielo.** La panorámica ocupaba una franja vertical y las bandas superiores reutilizaban la misma fila de píxeles para cubrir todo el cenit. Al mirar hacia arriba, las nubes y las torres se alargaban hasta formar columnas. Ahora la banda fotográfica se proyecta en un rango vertical equivalente a su proporción original (aprox. 69,6°), y el cielo que queda fuera de ese rango se genera con un shader atmosférico animado.
2. **Llanura inferior lisa y con borde visible.** El valle era una malla opaca de color verde casi uniforme. Ahora usa una textura de pasto húmedo y suelo, relieve suave, niebla por altura y distancia y transparencia gradual para fundirse con el paisaje lejano.

## Cambios visuales y técnicos

- Se conserva el panorama de 360° `assets/parapet-environment-wrap.webp` (4038 × 779) y su orientación ya corregida en v16.
- Se reemplaza la proyección vertical por tres zonas coherentes: horizonte fotográfico central, extensión superior de nubes de tormenta y extensión inferior de niebla.
- El cielo superior ya no estira la última fila de la imagen. El shader genera nubes volumétricas estilizadas con ruido periódico, movimiento sutil y respuesta a los destellos.
- La zona inferior de la envolvente usa niebla azul grisácea, no una franja verdosa uniforme.
- Se incorpora `assets/parapet-meadow.webp`, textura tileable 1024 × 1024 de pasto húmedo, musgo, suelo y piedras.
- La llanura se amplía a una malla de 88 × 88 celdas, con ondulaciones amplias y límites fuera del campo visible.
- El terreno se desvanece progresivamente entre 350 y 1400 unidades de distancia, dejando que el panorama y la niebla se integren detrás de él.
- Se amplía el plano de recorte de cámara para incluir la extensión inferior del entorno sin cortar el paisaje.
- El puente mantiene su ancho, losas irregulares y textura mojada. No se modifican intencionalmente los controles, el viento, el equilibrio, las caídas ni los checkpoints.

## Alcance

El puente y la llanura son geometría 3D en tiempo real. Basgiath y las montañas lejanas siguen siendo una envolvente panorámica de 360°, con extensión atmosférica generada por shader. Esta versión corrige su proyección vertical y la transición hacia el terreno, pero no convierte la fortaleza lejana en un modelo 3D con parallax arquitectónico completo.

## Publicación

Subir el contenido completo del ZIP a la raíz del repositorio de GitHub Pages, reemplazando los archivos anteriores. No subir una carpeta contenedora adicional. El motor se referencia con caché `parapet3d.js?v=20261207v17`; hacer una recarga forzada después de publicar.

## Verificación

- Los archivos JavaScript se validan con `node --check`.
- Se comprueban las referencias locales de HTML, CSS, JS y recursos del proyecto.
- Se verifica que la textura del prado sea tileable en sus cuatro bordes.
- Se verifica la integridad del ZIP.
- Se intentó una captura con Chromium y WebGL bajo Xvfb/SwiftShader, pero el proceso gráfico no terminó correctamente en este entorno. Por tanto, **no se declara validación WebGL real ni prueba física en celular**. La proyección debe confirmarse en tu navegador y teléfono antes de publicar en producción.


## Versión 18 — Introducción móvil del Parapeto

La pantalla panorámica previa al cruce ahora usa una ilustración vertical dedicada en teléfonos, cubriendo el alto completo del viewport. El texto se superpone en un panel translúcido y el botón permanece separado en la zona inferior segura. En escritorio se mantiene la panorámica horizontal original. Ver `CAMBIOS_V18.md` y `PRUEBAS_V18.md`.


## v19 — Introducción móvil y valle inferior

La introducción del Parapeto en móviles fuerza ahora la composición a pantalla completa desde el `index.html` y usa una imagen con nombre versionado para evitar caché anterior. El valle 3D utiliza un mapa aéreo de gran tamaño con río sinuoso, praderas, suelo expuesto, roquedales y colinas. El muestreo usa UV normalizadas aptas para precisión móvil. Ver `CAMBIOS_V19.md` y `PRUEBAS_V19.md`.
