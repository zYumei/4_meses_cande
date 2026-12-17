# Basgiath v65.2 — Cambios

Base: v65.1 reconstruida desde las siete partes originales. Se conserva la escena 5 y el guion completo de 141 intervenciones.

- Se reconstruyeron por separado las cinco zonas de la mesa y las seis de precisión para PC y móvil. Se usa una placa limpia de terreno (aux-652-terreno-precision.webp) para las regiones descubiertas de precisión y compresión, más textura auténtica de la mesa. No se sustituye el paisaje original de las escenas ni las 36 imágenes aprobadas.
- Las rocas apoyadas de evaluación, precisión y compresión se dibujan directamente de la imagen de reposo. Solo se superpone un parche cuando la roca correspondiente se mueve.
- Compresión: en PC se usan los dos recortes extraídos de la imagen de reposo 2; en móvil se utilizan las piedras correspondientes a precisión, conservando su proporción. La roca del primer plano comienza en reposo; el peso normal devuelve su estado original. El hundimiento aumenta respecto de la v65.1, con textura de depresión, grietas y polvo graduados.
- Sombras: el origen se calcula desde el contacto con el suelo, con sombra proyectada hacia la izquierda y sombra de contacto independiente.
- Campo e impacto: reposos individuales, orientación calculada de la silueta y apoyo en el punto de contacto, interpolación al estado suspendido. Se retiran residuos de cielo de recortes identificados y se refinan regiones del bosque en el campo.
- Se mantiene la corrección de precisión: al finalizar la tercera ronda, piedra 2 arriba y piedra 5 abajo.
- Se mantienen gravedad independiente por objeto, reintentos y acciones del combate, el impacto y el Colapso.
- Ajuste de encuadre compartido y reubicación de paneles en móvil. No se cambian las etapas anteriores.

## Alcance
Las zonas ocultas por rocas de una imagen plana no tienen píxeles originales recuperables. Las placas auxiliares y texturas reconstruidas son aproximaciones visuales. El fondo de impacto y parte del cielo/montañas del campo y de la transición de liberación del Colapso conservan reconstrucciones de v65.1. No se afirma que todos los recortes resulten indistinguibles de una imagen originalmente vacía. Las animaciones y el audio requieren una comprobación integrada en el servidor real. No se avanza a escena 6.
