# Decisiones de Dylan (humano responsable) · 2026-12-04 (viernes)

Estas respuestas son FINALES y prevalecen sobre las recomendaciones de DECISIONES-HUMANAS.md y sobre cualquier propuesta.

## FECHA FINAL NUEVA (cambia todo el plan)
- Fecha límite de este trabajo: **domingo 2026-12-06**. Hoy es viernes 2026-12-04 → quedan ~2 días (viernes resto, sábado, domingo). Cualquier plan de "8 días" queda inválido: recorta al núcleo que cabe en 2 días y difiere el resto explícitamente.
- (La fecha oficial del evento en .uak/PROJECT.md es 2026-12-12; la del trabajo es el 06.)

## Respuestas
- **D-01 · Pruebas con dinero real: SÍ.** Cada cobro de prueba ≤ $0.15 MXN (de preferencia $0.01). Tope total de todas las pruebas juntas: $10 MXN. Las hace un humano; ningún agente envía cobros ni push.
- **D-04 · "rosa" para el jurado:** solo pagos pequeños, con los mismos topes que D-01 (≤ $0.15 por cobro). Push permitido dentro de esos topes.
- **D-05 · Orden: PRIMERO arreglar las vulnerabilidades que ya existen** (IDs consecutivos públicos, crear órdenes/push sin auth ni límites, puntos revocables por cualquiera, payout-account abierto, pantallas que mienten), **y DESPUÉS la propuesta.** (Reemplaza la recomendación "integrado".)
- **D-06 · Base efímera en Render:** Dylan cree que sí se borra. **No gastar dinero** (nada de disco persistente ni base de pago). Se asume base efímera: diseñar para que funcione así (siembra determinista, no prometer persistencia, congelar despliegues antes de la demo).
- **D-02 · Pago de más:** como se planteó (informar al negocio; devolución manual por el equipo con folio; el negocio no devuelve).
- **D-03 · Orden vencida:** como se planteó (no se acepta como pagada en el sprint; rechazar push con poco tiempo restante).
- **D-07 · Texto del beneficiario:** como se planteó ("Pagas a <negocio>"; el texto sobre lo que aparece en el banco solo tras verlo en la prueba).
- **D-08 · Pitch: NO considerarlo por ahora.** Ninguna tarea ni criterio debe depender del pitch.
## Segunda tanda (2026-12-04)
- **D-09 · Vigencia del cobro: B.** Se mantiene 600 s; si se vence, el cliente pide un cobro nuevo. No subir a 900 s.
- **D-10 · Topes del push y de importe: la recomendación del coordinador.** Tope duro de $0.15 por cobro EN SERVIDOR para TODOS los negocios durante el sprint (MAX_CHARGE_CENTS=15), más los topes de push por defecto (3/h por número, 30/h por IP, 60/h y 300/día global, negocio nuevo 10 push/día, 5 negocios nuevos/h por IP). Ya no es "pendiente".
- **D-11 · WhatsApp del equipo: SÍ poner el botón** en la tarjeta "Pago de más", leyendo el número de la variable de entorno TEAM_WHATSAPP. El número aún no se ha dado: si la variable está vacía, el botón no se muestra (nunca inventar un número).
- **D-12 · Servicio despierto: default.** Sin ping externo; abrir la URL un minuto antes de usarla.
- **D-13 · Congelar despliegues: domingo 2026-12-06 por la mañana** (autoDeploy: false en render.yaml, autorizado por Dylan).
- **Kit:** la fecha del 06 se registra en .uak/PROJECT.md (la hace el coordinador).
