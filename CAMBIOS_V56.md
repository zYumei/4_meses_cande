# Basgiath v56 — parche de terreno (candidato técnico)
Base exacta: v55 AerialRocks, comprobada por SHA-256 en los cuatro archivos de código reemplazados.
- Nuevo material: Ground037 dominante en las superficies planas, máscara basada en la normal de la malla y cobertura del valle, sin veto por el antiguo peso de roca. Senderos más estrechos; conserva agua, huellas y montañas.
- Atlas existente: corrección cromática de los dos tiles por separado para recuperar verde natural, sin alterar normal ni roughness. Conserva detalle fotográfico.
- Hierba geométrica: grupo vacío, rechazo de grass en el dispersor, sin cargar el GLTF de pasto. No se agregan matas.
- El apoyo de patas stance55 y el cálculo renderedGround de la v55 se preservan exactamente; no se ha verificado que su resultado visual sea satisfactorio.
- Aerial Rocks, terreno geométrico, personajes, diálogo, cámara, vuelo, certificado y demás recursos permanecen intactos.
- Nueva identificación V56 en HTML y comprobación del identificador exportado por el renderer. Puerto recomendado 8056 y ruta de prueba exclusiva test-trilla-v56.html.
- Validación: sintaxis Node, generación de atlas y comprobación de integridad en base de prueba parcial. No se ha ejecutado WebGL ni validado visualmente el proyecto completo.
