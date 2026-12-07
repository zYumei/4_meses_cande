# Cambios — Parapeto v20

- Corrección de carrera en `Image.onload`: cada imagen carga explícitamente en su unidad de textura dedicada.
- Unidades fijas: panorámica `TEXTURE0`, piedra `TEXTURE1`, terreno `TEXTURE2`.
- Nuevo fondo panorámico fullscreen con cálculo de azimut/elevación por rayo de cámara y extensiones atmosféricas para cielo y abismo.
- UV normalizadas y atributo de material explícito en el buffer del terreno.
- Malla de valle 240 × 135 con normales suavizadas y altura determinista (sin facetas por jitter aleatorio).
- Niebla continua por fragmento, sin planos geométricos, y reflejos sutiles basados en el río real del mapa aéreo.
- Recurso nuevo `assets/parapet-valley-v20.webp` y versiones de caché actualizadas.
