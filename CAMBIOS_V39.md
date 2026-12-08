# Basgiath v39 — Presentación ampliada
- 60 dragones adultos, dos filas escalonadas en cada lado, más Andarna (61 en total). No Tairn ni dragones plateados. Se mantienen los GLB originales optimizados de v38, variando materiales y escalas.
- 70 s activos, 108,5 m, avance automático, primera persona. 6 cadetes delante con animaciones de caminata y mezcla de Talking de Mixamo sobre el torso; no se cambia el esqueleto original de los modelos.
- Cielo atmosférico por shader, dos capas de nubes, disco solar, bruma y luz coherente; HDRI de Poly Haven como iluminación ambiental, no fondo (contiene líneas eléctricas). Más relieve y extensión del valle.
- Modelos estáticos 3D horneados y simplificados por distancia; animaciones y sombras limitadas a los dragones próximos. Resolución dinámica con objetivo de fluidez. Lejanos no son imágenes.
- Diálogo original inspirado en las situaciones de la Presentación (capítulo 12): mantener distancia, conversar ante los dragones, temor y arrogancia, desacuerdo ante la pequeña dorada. No copia frases ni reproduce el destino de otros cadetes. Subtítulos de aproximadamente 5–7 s, salvo despedida.
- Se modifica únicamente el módulo de Presentación, su CSS y referencias de versión. Test independiente `test-presentacion-v39.html`. El Parapeto, combate, Guantelete y Trilla mantienen sus scripts.
- La duración de 70 segundos sustituye 30 s para permitir más dragones y lectura más pausada.
- Límites: cadetes siguen siendo sustitutos de vestimenta simplificada; Andarna es una variante del modelo europeo. El cielo es procedural, no una fotografía. No se ha verificado visualmente ni medido FPS en dispositivo; la calidad de los LOD y encuadres debe probarse en navegador. Three.js r170 sigue requiriendo CDN. Los modelos y texturas son los mismos de v38, no se han realizado compras ni generaciones de pago.
- Licencias: mantener atribuciones y comprobar las licencias de los dos GLB antes de publicar.
