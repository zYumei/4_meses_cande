# Basgiath v66.1 — Correcciones de correspondencia y lectura

Base: v66 (o v65.5 con paquete acumulativo).
- Reparación localizada del pergamino alrededor del lacre PC/móvil; se conservan contorno y diseño.
- Paso a 1B inmediatamente después de «Sí, soy yo.»; «Te estuve buscando.»
- 11 muestras WAV originales de síntesis granular de papel/cera, sin barridos de látigo; reproducción ligada al progreso de cada acción, con ganancia por el mezclador existente.
- Carta completa exactamente como fue aportada en conversación, compuesta gráficamente en dos caras de una sola hoja; texto sobre plano de escritorio; lectura ampliable, giro y regreso. `letter-text.json` conserva el texto original, con HTML accesible equivalente.
- 16 intervenciones posteriores a la lectura, incluida la frase aprobada de Vaerath «Conozco esa sensación, Cande. Ninguna distancia resulta soportable cuando lo único que deseás es estar junto a quien elegiste.»
- Animación de doblar la hoja en sus dos pliegues, introducirla y cerrar el sobre personal; cierre provisional «Continuará», evento `basgiath:escena7-completa` para el gran final futuro.
- Escenas previas: ningún archivo previo de lógica, audio global ni recurso fue modificado. `index.html` solamente cambia la versión de caché del CSS y JS de correspondencia.
- Pruebas: Node --check correcto. Chromium aislado, viewport 1440×810 y 390×844: recorrido de 70 entradas y lectura de ambas caras, zoom, regreso, diálogos, guardado y cierre; probado con movimiento reducido y duración normal. Sin errores JS ni avisos de recursos en las pruebas completadas. La navegación HTTP del proyecto completo está bloqueada por el entorno; se cargaron archivos reales en memoria con un adaptador de Flow y audio existente. No fue posible audicionar los WAV como una persona ni verificar el rendimiento del proyecto completo en el servidor del usuario; se requiere prueba local. Los sonidos son sintetizados específicamente, no grabaciones reales de Foley.
- Extraer actualización sobre copia de v66, respetando estructura raíz. Si solo tenés v65.5, usar paquete acumulativo.
