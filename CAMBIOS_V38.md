# Basgiath v38 — Presentación tridimensional
## Cambios
- El Guantelete conserva la transición a escena 13, que ahora carga una escena Three.js real en lugar de fotogramas.
- 14 dragones adultos a ambos lados del camino y una variante dorada juvenil al final. Se reutilizan los dos GLB aportados, con materiales coloreados, escala y animaciones de reposo desfasadas. No se representa a Tairn.
- Cámara automática en primera persona, 46,5 metros / 30 segundos de tiempo activo, con subtítulos sincronizados. No hay botón de avance; final automático hacia la Trilla.
- Terreno, camino, montaña, árboles simplificados, modelos de roca y pasto de Poly Haven, iluminación HDRI y cascada procedural.
- Los FBX recibidos usan el personaje Beta de Mixamo sin vestimenta medieval. La caminata se utiliza para mover un sustituto humanoide con ropa simplificada. El resto de FBX se conserva para futuras mejoras.
- Optimización de texturas embebidas de GLB a máximo 1536 px; geometría, skins y animaciones originales conservadas. Texturas del terreno base 2K, normales y rugosidad 1K. No se carga el árbol original (BIN 478 MB); se usa su textura de corteza.
- Poly Haven: material CC0. Los modelos de dragón y Mixamo fueron aportados por el usuario; verificar sus condiciones originales de redistribución y atribución antes de publicar. No se recibieron archivos de licencia específicos de dragones.
- Andarna es una aproximación de tamaño y color con abanico de plumas procedural, no un modelo juvenil específicamente esculpido.

## Cómo probar
Subir todos los archivos del ZIP a una rama de prueba conservando la estructura. Abrir `test-presentacion-v38.html` para probar únicamente la Presentación; `index.html` para jugar la experiencia completa. Se requiere navegador WebGL2, conexión a internet y carga de Three.js r170 desde jsDelivr (importmap). Abrir por HTTP(S), no por file://.

## Verificaciones y límites
- El ZIP de Poly Haven original carecía de directorio central y estaba cortado en rock_face_disp_4k.png; se recuperaron los archivos completos con CRC válido.
- Validación de sintaxis JS con Node; verificación de referencias de los glTF y estructura de los GLB. No se pudo cargar Three.js en el entorno de ejecución (DNS de CDN no disponible); sin prueba de renderizado real, sin benchmark de 60 FPS y sin inspección visual del escenario completo. 
- No se promete fotorrealismo cinematográfico ni 60 FPS constantes; adaptar según el teléfono real.
- No es una cinemática MP4 ni una sucesión de imágenes. Los modelos están en coordenadas 3D y la cámara se desplaza por el espacio.

- Prueba automatizada del controlador con un renderizador simulado: avance automático, progreso 100 %, transición a escena 7 y limpieza del renderizador: aprobada. No equivale a una prueba gráfica.
