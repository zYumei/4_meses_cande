# Auditoría de inclinación — v22

## Problema

La versión anterior fijaba el cero con la primera lectura individual del sensor. Una lectura transitoria o ruidosa podía desplazar el punto neutro y provocar que el teléfono aparentemente vertical generara corrección hacia un lado.

## Solución

La v22 toma una ventana de 12 lecturas del eje lateral seleccionado por orientación de pantalla, calcula su media circular (adecuada para ángulos) y usa ese valor como referencia de equilibrio 0. Se añade una zona muerta de 3,5° y un filtro de suavizado para evitar que pequeñas variaciones produzcan movimiento.

Durante el inicio, el botón de entrada cambia temporalmente a “MANTENÉ EL CELULAR VERTICAL”; el indicador del juego confirma “CENTRO 0” al terminar. Si no se reciben suficientes eventos, el control de inclinación no se activa y se ofrece el deslizamiento horizontal alternativo, en lugar de utilizar un cero incorrecto.

## Límite de validación

El cálculo y la integración se verificaron en código y con pruebas aisladas. La lectura de sensores debe probarse en un teléfono real, porque la orientación y el sesgo del sensor dependen del dispositivo y del navegador.
