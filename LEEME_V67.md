# Basgiath v67 — Fin del primer año

## Instalación
- ZIP de actualización: primero copiar la carpeta **Basgiath_v66_2** a una carpeta nueva **Basgiath_v67**. Extraer el ZIP directamente dentro de la copia; aceptar sobrescribir `index.html` y `js/correspondencia-v66.js`. No eliminar otros archivos.
- ZIP completo: extraer directamente en una carpeta vacía; `index.html`, `assets/`, `js/` quedan en la raíz.
- Abrir PowerShell en la carpeta y ejecutar `py -m http.server 8000 --bind 0.0.0.0`. Si hay otro servidor en el puerto 8000, detenerlo primero con Ctrl+C.
- Juego: http://localhost:8000/
- Prueba directa de la escena final: http://localhost:8000/?escena=21
- Enlace desde la correspondencia: http://localhost:8000/?escena=19

## Alcance
Nueva escena 21. 14 composiciones narrativas en 2 formatos (28 imágenes); insignia de cuatro puntas; cuatro músicas y seis efectos aportados. El resto de la historia, Trilla, certificado, audio y voces aprobados permanecen intactos. Solo se cambia la carga del módulo en index.html y se elimina la pantalla provisional «Continuará» cuando la nueva escena está disponible. No se realiza el doblaje integral en esta versión.

El texto exacto del anverso de la carta procede de `assets/regreso/v66/letter-side-1.webp`. Se proyectó sobre los cuatro fondos 12/13; no se reescribió la carta. El reverso continúa disponible en la escena de lectura anterior. La mano y pluma permanecen integradas en la imagen final, sin animación independiente. La insignia aparece durante el ascenso y en el uniforme visible de la amiga durante la celebración.

El guion completo aprobado originalmente no pudo recuperarse literalmente. `GUION_V67.txt` documenta la reconstrucción implementada; revisar diálogos antes del doblaje. La frase de Vaerath «Te lo dije desde el principio, humana. Yo no me equivoco.» y el cierre «FIN DEL PRIMER AÑO» se conservaron.

Consultar `PRUEBAS_V67.md` para alcance de pruebas y limitaciones. Los niveles de sonido son valores iniciales: deben comprobarse de oído en el dispositivo final.
