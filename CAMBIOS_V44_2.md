# Basgiath v44.2 — corrección de La Trilla

Parche LOCAL acumulativo sobre v44/v44.1. Extraer todos los archivos en la raíz de la carpeta del proyecto, conservar la estructura y aceptar reemplazos. Abrir `test-trilla-v44.html` por el mismo servidor local usado anteriormente y pulsar Ctrl+F5. No es un proyecto autónomo: utiliza los modelos y las texturas ya instalados.

- Cadetes: la dirección de los huesos de la animación donante acompaña la orientación del personaje.
- Dragones: 30 secundarios previstos, con ocho caminantes, ocho en vuelo, trece en reposo y el encuentro rojo. Se valida la extensión del cuerpo frente a la montaña y a la vegetación antes de colocar cada dragón terrestre; si no se encuentra una ubicación válida, no se muestra ese ejemplar. Giros graduales, transición de pesos de caminar/reposo y normalización vertical de la animación; sin alternar la malla estática y animada para los dragones en reposo.
- Colisiones: sustitución de la caja de paso del jugador por celdas que se muestrean de la geometría a altura humana; solo residentes visibles y colocados. Se permite salir de solapamientos preexistentes. Rocas y troncos tienen márgenes reducidos; límite de valle según perfil de montaña y pendiente, no el antiguo rectángulo estrecho.
- Cascada: nace en una ladera elevada conectada al fondo montañoso, con perfil continuo hasta el lago, material rocoso integrado y formaciones laterales ancladas. Lago y arroyo conservan la geometría de orilla de v44.1.
- Bosque y suelo: se excluyen árboles y elementos que invadan la montaña o la nueva ladera. Tierra y hojas se mezclan según cercanía de árboles, con roca en la ladera y variación por ruido.
- Rocas: se sustituyen los grandes escaneos de cornisa abiertos en el claro por agrupaciones de cantos, ancladas al terreno.
- Vaerath: cuello hacia abajo y adelante mediante CCD, orientación independiente del cráneo hacia la jugadora, estabilización de inclinación lateral y ajuste de distancia durante las decisiones.
- Mano en primera persona: se extrae la geometría real del antebrazo y mano derechos del personaje femenino a partir de sus pesos de esqueleto; se reutiliza su material de vestuario y se anima su alcance según la decisión. La opción de extender la mano no implica contacto forzado.
- Guion, sonidos, carta original, vínculo y transición al expediente conservados.

Validación: sintaxis de los módulos JavaScript, 81 rutas narrativas, controlador con renderizador simulado, pruebas numéricas de límites de valle, agua, colisiones de celdas y población nominal. Se verificaron las rutas de las texturas nuevas dentro del ZIP de v44 y la estructura del modelo femenino. No se ejecutó el render WebGL completo; la apariencia real de la cascada, los movimientos de Vaerath, la mano, la distribución visible final de dragones y el rendimiento deberán comprobarse en el navegador.
