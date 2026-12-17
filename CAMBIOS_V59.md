# Basgiath v59 — Dark Rock
Base: v58 exacta (generador comprueba SHA-256 de los archivos modificados).
- forestGround(): conecta Dark Rock al shader activo de montañas; no sustituye el atlas anterior.
- Conserva la máscara v58, la rama original cuando vMountain58 <= 0.0001 y el muestreo antirrepetición.
- Mezcla la roca nueva con Aerial Rocks en pendientes bajas; aumenta roca oscura en pendientes más expuestas.
- Color sRGB y normal GL + rugosidad empaquetadas en RGBA lineal; mapas sincronizados con las rotaciones v58. No desplazamiento geométrico. AO no se usa.
- No modifica geometría, agua, árboles, personajes, animaciones, diálogos, certificado ni texturas anteriores.
- Actualiza únicamente identificación de versión, prueba HTML y referencia del renderer.
- Shader real de Three r170: compilación y enlace OpenGL ES 3.2 correctos (16 samplers activos). No se probó render visual integral de navegador ni FPS.
