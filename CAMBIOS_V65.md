# Basgiath v65 — El dominio de la gravedad

Base: Basgiath_v64_6_COMPLETA.zip. Escena nueva: ID 18 (acceso directo para pruebas: `?escena=18`).

## Implementación
- 36 imágenes aprobadas, 18 composiciones en PC y móvil, convertidas a WebP sin pérdida (comparación de píxeles RGB verificada).
- 141 intervenciones del guion original, conservando el orden narrativo y las fechas.
- Evaluación de cinco piedras seleccionables directamente, levitación y devolución; precisión en tres rondas; control de intensidad en cuatro pasos; impacto con ventana de sincronización.
- Combate con los ocho estados 6A–6H, tres acciones y reintentos sin reiniciar la escena.
- Dominio del campo, Colapso con partículas y rocas individuales convergentes, tres acciones de interrupción y caída visual antes de 8B.
- Capas separadas para 60 rocas, fondos reconstruidos localmente en las zonas de las máscaras. Sin efectos luminosos mágicos. Se mantienen las composiciones completas como fondos de referencia.
- Audio original del proyecto para viento, bosque, respiración, pisadas, piedra e impacto; música del motor, control de volumen global, vibración opcional y pausa de ambiente.
- Final cinematográfico a negro. Emite el evento `basgiath:escena5-completa` con el estado de las capacidades; la escena 6 nueva no está implementada en esta versión.

## Integración
Únicos archivos existentes modificados: `index.html` (dos scripts nuevos y una hoja CSS) y `js/gravedad-v64.js` (una llamada de transición al cerrar la escena 4). El resto de entradas originales conserva tamaño y CRC. No se modificaron la Trilla, el certificado ni sus recursos.

## Uso
Extraer todo en una sola carpeta y servir con el mismo procedimiento local usado para v64.6. Por ejemplo, desde la raíz: `python -m http.server 8000`, luego abrir `http://localhost:8000/?escena=18`. Para el recorrido normal, abrir `http://localhost:8000/`.
