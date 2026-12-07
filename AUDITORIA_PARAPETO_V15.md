# Auditoría del reinicio inesperado del Parapeto

## Hallazgo 1 — reinicio inesperado

El regreso a la pantalla panorámica no era una consecuencia del viento, de una caída ni de los checkpoints. En el código, el retorno a la panorámica depende de `Flow.go(12)`, cuyo único origen normal era `advanceToParapet()` en `scene1.js`.

La ruta tenía dos debilidades:

1. `advanceToParapet()` comprobaba que el estado local fuera `courtyard` y que no estuviera ocupado, pero no comprobaba que la escena 1 siguiera activa ni que `Flow.cur()` continuara siendo 1.
2. El respaldo táctil escuchaba eventos a nivel de `document` y podía ejecutar `button.click()` sobre `#parapetEnter`. Sus callbacks no verificaban de forma suficiente que el patio siguiera siendo la escena actual.

Por eso, un evento residual de la escena del patio podía volver a invocar la ruta de entrada incluso después de abandonar esa escena. A su vez, `Flow.go()` no tenía un bloqueo que impidiera abrir la introducción desde una escena distinta o una segunda vez.

Este es el defecto estructural que permitía la reentrada. No hay una llamada desde la lógica del viento o de los checkpoints que ordene volver a la panorámica.

## Hallazgo 2 — horizonte vacío

La geometría de la envolvente panorámica se generaba con 160 segmentos (960 vértices), pero la llamada de dibujo de WebGL usaba un conteo fijo de 6 vértices. Solo se dibujaba el primer segmento; el resto de la pantalla mostraba el color de fondo del lienzo. Esto explica el horizonte vacío de la captura aunque el archivo panorámico estuviera presente y cargara correctamente.

## Correcciones

- `advanceToParapet()` exige `on === true`, `Flow.cur() === 1` y `state === 'courtyard'`.
- El respaldo táctil solo registra y completa acciones mientras el patio es la escena visible y actual.
- Los eventos táctiles pendientes se limpian cuando la escena 1 ejecuta `leave()`.
- `Flow.go(12)` solo permite la entrada inicial desde la escena 1 y consume esa entrada; una llamada tardía o repetida queda bloqueada y se registra en consola.
- `Flow.go(1)`, asociado al reinicio explícito de toda la experiencia, vuelve a habilitar el recorrido.
- `Parapet3D.enter()` no vuelve a ejecutar `resetRun()` si el renderizador ya está activo.
- El renderizador ahora dibuja los 960 vértices de la envolvente, en lugar de un único segmento de 6 vértices.

## Límite de la verificación

La corrección de flujo se comprobó mediante inspección de las rutas de navegación y validación sintáctica de JavaScript. No se pudo reproducir el caso en un navegador real dentro del entorno de creación; por tanto, no afirmo que se haya completado una prueba de estrés interactiva en Chrome, Brave o un teléfono físico.
