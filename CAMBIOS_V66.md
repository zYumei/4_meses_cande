# Basgiath v66 — Correspondencia confidencial

Base: Basgiath_v65_5.rar entregada por el usuario. Escena lógica 6; identificador interno 19.
- Único archivo existente modificado: `index.html` (dos referencias nuevas a CSS y JS).
- Nuevo módulo aislado `js/correspondencia-v66.js`, hoja `correspondencia-v66.css` y carpeta `assets/regreso/v66/`.
- Se escucha `basgiath:escena5-completa` para avanzar de 18 a 19; no se modifica el dominio de la gravedad ni etapas anteriores.
- Guion aprobado: 52 entradas, 10 interacciones. Despedida «Buenas tardes, jinete» y nueva frase de Vaerath. Se comprobó que las intervenciones nuevas no se repiten literalmente en los JS anteriores.
- Giro en dos sentidos; inspección ampliada; ruptura y seis fragmentos; apertura de solapa; extracción del sobre personal; apertura y extracción/despliegue de papel. Sonidos mediante sistema Aud existente (papel, lacre y pasos), más ambiente de viento original. Botones, teclado y zonas de interacción.
- Fondo del escritorio basado en 3A; restauración localizada de la mesa con 10. Normalización de escalas y capas recortadas por orientación. Se retiraron píxeles alfa aislados de los recursos transparentes. Se usó el 9B proyectado en la posición final para que no reaparezca la inscripción de la cara exterior de la solapa abierta. El PNG 5 móvil faltaba en el RAR de recursos; se recuperó la imagen generada y aprobada en esta conversación.
- Lectura: identificador interno 20, vista provisional del texto ya existente en `carta.js`, sin modificarlo; composición tipográfica definitiva y desenlace de la escena 7 pendientes de la etapa siguiente.
- En relaciones de aspecto distintas de 16:9/9:16, escritorio ajustado al viewport para evitar bandas y recortes del documento. Puede haber un pequeño cambio de proporción.
- No se cambiaron los modelos, certificado, Trilla ni recursos anteriores.

## Pruebas
1. Node `--check` del módulo nuevo.
2. Se comprobaron archivos de recursos requeridos, JSON de posiciones y tamaños de archivos originales.
3. Chromium: pruebas aisladas con las imágenes reales embebidas en memoria (1752×864 y 390×844). Recorrido de 52 entradas y 10 interacciones, ampliación del documento, acceso a la lectura, vuelta al último estado, cambio de orientación y enlace desde evento de escena 5; resultado sin errores JS. Se corrigieron dos problemas encontrados: bandas laterales y vuelta al inicio en vez de a la carta desplegada.
4. Pruebas de velocidad normal con el código real de Flow extraído del motor y un entorno de escena aislado: se capturaron las animaciones en ambos formatos. La ejecución llegó a la transición final en al menos una de las instancias, pero el tiempo límite del entorno interrumpió la recopilación final. Se ajustó después el solapamiento visual del sobre durante el despliegue; sintaxis comprobada.
5. El navegador del entorno bloqueó el acceso HTTP local (`ERR_BLOCKED_BY_ADMINISTRATOR`); por ello no se afirma una prueba completa de la aplicación servida, ni de audio audible. La prueba del módulo utilizó carga de recursos en memoria y simulación de audio, no reproducción en el navegador del usuario. Verificar en el servidor local real antes de aprobar la versión.

## Instalación
- Actualización: copiar/descomprimir la v65.5 completa a una carpeta nueva Basgiath_v66; extraer el ZIP de actualización directamente dentro y aceptar sobrescribir index.html. No eliminar los archivos de base.
- ZIP completo: extraer en carpeta vacía, archivos directamente en raíz.
- PowerShell en la carpeta: `py -m http.server 8000 --bind 0.0.0.0`
- Escena 6: http://localhost:8000/?escena=19
- Escena 5 (sin modificaciones): http://localhost:8000/?escena=18
- Lectura provisional: http://localhost:8000/?escena=20
