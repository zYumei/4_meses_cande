# Auditoría del Parapeto — v17

## Diagnóstico de la captura v16

### Cielo estirado al mirar hacia arriba
El cilindro panorámico cubría una altura muy superior a la composición real del archivo de 4038 × 779. Las bandas exteriores mantenían fija la coordenada vertical UV en 0, por lo que una sola fila de píxeles se proyectaba a lo largo de toda la zona superior. Al inclinar la cámara, esa fila se convertía en una franja estirada y los edificios cercanos a los bordes podían parecer columnas verticales desproporcionadas.

### Mancha verde debajo del horizonte
El valle se dibujaba como una malla opaca de color casi uniforme. La textura de piedra no era un material apropiado para esa geometría y el shader solo alteraba levemente el verde con ruido procedural. La niebla se mezclaba como color, pero no había textura fotográfica ni fundido alfa, por eso se veía como una superficie lisa y separada del paisaje.

## Resolución aplicada

1. Se proyecta la panorámica central sobre un rango angular de elevación coherente con su relación de aspecto.
2. El cielo que queda fuera de la imagen se completa con nubes procedurales que varían suavemente en el tiempo, no con la última fila de la panorámica.
3. Bajo el horizonte se genera niebla atmosférica azul grisácea y se mezcla con el borde inferior de la imagen.
4. La llanura 3D emplea una textura fotográfica repetible de pasto húmedo, musgo, tierra y piedra.
5. Se amplía la malla del terreno, se suavizan las lomas y se desvanece con alfa según la distancia para evitar la línea de corte.
6. Se amplía la distancia de recorte para incluir las extensiones del entorno.

## Riesgos y límites restantes

- El cielo añadido es un shader atmosférico procedural, no una segunda fotografía panorámica.
- Las montañas, fortalezas y arquitectura lejana siguen siendo una imagen de 360°; no tienen parallax 3D propio.
- El renderizado WebGL no pudo comprobarse en un navegador gráfico funcional dentro del entorno de creación. La compilación de los shaders y el resultado final deberán confirmarse en Chrome/Brave con aceleración gráfica en un equipo real.
- La prueba en celular y la comprobación de rendimiento todavía están pendientes.
