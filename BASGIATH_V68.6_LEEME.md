# BASGIATH v68.6 — guion revisado y voces

**Estado: textos implementados; voces reales pendientes (0/222 en el paquete).**

Base: v68.5, index.html de main verificado (blob Git `ae172bce93afda539b7f3533d3ff79e2d1685803`).
Este ZIP es una actualización, NO una copia completa del juego. No sustituye imágenes, texturas, GLB, música ni los WAV/MP3 existentes. No borra recursos ni altera la carta escrita por Elian.

## Instalar

1. En GitHub Desktop, comprobá que el repositorio esté en la v68.5 y que no tengas cambios locales que quieras conservar sin guardar.
2. Extraé TODO el contenido del ZIP directamente en:
   `C:\Users\elico\OneDrive\Escritorio\4_meses_cande`
   Aceptá reemplazar archivos coincidentes. No crees una subcarpeta adicional. No borres la carpeta de assets.
3. Abrí Git Bash; ejecutá:

```bash
cd "/c/Users/elico/OneDrive/Escritorio/4_meses_cande"
py -3 tools/v686-voces/validar_guion.py
bash tools/v686-voces/generar_audios.sh --estado
bash tools/v686-voces/generar_audios.sh
```

Pegá la clave de Gemini únicamente cuando el script la pida (no se muestra). Se usa el mismo modelo y las mismas identidades de voz que en el generador v68.1. El filtro ancestral de Vaerath es el mismo del generador v68.1, con FFmpeg. Si FFmpeg no está instalado, el script indica cómo instalar imageio-ffmpeg como alternativa.
No se promete una cuota de API determinada. Si se agota, el proceso se puede reanudar cuando se restablezca. No borres `tools/v686-voces/Audios Basgiath`; contiene el progreso y los originales. Esa carpeta local está ignorada por Git.
La instalación se realiza de forma incremental y las voces se guardan en `assets/voces/v686`. Los WAV viejos quedan intactos. Las nuevas voces aún no generadas quedan temporalmente sin doblaje: se muestra el texto nuevo, nunca el audio antiguo de una frase cambiada. Si se vuelve a extraer el ZIP, `bash tools/v686-voces/generar_audios.sh --instalar` recupera el registro de activación de las voces ya generadas.

Cuando termine:

```bash
bash tools/v686-voces/generar_audios.sh --verificar
py -3 tools/v686-voces/validar_guion.py
py -3 -m http.server 8000 --bind 0.0.0.0
```

Abrí http://localhost:8000/ en la PC. En el celular conectado a la misma Wi-Fi, usá la IP local de la PC y el puerto 8000 (el Firewall puede pedir permiso).
Accesos directos de prueba: `?escena=1`, `?escena=5`, `?escena=13` (Presentación), `?escena=7` (Trilla), `?escena=17` (manifestación), `?escena=18` (dominio), `?escena=19` (carta), `?escena=21` (cierre).
No publiques antes de escuchar las voces y probar en PC y celular la historia, sobre todo las tres órdenes de Vaerath y las escenas gráficas pesadas.

## Registros

- `VOCES_V686_CAMBIOS.csv`: los 56 puntos, frases modificadas/añadidas, interpretaciones nuevas y locuciones retiradas del guion. Una locución retirada no equivale a un recurso que se pueda borrar.
- `VOCES_V686_ACTIVAS.csv`: inventario actualizado de IDs y textos de voz activos.
- `tools/v686-voces/guion_v686.json`: catálogo exacto de locuciones a generar, voz, texto y actuación.

## Cambios técnicos y decisiones de integración

- Se distribuyó la frase aprobada de las puertas entre los dos fotogramas de diálogo ya existentes, sin repetirla.
- Las elecciones de la Trilla conservan las cuatro familias de claves de acción, incluida la pregunta original tras el vínculo. Las 64 locuciones de la Trilla conservan sus identificadores. Sus 33 locuciones revisadas usan rutas versionadas sin tocar los audios originales.
- Se mantienen los disparadores de los minijuegos de canalización, manifestación y dominio, las acciones de apertura de la correspondencia y los efectos de rescate y graduación. La conversación de las rocas se alinea con el ejercicio de levantar la primera piedra. Dos frases automáticas de la rival se unen en una sola reacción continua para no superponer audios.
- Se corrige la errata INTERUMPÍ por INTERRUMPÍ. Las tres instrucciones existentes durante el minijuego de colapso mantienen las palabras y adquieren dirección urgente.
- Las opciones largas se pueden desplazar verticalmente en el panel de Trilla; el recorrido de la Presentación protege el límite de cada locución mientras se reproduce. Los subtítulos nuevos de Trilla se dividen en fragmentos literales con tiempos estimados a partir de la duración del WAV; esa sincronización debe verificarse auditivamente.
- Se preservan el guardado automático v68.5, las imágenes, los modelos, la carta original, las animaciones, las reglas de juego y las mejoras gráficas v68.5.

## Verificaciones realizadas

- Sintaxis de los JS/MJS y de ambos scripts del generador.
- Validación de los 56 puntos, correspondencia exacta entre texto y ID en las escenas de datos; catálogo y rutas de las 222 voces; los 64 IDs de Trilla.
- Simulación de las 81 combinaciones de respuestas de la Trilla, sin ejecutar los gráficos.
- Simulación de carga de voces de Trilla: 33 pendientes, 33 instaladas y fallo de una voz nueva, sin cargar audio antiguo incompatible.
- Prueba del generador aislada con WAV sintético de prueba: verificación, FFmpeg, instalación incremental, reanudación y hashes. No se hizo ninguna solicitud real a Gemini y no se incluyen audios ficticios.
- Comparación de los disparadores de minijuegos, acciones, efectos y finales. No se eliminó ningún archivo del juego.

**Pendiente:** generación/escucha de las 222 voces reales y recorrido gráfico completo en navegadores y dispositivos reales. El navegador Chromium local del entorno de prueba no pudo iniciarse. No se publicó nada en GitHub.
