# Auditoría técnica — Parapeto v21

## Síntomas reportados

1. En móvil, el cielo, el puente y el terreno aparecían sin texturas.
2. En escritorio, el terreno se veía pixelado y casi plano.
3. Al mirar hacia arriba, la extensión del panorama producía un aspecto estirado.

## Correcciones implementadas

- Carga a través de Canvas 2D, escalado de acuerdo con el límite real de textura del dispositivo, subida a unidades fijas y barrera de carga antes de iniciar la partida.
- Diagnóstico del resultado de cada subida y error explícito para recursos esenciales.
- Mipmaps para el mapa del valle POT, filtrado anisotrópico cuando existe y segunda textura de detalle para el suelo.
- Relieve procedural de más amplitud y resolución adaptable a móvil/escritorio.
- Textura fotográfica independiente para el cielo superior; el panorama base ya no se estira para llenar el cenit.
- Mapa del valle en la vista inferior, con mezcla progresiva de niebla.

## Alcance de la conclusión

La causa más plausible del fallo móvil era el rechazo de imágenes por el límite `MAX_TEXTURE_SIZE` del controlador, junto con la falta de normalización de la carga. v21 adapta las imágenes a ese límite y verifica errores del contexto. No se afirma que esto esté confirmado en el dispositivo del usuario: la ejecución de Chromium disponible no pudo inicializar ANGLE/EGL y la prueba en Android físico sigue pendiente.
