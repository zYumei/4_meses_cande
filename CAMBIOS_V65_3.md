# Basgiath v65.3 — El dominio de la gravedad

Base: Basgiath_v65_2_COMPLETA.zip. Se mantiene el guion original de 141 intervenciones y las 36 imágenes narrativas originales. No se modifican escenas anteriores ni se agrega la escena 6.

## Correcciones aplicadas
- Evaluación (1) y precisión (3): fondos auxiliares específicos de cada formato. Parches RGBA localizados, separados por piedra, con eliminación de la silueta y de su sombra original; se preserva la imagen original en reposo. No se usan los antiguos parches borrosos.
- Precisión: ronda 1 piedra 3, ronda 2 piedras 2 y 5, ronda 3 descender únicamente 5; la 2 permanece elevada. Selección incorrecta no progresa, sin límite de intentos.
- Intensidad (4): base de la propia escena 4, no de imágenes 2 o 3; recortes de piedra amarilla y piedra central de las referencias en reposo. Depresión real a partir del nuevo fondo hundido, con máscara independiente. La compresión de la demostración y los ejercicios acumula daño permanente. Volver a 100% normaliza el peso, no repara el suelo ni eleva la roca hundida. Valores válidos: roca amarilla 0–100%, roca central 100–250%. Se mantiene la piedra 2 inicialmente suspendida en la transición narrativa. 
- Audio: sin sonido de caída/rotura al elevar o llegar a 0%; sonidos de contacto al descender después de asentarse, e impactos al tocar suelo. Sin pasos o impactos repetitivos automáticos en combate/Colapso. Se conserva el sistema de audio general.
- Impacto (5A): reconstrucción con la placa propia de cada formato, sin residuos de polvo ni piedra suspendida precocinada; la roca 3 hundida se conserva. Roca de impacto independiente, apoyo anclado a la referencia en reposo, animación de elevación/caída y ventana de aumento de gravedad. Reintento cuando no se acierta.
- Combate (6A–6H): se preserva todo el guion aprobado. Intervenciones adicionales de la rival antes y después de cada acción dentro del panel del minijuego. Respuestas incorrectas permiten reintentar.
- Campo (7): nuevos fondos limpios específicos de PC y móvil, región reconstruida continua en lugar de parches rectangulares en cielo/bosque, diez recortes originales independientes, posiciones inspiradas en referencia de reposo, orientación calculada sobre la silueta y sombras proyectadas/contacto. Las piedras inician en suelo; solo se elevan tras la acción.
- Colapso (8A): la placa limpia nueva se mantiene tanto durante la atracción como durante la caída, evitando duplicar la masa. Masa y seis recortes periféricos existentes animados por separado; partículas adicionales procedurales. Variante sin periféricas conservada como referencia visual, no como fondo fijo, porque fijaría el núcleo y las corrientes de polvo. La escena 8B original sigue siendo el estado posterior. No se usan auras ni rayos mágicos.
- Encuadre cover y anclas compartidas entre imagen, lienzo y objetivos; ajuste de 7 y de paneles. Cache-busting de los tres archivos de escena v65.3.

## Recursos
Se recibieron y decodificaron 22 PNG auxiliares. Los fondos localizados y las referencias se incorporan como WebP. Las imágenes de reposo 5A y 7 se conservan como referencias; se usan las rocas originales independientes en ejecución. Las 2 variantes 8A sin periféricas se conservan como referencias. 
No se afirma identidad exacta de píxeles en regiones antes ocultas, ni equivalencia exacta entre las rocas generadas en reposo y las originales suspendidas.

## Pruebas
Consultar PRUEBAS_V65_3.md. No se declara una certificación de ausencia absoluta de errores visuales ni de audio real.
