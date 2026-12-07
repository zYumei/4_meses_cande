# Basgiath — Parapeto v20

Proyecto web estático listo para GitHub Pages. Mantiene la historia de Basgiath, la introducción y el recorrido jugable 3D en primera persona.

## Publicación

Extraer el contenido completo del ZIP directamente en la raíz de la rama publicada, conservando `assets/`, `js/`, `index.html` y `styles.css`. No publicar dentro de una carpeta contenedora adicional.

## Correcciones v20

- Se corrige la carga asíncrona de texturas con unidades WebGL fijas para impedir que panorámica, piedra y valle se reemplacen entre sí.
- Se reemplaza la envolvente panorámica de triángulos por un fondo fullscreen calculado con rayos de cámara por píxel; el cielo ya no estira filas ni genera deformaciones triangulares.
- La llanura transmite UV y material mediante atributos propios, con mapa de alta resolución, río, campos, colinas, roquedales y tierra expuesta.
- La malla del valle utiliza normales suavizadas y niebla por fragmento, sin planos de niebla poligonales.
- Se mantienen los controles, viento, equilibrio, caída, checkpoints y progreso del Parapeto.

Consulte `AUDITORIA_PARAPETO_V20.md`, `CAMBIOS_V20.md` y `PRUEBAS_V20.md`.

Requiere un navegador con WebGL habilitado.
