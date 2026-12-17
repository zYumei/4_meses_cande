# Pruebas v65.2

- Sintaxis JavaScript: correcta (Node).
- Recursos activos referenciados: presentes y decodificables.
- Guion: 141 intervenciones, igual a v65.1; 18 composiciones originales, dos formatos.
- Revisión visual offline: placas limpias, recortes transparentes individuales, muestras de fondo descubierto para cada una de las piedras de evaluación, precisión y compresión; contacto de las rocas del campo simulado en ambos formatos.
- Chromium aislado: 1752×863 y 390×844, recursos reales reducidos y cargados en memoria, movimiento reducido, dependencias de motor/audio simuladas. Ambos recorridos completaron las 141 intervenciones y llegaron al estado final, sin errores JS registrados. Se comprobaron selección y descenso, rondas de precisión, continuidad, valores 0/100/200/250%, impacto oportuno, combate, campo desde reposo, interrupción del Colapso y cierre. En PC se comprobó también una selección incorrecta y una acción incorrecta de combate.
- Se comprobó que las coordenadas iniciales del campo coincidan con los apoyos calculados y que, tras la acción, los offsets sean cero (posiciones suspendidas).
- Verificación de integridad ZIP y preservación de las entradas originales no modificadas mediante CRC y tamaño.

## Limitaciones
La prueba no es una ejecución del juego completo servido por HTTP en el equipo del usuario. La navegación directa fue bloqueada por el entorno; la prueba con imágenes a resolución completa en memoria no pudo completarse por límites del entorno. Se usó movimiento reducido, de modo que no se certifica el movimiento normal del recorrido completo, audio real, ni rendimiento móvil físico. Las comprobaciones de reposo y hundimiento prueban estados y coordenadas; no son una garantía de ausencia de defectos visuales.
