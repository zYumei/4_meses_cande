# Instalar v44 local

1. Extraer TODO el parche dentro de la carpeta del proyecto v43, manteniendo assets/ y js/ y aceptando reemplazos. Si se usa el ZIP completo, extraerlo en una carpeta nueva.
2. Abrir un servidor HTTP en la carpeta del proyecto: `py -m http.server 8000 --bind 0.0.0.0`.
3. Abrir `http://localhost:8000/test-trilla-v44.html` en PC o `http://192.168.100.16:8000/test-trilla-v44.html` en celular si la IP local del PC sigue siendo esa. Usar Ctrl+F5 en PC. El encabezado dice BASGIATH · TRILLA V44 LOCAL.
4. Probar también el recorrido integrado desde `http://localhost:8000/index.html?escena=13`.
5. No publicar en GitHub Pages todavía: quedan licencias y protección de recursos pendientes. El proyecto usa Three.js r170 desde jsDelivr, incluido el módulo Water.js. Se necesita internet para cargar el motor.
