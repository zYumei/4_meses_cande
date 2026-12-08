# Basgiath v40 — revisión visual de la Presentación

Cambios implementados:
- Terreno 3D continuo: mezcla de tres materiales y mapas normales (tierra, pasto y hojas), desgaste del sendero irregular, ondulación del suelo y vegetación dispersa. Se eliminan las tres franjas longitudinales de v39.
- Montañas con crestas multifractales, barrancos, cordilleras escalonadas, material de roca con detalle normal derivado y formaciones escaneadas de Poly Haven.
- Cielo panorámico de 2048×1024 con nubes calculadas en volumen y precalculadas para evitar raymarch por fotograma; disco solar, resplandor y haces de luz estilizados, bruma atmosférica. El HDRI existente se utiliza únicamente para iluminación.
- Sol direccional cálido más intenso y luz de relleno más baja, sombras PCF en los dragones cercanos y cadetes, oclusión de contacto aproximada para los 61 dragones, materiales PBR ajustados. La posición del sol coincide con el cielo.
- Cadetes con siluetas suavizadas, uniformes negros, relieve de tela, botas, cinturones y correajes. Conservan el esqueleto y animaciones Mixamo. No son personajes escaneados ni fotorrealistas: siguen siendo geometría de vestuario procedural.
- Se conserva la formación de 60 adultos y Andarna, los seis cadetes, las 13 intervenciones y los 70 s de avance automático; el cadete más próximo se aleja de la cámara para despejar la vista del valle.
- Se corrige el identificador del canvas de la Presentación para que no duplique el canvas del Parapeto.
- Se conservan los recursos previos; cuatro nuevos JPEG generados localmente. No se utilizan servicios de pago.
- Se conserva la resolución adaptativa. No se han comprobado FPS reales, sombras GPU ni compilación de shaders en navegador: el CDN de Three.js no es accesible en el entorno de pruebas. La iluminación volumétrica real, SSAO y render fotorrealista no están implementados.
- Abrir `test-presentacion-v40.html` desde el servidor de GitHub Pages para evaluar la escena sin repetir etapas. Si el navegador reutiliza la versión anterior, recargar la página.
- Mantener las atribuciones y verificar las licencias originales de los dos GLB antes de publicar.
