# Basgiath v65.1 — El dominio de la gravedad

Base: Basgiath_v65_COMPLETA.zip. El guion de 141 intervenciones, las 36 imágenes originales,
la Trilla, el certificado y las escenas anteriores se conservan. Se modificaron únicamente
los archivos de escena 5 y las referencias de caché de esos archivos en index.html.

## Correcciones
- Encuadre común cover para imagen, lienzo, sombras, partículas y objetivos táctiles. Anclaje
  vertical según la composición para pantallas horizontales; en proporciones distintas al 16:9
  y 9:16 hay recorte natural de bordes, no bandas negras ni estiramiento.
- Fondos auxiliares reconstruidos con texturas de las imágenes, donantes de composiciones
  relacionadas y máscaras de transparencia revisadas. Se conservaron los 36 originales.
  En 1 y 3 se reconstruye exclusivamente la región de la piedra que se mueve, no todo el
  escenario. Para 4 se utilizaron bases auxiliares derivadas de las composiciones limpias
  2 (PC) y 3 (móvil) para evitar anticipar compresión, polvo y grietas.
- 60 máscaras individuales refinadas, sombras por contacto/altura, aceleración/desaceleración
  mediante resorte amortiguado, giro sutil y orden de profundidad.
- Precisión: rondas 3; 2 y 5; descender la 5 conservando la 2. No se modifican los diálogos
  originales. Estado conservado durante la transición hacia la compresión.
- Intensidad: estado independiente por piedra; 0% levitación máxima, 100% gravedad normal,
  valores >100% compresión progresiva hasta 250%. Se valida el objetivo y el estado visual
  antes de continuar. La roca de primer plano se restablece antes de los ejercicios.
- Compresión: hundimiento por oclusión irregular, grietas y polvo dependientes de la acción.
- Impacto: preparación desde reposo, elevación, caída acelerada, ventana de actuación,
  impacto y reintento. El resultado no se concede si se deja caer sin aumentar la gravedad.
- Campo: fondo sin rocas suspendidas desde el primer diálogo; puntos de contacto separados,
  transición desde reposo y conservación del estado suspendido después del ejercicio.
- Colapso: convergencia de las rocas del campo antes de 8A; imagen original de 8A intacta;
  fragmentos adicionales con trayectorias convergentes no repetitivas; liberación mediante
  una composición intermedia y caída acelerada de la masa y fragmentos antes de 8B.
- Combate: se conserva su secuencia de ocho composiciones y se verifican las acciones y
  reintentos. Paneles fuera del rostro y de las zonas principales; numeración legible;
  se elimina el contorno punteado al pasar el puntero; controles táctiles más amplios.
- Controles generales de audio reutilizados, con activación local solo si el navegador lo
  requiere. Se respeta prefers-reduced-motion; en ese modo se simplifica la animación.
- El acceso directo sigue siendo /?escena=18.

## Límites
La reconstrucción utiliza texturas y composiciones auxiliares, no un modelo 3D físico ni
una captura de un entorno real. En particular, los fondos 4, 7 y la transición del Colapso
tienen reconstrucciones aproximadas; su calidad artística final debe comprobarse en el
navegador del usuario. Las pruebas de navegador en este entorno se realizan en un módulo
aislado porque la política de seguridad bloquea la navegación a localhost y file://.
