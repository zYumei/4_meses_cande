# Basgiath v65.5 — El dominio de la gravedad

## Instalación
Partir de la carpeta v65.4 completa sin modificaciones. Hacer una copia con nombre v65.5, extraer esta actualización directamente en la raíz y aceptar reemplazar archivos. No borrar ningún recurso.

## Cambios
- Precisión, ronda 1: levantar y bajar manualmente la piedra 3. No desciende sola. Rondas 2 y 3 mantienen el objetivo de dejar la piedra 2 elevada.
- Compresión: recorte geométrico de la silueta mediante el contorno irregular de la tierra real del cráter, independiente del fundido del daño. Los píxeles detrás de la tierra no se dibujan; se conserva la animación progresiva, geometría del cráter, textura, profundidad y daño permanente.
- Combate: las seis intervenciones de la rival pasan a subtítulos contextuales automáticos. Duración aproximada 2,6–4,6 s, o hasta que una reacción nueva sustituya la anterior; no se apilan, no requieren Continuar y no deshabilitan los controles. Vaerath, Cande, instructora y conversaciones fuera del combate conservan su sistema narrativo. La rendición abre directamente el ejercicio de restablecimiento de gravedad.
- Colapso: transición hacia 8A mientras las rocas aún convergen, alrededor de 920 ms de una aproximación de 1120 ms (sin oscurecimiento ni espera posterior). Se conserva la placa de atracción y sus efectos de polvo, tierra y fragmentos.
- Impacto 5A→5B y Colapso 8A→8B: las imágenes de resultado se precargan y el cambio se inicia en el evento de contacto, sin las esperas posteriores de 650/600/550 ms ni la pausa genérica de cierre del ejercicio. Los sonidos de impacto conservan su sincronización física.
- Se conserva íntegro el guion de 141 eventos, todos los recursos visuales y sonoros y las etapas anteriores.

## Pruebas y alcance
Módulo de escena 5 aislado en Chromium, 1752×863 y 390×844, movimiento normal. Recursos reales, imágenes de compresión a resolución original y otras imágenes reducidas para la prueba. No se ejecutó todo el proyecto mediante servidor HTTP porque el entorno bloqueó la navegación local/de prueba; las pruebas usan recursos embebidos, no un teléfono físico. Se verificaron los estados de juego y las llamadas de audio; no se verificó reproducción audible con altavoces.
Mediciones del cambio de estado en la prueba instrumentada (no latencia visual garantizada en otro dispositivo): 5A→5B 14,9 ms PC / 2,1 ms móvil; 8A→8B 1,1 ms PC / 1,5 ms móvil; aproximación 7→8A 960,2 ms PC / 921,9 ms móvil.

Resultado de las pruebas: precisión, compresión, combate, impacto y Colapso aprobados en ambos tamaños de pantalla, sin errores JavaScript registrados en los diez recorridos dirigidos. Se repitió el combate en ambos tamaños con clics rápidos para confirmar que solo se muestra una intervención a la vez. Las capturas de compresión se revisaron a 125, 150, 175, 200 % y después de restablecer la gravedad.
