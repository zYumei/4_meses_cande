# Prueba local — no subir a GitHub Pages
Esta compilación contiene recursos Fab para desarrollo local. No publicar el ZIP ni el directorio assets/private. No es una versión de distribución final.
1. Extraer todos los archivos en una carpeta.
2. Abrir Terminal o Git Bash dentro de esa carpeta.
3. Ejecutar `python -m http.server 8000 --bind 0.0.0.0` (en Windows también `py -m http.server 8000 --bind 0.0.0.0`).
4. Abrir http://localhost:8000/test-presentacion-v42.html para la escena aislada o http://localhost:8000/ para el proyecto.
5. Para probar en el teléfono: misma red Wi-Fi, ejecutar `ipconfig` en la PC y usar su dirección IPv4 local en `http://IP_DE_LA_PC:8000/test-presentacion-v42.html`. Permitir acceso solo a red privada si el firewall lo solicita. No abrir puertos del router ni exponer el servidor a Internet. Detener con Ctrl+C cuando termines.
La biblioteca Three.js se obtiene desde CDN; se requiere Internet. Si no carga, revisar consola, red local y WebGL.
