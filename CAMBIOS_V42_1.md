# v42.1 — corrección de inicio
- Se define poseTime y se utiliza la misma pose fija en el modelo animable y estático.
- Mountain Dragon: muestra estable de 71,1 s del clip original; no se reproduce locomoción.
- European: selección explícita de Idle Sit/Idle Stand.
- Se muestra el error real de inicialización en pantalla y se limpia el renderer si falla show().
- Sin cambios de geometría, terreno, tamaño, cadetes, diálogos ni otras escenas.
- Pruebas: Node --check; controlador 70 s/13 diálogos/transición; prueba aislada de las cinco ramas de pose; revisión estática de identificadores no definidos.
- Pendiente: prueba real WebGL (CDN no accesible en el entorno de desarrollo).
- Uso local únicamente por las licencias de Fab.
