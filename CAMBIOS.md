# Registro de cambios

## v15 — 2026-12-07

- Corregida la ruta que podía reabrir la panorámica del Parapeto desde un callback residual del patio.
- `Flow.go(12)` ahora solo acepta la entrada inicial cuando la escena actual es el patio y la introducción todavía no fue consumida.
- `advanceToParapet()` y el respaldo táctil comprueban que la escena 1 sigue activa y visible; los eventos táctiles pendientes se limpian al salir.
- `Parapet3D.enter()` ignora llamadas duplicadas mientras la partida ya está activa, evitando reiniciar posición y progreso.
- Se eliminaron acantilados cercanos, paredes, fortines y torres laterales agregados en v14.
- La geometría próxima quedó limitada al puente y sus dos extremos montañosos. El destino recibe una fortaleza 3D para reforzar el acercamiento.
- Incorporada nueva panorámica cinematográfica de Basgiath con montañas, valle, asentamientos, cascadas, llanura y niebla.
- Añadida llanura herbosa a gran profundidad y niebla dependiente de la distancia y la altura.
- Rehecho el sistema de lluvia como partículas 3D de múltiples profundidades, con estelas alfa suaves y deriva por ráfagas.
- Reforzado el brillo especular de la piedra mojada.
- Actualizados parámetros de caché en `index.html`.

## v14 — 2026-12-07

- Añadida geometría 3D de acantilados, repisas, espolones, fortines, torres y puentes secundarios.
- Añadida mirada vertical y giro de cámara.

## v13 — base recibida

- Puente de piedra estrecho y húmedo.
- Entorno panorámico envolvente y texturas de piedra.
- Mecánicas de avance, equilibrio, viento, caída y recuperación.
