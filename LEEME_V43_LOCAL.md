# Prueba local
No publicar este ZIP en GitHub: incluye recursos de Fab y modelos nuevos con licencia todavía pendiente de documentar.
Extraer el ZIP completo en una carpeta nueva. Abrir Terminal en esa carpeta:
```
py -m http.server 8000 --bind 0.0.0.0
```
Abrir http://localhost:8000/test-trilla-v43.html (prueba independiente de la Trilla con botón inicial para habilitar audio).
Para celular, usar http://IP_DE_LA_PC:8000/test-trilla-v43.html en la misma red privada.
Para recorrer desde la Presentación: http://localhost:8000/index.html?escena=13
Para juego completo: http://localhost:8000/index.html
Se requiere Internet para Three.js r170 (CDN jsDelivr), WebGL2 y los recursos locales completos. No abrir mediante file://.
En caso de fallo de importación o de escena, se muestra el diagnóstico específico, con reintento.
