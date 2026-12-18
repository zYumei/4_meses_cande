# Basgiath v68.1 — actualización técnica y doblaje selectivo

## Instalación segura
Este ZIP es una **actualización**, no un proyecto independiente. Se aplica sobre la carpeta v68 completa, que ya tiene los 2.890 archivos de la referencia main auditada. No reemplaza modelos, texturas, imágenes, música ni voces existentes. No borres la carpeta original.

1. En GitHub Desktop comprobá que no haya cambios propios sin guardar. Hacé **Fetch origin** y comprobá que estés en la v68 que querés actualizar.
2. Creá una rama de pruebas, por ejemplo `v68-1-pruebas` (no hay que publicar main para probar localmente).
3. Extraé el ZIP directamente en `C:\Users\elico\OneDrive\Documentos\GitHub\4_meses_cande`, aceptando sobrescribir los archivos coincidentes.
4. No copies los archivos a una subcarpeta: `index.html`, `js/`, `tools/` y `.gitignore` deben quedar al mismo nivel que la v68.
5. Abrí Git Bash y ejecutá:
   
   ```bash
   cd "/c/Users/elico/OneDrive/Documentos/GitHub/4_meses_cande"
   bash tools/v681-voces/generar_audios.sh
   ```

   El script pide la clave API de Gemini sin mostrarla ni guardarla. No escribas tu clave en el comando ni la publiques. Se conserva el modelo y la configuración del generador original. Se generan solamente 5 frases de Cande (Leda) y 1 del narrador (Charon). Si hay un error de cuota, no se pierde el progreso; se reanuda ejecutando el mismo comando.
6. Para consultar el estado sin gastar cuota:
   
   ```bash
   bash tools/v681-voces/generar_audios.sh --estado
   ```

   Debe indicar 6/6. Los WAV nuevos se instalan automáticamente en `assets/voces/v681/` y se actualiza `js/voces-v681-ready.js`. Antes de generarlos, los seis subtítulos nuevos aparecen sin voz; el resto del doblaje funciona con los audios originales. El generador nunca sustituye los WAV viejos. La carpeta local de progreso en tools queda ignorada por Git.
7. Probá localmente:
   
   ```bash
   py -m http.server 8000 --bind 0.0.0.0
   ```

   PC: http://localhost:8000/
   
   Celular conectado al mismo Wi-Fi: ejecutá `ipconfig` en otra terminal, buscá la IPv4 del adaptador Wi-Fi y abrí `http://TU_IP:8000/`. El sensor de inclinación puede exigir HTTPS, por lo que la prueba del sensor debe hacerse también en el enlace publicado. En HTTP habilitá el control táctil. No abras el HTML con doble clic.
8. En el navegador, hacé una recarga completa. La prueba con el perfil más conservador se puede hacer agregando `?modo=compatible` al enlace. Para entrar a una escena específica: `?escena=13&modo=compatible` para Presentación, `?escena=7&modo=compatible` para Trilla, `?escena=18&modo=compatible` para Dominio, `?escena=19&modo=compatible` para Correspondencia. Los saltos directos son pruebas técnicas y no replican la progresión narrativa.
9. Si funciona y los audios están correctos, revisá el diff de GitHub Desktop y publicá deliberadamente. **No se hizo push desde esta revisión.** La auditoría no concede permisos para publicar ningún recurso.

## Qué cambia
- Entrada: precarga únicamente una ventana pequeña de fotogramas (2 o 3 por delante), deduplicación de solicitudes, reintento tras errores y conservación del último fotograma mientras llega el siguiente. Imágenes estáticas y de escenas posteriores se piden cuando resultan necesarias.
- Pantalla inicial visible sin esperar el arranque JavaScript. Avisos ante fallos de carga y modo compatible accesible sin perder el enlace de capítulo.
- Perfiles automáticos de móvil/PC y modo conservador. Límites de DPR en canvas 2D y 3D, ajustes de antialiasing, sombras y resolución de reflejo en equipos limitados, formato de reflejo alternativo si no hay extensión de color flotante. No se cambian geometría, mallas, materiales artísticos, colisiones, recorrido, elección, certificado ni voz de la Trilla.
- Parapeto: opción explícita de control táctil (deslizamiento) y reintento del sensor por interacción.
- Audio: no bloquea la entrada si WebAudio no está disponible; los tiempos de las rondas dejan terminar el diálogo cuando está sonando, con límite de 20 segundos para evitar un bloqueo.
- Escenas 5 del dominio y 6 de correspondencia: liberación de caché de imágenes al salir y precarga por tandas más pequeñas en correspondencia. No se ha modificado el guion aprobado de las escenas posteriores.

## Qué no puede garantizarse
El proyecto original conserva WebGL/Three.js para el Parapeto, la Presentación y la Trilla. No hay una garantía universal en navegadores sin WebGL/WebGL2, equipos con poca RAM o GPU incompatible, Android/iOS antiguos, bloqueo de sensores o audio, o condiciones de red extremas. No se incluye un recorrido 2D alternativo de la Trilla porque cambiaría la experiencia aprobada. No se pudo realizar una prueba visual real de esta compilación en el entorno actual (el binario Chromium no estaba instalado); se comprobaron sintaxis, dependencias, rutas, secuencia y reintentos en simulación, políticas narrativas y el instalador simulado. Se recomienda probar en ambos teléfonos antes de publicar.
