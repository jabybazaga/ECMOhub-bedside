# LázaroFlow · app de parada cardiaca

© 2026 Luis Javier Pérez Bazaga. Misma licencia que el resto del repositorio. `vendor/qrcode.js` es de Kazuhiko Arase (MIT).

| Fichero | Qué es |
|---|---|
| `config.js` | Teléfono del equipo de parada y dirección pública. **Lo único que cambia de un hospital a otro.** |
| `protocolo.js` | Motor: tiempos, dosis, energías, qué toca ahora, informe. Probado en `tests/parada.test.js`. |
| `contenido.js` | Textos de los pasos y de la guía de consulta. |
| `app.js`, `estilos.css`, `index.html` | Pantallas. |
| `qr.html` | Genera un cartel A4 con QR por ubicación (`?u=Planta 5`). |
| `service-worker.js` | Funcionamiento sin conexión. **Sube `VERSION` con cada cambio.** |

## De dónde sale cada cifra

Contrastado el 02/01/2027 con el texto de las *European Resuscitation Council Guidelines 2025* (Resuscitation 2025;215 Supl. 1): soporte vital avanzado del adulto (110769), pediátrico (110767), circunstancias especiales (110753) y resumen ejecutivo (110770).

No salen de ahí:

- Criterios orientativos de ECPR: protocolo ECMO del CHUB.
- Peso por edad: fórmulas clásicas, (meses + 9) / 2 y (años + 4) × 2. La guía pide preguntar a la familia o medir la longitud.
- Glucemia por encima de 180 mg/dl: documento de diseño. La guía remite al protocolo habitual de cada centro.
- Presentaciones de las ampollas (amiodarona 150 mg/3 ml, adrenalina 1 mg/1 ml), cristaloide del adulto 500 ml y magnesio 2 g: práctica habitual. Comprobar con farmacia.

Pendiente: validación por la comisión de RCP del hospital.

## Datos

Todo se guarda en el móvil de quien registra. No hay servidor, ni cuentas, ni envío. La app pide no escribir nombre ni número de historia.
