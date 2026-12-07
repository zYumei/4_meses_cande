# Evidencia y estado de pruebas — v14

| Prueba | Resultado |
|---|---|
| `node --check` en 18 archivos JavaScript | Aprobado |
| Presencia de panorámica y textura de piedra | Aprobado |
| Recursos locales referenciados por el renderizador | Revisados |
| Estructura del ZIP con archivos en raíz | Aprobado |
| Captura de la escena WebGL en Chromium headless | No completada: proceso headless bloqueado |
| Vista frontal, laterales y posterior en WebGL real | Pendiente |
| Vista hacia abajo y profundidad en hardware real | Pendiente |
| Movimiento, viento, caída y recuperación en navegador real | Pendiente |
| Segundo checkpoint y llegada | Pendiente |
| Prueba física en celular y escritorio | Pendiente |

No se presenta una prueba estática ni una comprobación de sintaxis como evidencia de que el renderizado WebGL funciona correctamente. La validación visual completa requiere un navegador con aceleración gráfica y un dispositivo real.
