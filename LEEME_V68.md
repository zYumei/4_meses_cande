# Basgiath v68 — Doblaje integral

## Instalación
- **Actualización:** duplicar la carpeta de la v67 aprobada y renombrar la copia `Basgiath_v68`. Extraer este ZIP directamente en la raíz de la copia, aceptar sobrescribir los archivos indicados. No borrar ningún recurso de la v67.
- **Completa:** extraer el ZIP completo directamente en una carpeta vacía; `index.html`, `js/` y `assets/` deben quedar en su raíz.
- Desde PowerShell, abrir la carpeta y ejecutar `py -m http.server 8000 --bind 0.0.0.0`. Abrir `http://localhost:8000/`. Si hay un servidor anterior, detenerlo con Ctrl+C. Para probar capítulos individuales usar `?escena=14` a `?escena=21`.
- Si el navegador bloquea el sonido automático, tocar la pantalla o usar los botones existentes para activar el sonido. El volumen general y el botón de silenciar controlan también las voces nuevas.

## Alcance
- 624 intervenciones del catálogo: 64 MP3 originales ya presentes en la base (no reemplazados) y 560 WAV nuevos.
- Los 156 WAV nuevos de Vaerath proceden exclusivamente de `Audios_Vaerath_corregidos.zip`. Los restantes 404 WAV se copiaron sin modificar desde `Audios Basgiath.rar`. No se incluyeron respaldos ni WAV antiguos de Vaerath. No se utilizó Gemini TTS.
- Módulo `js/voces-v68.js`: un único reproductor para las voces nuevas, cola para textos compuestos, detención al cambiar escena, reintento ante restricciones de reproducción automática, pausa al ocultar la pestaña, volumen y silencio globales. Si se avanza antes de que termine una locución, la nueva la sustituye, para no superponer diálogos. Las instrucciones muy rápidas de minijuegos pueden interrumpirse o suprimirse si la reacción cambia; no se alteró la mecánica. Las 13 locuciones de la Presentación caben en sus intervalos originales de 70 segundos.
- Se añadieron llamadas de reproducción en los puntos del guion existentes, incluidos los minijuegos, las dos caras de la carta y la escritura final. Las imágenes, CSS, modelos, música, efectos, datos de diálogos y archivos de la Trilla/certificado no se reemplazaron. Se modificaron únicamente puntos de integración de audio y las etiquetas de versión de scripts en index.html.

## Verificaciones y límites
- 560 WAV cotejados byte por byte contra su fuente correcta; 64 MP3 originales con SHA-256 coincidente con el catálogo.
- 464 intervenciones de las listas de diálogo cotejadas literalmente con las fuentes JS: ninguna diferencia.
- 2309 archivos originales sin cambios verificados mediante CRC (314 de recursos privados, certificado y scripts de Trilla).
- Sintaxis de todos los JS modificados validada con Node. Controlador comprobado con una simulación de reproducción: cola, sustitución, cancelación, bloqueo/reintento de autoplay, pausa y silencio, protección de la Trilla.
- No se pudo hacer una prueba integral de navegación en navegador real: Chromium bloqueó el acceso al servidor local en el entorno de trabajo. Hace falta una prueba en PC/móvil para verificar la escucha efectiva, balance con la música, reproducción en Safari/iOS y sincronía perceptiva. No se escucharon todas las locuciones completas ni se verificó su texto mediante transcripción.
- `VOCES_V68.csv` conserva el catálogo original del generador; sus rutas y hashes corresponden a la producción original, no a la ubicación final. `VOCES_V68_MANIFIESTO.json` contiene las rutas nuevas y las duraciones reales.
