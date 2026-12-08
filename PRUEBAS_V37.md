# Pruebas v37

- Chromium en entorno aislado mediante el módulo real y la interfaz real de la Presentación, con motor/navegación/audio sustituidos por stubs: carga de recursos, render Canvas con 49 fotogramas, progreso táctil, pausa de progreso y diálogo, llegada al 100%, rechazo del clic residual al finalizar y navegación intencional a la Trilla; teclado W en vista horizontal y pausa. Sin errores JS capturados.
- Capturas revisadas de inicio móvil y PC. El navegador de pruebas no permitió WebGL y bloqueó el acceso al servidor HTTP local (ERR_BLOCKED_BY_ADMINISTRATOR); el render WebGL y el flujo completo en GitHub Pages no están validados en ejecución. Prueba en celular físico pendiente.
- La sintaxis se revisa con node --check; se verifica el ZIP y la conservación de los archivos preexistentes respecto de v36.
