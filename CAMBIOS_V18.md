# Cambios v18 — Introducción móvil del Parapeto

## Problema corregido
En teléfonos, la introducción utilizaba la panorámica horizontal dentro de una franja de aproximadamente 26–31% de la altura. La imagen se mostraba con `object-fit: contain`, dejando grandes áreas negras y separando visualmente la portada, el título, la narración y el botón.

## Implementación
- Se conserva la panorámica horizontal original para escritorio.
- Se incorpora una composición vertical optimizada para teléfonos (`assets/parapet-intro-mobile.webp`, 941 × 1672 px), con las dos fortalezas, el puente y el abismo dentro del encuadre vertical.
- En móvil, la imagen alternativa cubre toda la sección con `object-fit: cover`; no se deforma ni se limita a una franja superior.
- Se añade una viñeta gradual para mantener legibles el encabezado y la narración sin ocultar todo el paisaje.
- El texto se presenta en un panel translúcido, con desplazamiento interno solo en pantallas de poca altura.
- El botón «Comenzar el cruce» queda separado del texto y dentro del área segura inferior del teléfono.
- La animación de cámara es muy sutil y respeta `prefers-reduced-motion` de la hoja existente.
- Se actualizó el identificador de caché de `styles.css` a v18.

## Alcance
No se modificaron la escena inicial de Basgiath, los diálogos, el botón de entrada al Parapeto ni el motor 3D jugable.
