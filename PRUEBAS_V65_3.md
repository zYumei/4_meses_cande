# Pruebas v65.3

- Los 22 PNG del RAR fueron extraídos y decodificados.
- JavaScript: sintaxis válida en Node para el módulo y los datos.
- 18 composiciones × 2 formatos y 141 intervenciones narrativas preservadas exactamente respecto de v65.2.
- 136 referencias de imagen activas decodificadas mediante Pillow.
- Comprobación visual offline de los fondos reconstruidos y de la composición de la masa de Colapso, con revisión de uniones en campo. Los anclajes de apoyo de las diez rocas se calculan con la silueta rotada, no con el borde de la caja del recorte.
- Chromium aislado, imágenes reales reducidas cargadas en memoria, movimiento reducido, dependencias del motor y audio simuladas:
  - 1752×863: recorrido completo, índice final 140, `finished=true`, 11 tipos de minijuego, ningún error JS registrado.
  - 390×844: mismo resultado.
  - En ambos: objetivo de levitación a 0% cumplido; hundimiento normalizado 0.3 de la altura de la roca antes y después de restablecer, gravedad 100%, posición sigue por debajo del apoyo inicial; diez rocas inicialmente con offsets de suelo; evaluación, precisión, compresión, intensidad, impacto, combate, restablecimiento, campo y Colapso completados.
- No se alteran las entradas originales fuera del módulo de escena y los tres puntos de carga versionados. Verificación CRC y tamaño de todas las entradas originales no modificadas en el ZIP final.

## Limitaciones
El navegador bloqueó la navegación directa HTTP en este entorno. Se probó el módulo aislado con canvas real y recursos en memoria, no el juego completo servido por HTTP. No se comprobó audio audible, movimiento normal de todas las transiciones, rendimiento del dispositivo físico, ni interacción táctil física. No se afirma que las uniones visuales sean perfectas a resolución completa. El estado de reposo en referencias 5A/7 orienta los anclajes, no sustituye los recortes originales. Se recomienda revisar cada piedra a tamaño real, el impacto y la liberación del Colapso en Brave de PC y el teléfono.
