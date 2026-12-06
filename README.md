# Basgiath — v12 · Parapeto cinematográfico

Proyecto completo para GitHub Pages. Los archivos se encuentran directamente en la raíz del ZIP.

## Cambios de esta versión

- Se conserva la entrada de Basgiath que ya fue aprobada y funciona correctamente en celular.
- Se reemplazó el horizonte procedural de baja calidad por una panorámica cinematográfica de alta resolución, reutilizando una imagen ya creada anteriormente.
- Se añadió una fachada fotográfica de Basgiath en el extremo del recorrido, usando un fondo del propio proyecto. El jugador se acerca a ella mediante una cámara 3D real; no es un vídeo ni una imagen fija que simule el juego.
- Se rehizo la pasarela con losas de piedra irregulares, caras laterales y bordes erosionados.
- El ancho útil de la pasarela se redujo a aproximadamente 1,1 m, sin barandas. La base también se estrechó y se ajustó el umbral de equilibrio para que el desafío responda al nuevo ancho.
- Se intensificó el detalle de textura y el reflejo húmedo de la piedra, y se ajustó la niebla para fundir el horizonte con la tormenta.
- Se conserva el control móvil de un solo botón **AVANZAR** y el equilibrio mediante inclinación del celular, con deslizamiento como alternativa; en computadora se mantienen WASD/espacio.
- El juego continúa siendo WebGL local, con geometría 3D, cámara móvil, lluvia, viento, equilibrio, caídas animadas y puntos de control. No utiliza una ilustración estática como sustituto de la jugabilidad.

## Uso

Subir todo el contenido del ZIP a la raíz del repositorio publicado con GitHub Pages, reemplazando la versión anterior. No hay que instalar bibliotecas ni extensiones. Para utilizar el sensor de inclinación, el sitio debe abrirse mediante HTTPS y el navegador debe conceder el permiso de orientación.

## Verificación

Se comprobaron la sintaxis de los archivos JavaScript, referencias locales, IDs HTML únicos, dimensiones y presencia de las nuevas texturas y la integridad del ZIP. También se preparó una prueba de lógica táctil/avance con WebGL simulado. Este entorno de ejecución no proporciona WebGL acelerado, por lo que no permite certificar aquí el aspecto final del renderizado 3D en un dispositivo físico; la comprobación visual definitiva debe hacerse en el celular donde se jugará.
