# Pruebas de la v65.1

## Resultados
- Chromium, módulo aislado con movimiento normal: 1752×863 (PC) y 390×844 (móvil).
  Ambos recorridos llegaron a la última intervención (índice 140 de 141) y finalizaron,
  sin errores JavaScript registrados. Se usaron imágenes reales redimensionadas para la
  prueba en memoria, no recursos ficticios.
- Antes de los últimos ajustes se completaron también dos recorridos en modo de movimiento
  reducido.
- Se capturaron y revisaron fotogramas de la evaluación, precisión (rondas 2/3 y final),
  estado inicial de compresión, compresión, 0% de gravedad, impacto en reposo/suspendido,
  campo en reposo/durante levitación/suspendido, Colapso, caída de la masa y consecuencias.
- Se comprobó selección incorrecta y reintento en precisión y combate; piedra 2 levantada
  y 5 en el suelo al terminar la tercera ronda; transición a compresión con estados 50/100%;
  0% con elevación visible, 100% con retorno al reposo, 200% con hundimiento visible;
  reintento de impacto sin aumento oportuno y éxito solo tras accionar en la ventana.
- Campo: todas las posiciones coinciden con su reposo antes de la acción, se comprueba una
  posición intermedia real durante la levitación y el estado final suspendido.
- Se recorrieron las tres acciones de interrupción del Colapso y la imagen final 9.
- Sintaxis JS y prueba Node test-dominio-v651.cjs: correctas. Comprobación de recursos,
  36 imágenes originales, 141 intervenciones, reglas relativas de gravedad y cálculo cover
  para cinco proporciones de pantalla.

## Alcance y limitaciones
No se pudo iniciar el proyecto integrado mediante navegación a localhost o file:// en el
Chromium del entorno (bloqueo administrativo). Por ello el módulo se probó en memoria con
las dependencias de motor/audio simuladas. El enlace con la escena 4 se verificó de forma
estática. No se certifica la experiencia integrada, reproducción de audio, rotación en un
dispositivo físico, ni rendimiento de un celular real. Las reconstrucciones del fondo
son aproximaciones visuales, no imágenes originales sin las rocas; corresponde comprobar
su calidad a resolución completa en el navegador del usuario.

Las comprobaciones funcionales realizadas no equivalen a una garantía de ausencia total
de defectos. No se avanza a escena 6.
