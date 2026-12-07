# Pruebas y verificación — Parapeto v20

## Comprobaciones estáticas completadas

- `node --check` aplicado a todos los scripts JavaScript del proyecto.
- Se verificó que todos los recursos locales referenciados por HTML, CSS y JavaScript estén incluidos en el paquete.
- Se verificó la correspondencia de atributos/buffers del renderizador: posición, normal, color, emissive, UV de valle y tipo de material.
- Se verificó que panorama, piedra y valle usen unidades WebGL distintas en la carga asíncrona y durante el dibujo.
- Se verificó que el fondo panorámico use 6 vértices fullscreen y rayos de cámara por píxel; no conserva la envolvente cilíndrica triangulada.
- Se verificó la integridad CRC del ZIP y que los archivos estén directamente en su raíz.

## Prueba gráfica

Se intentó iniciar Chromium con Xvfb y SwiftShader, pero la inicialización del backend gráfico falló en este entorno (`ANGLE/EGL` no pudo inicializar el display). Por eso no se declara validado el renderizado WebGL real ni la ejecución en el Motorola. La compilación de shaders debe confirmarse en el navegador del dispositivo.

## Pruebas pendientes en el dispositivo

1. Mirar al frente y avanzar: comprobar valle texturizado y puente.
2. Mirar al cielo: comprobar que no haya estiramiento vertical.
3. Mirar debajo del puente y durante la caída: comprobar niebla continua sin polígonos.
4. Repetir recargas rápidas para comprobar que la textura del terreno no depende del orden de descarga.
