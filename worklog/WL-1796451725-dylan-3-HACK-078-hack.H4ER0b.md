# worklog/WL-1796451725-dylan-3-HACK-078-hack.H4ER0b.md · HACK-078

## Live summary
- Done: 18 conductas más carreras entre órdenes y webhook temprano; Verify verde
- Decision: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor
- Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno
- Failing: Ninguno en Verify; smoke pendiente
- Commands: uak red: assert 10 == 1; q uv run pytest -q --tb=short -x app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_push_switch.py app/tests/test_orders.py: exit0
- Next: Apply option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor

## History
- 1796451725 | CLAIMED | dylan-3 | claim; next: rojo de test_concurrent_pushes_never_exceed_caps (10 hilos, exactamente 1 llamada al Fake). | Harness: unknown | Model: unknown
- 1796451766 | CLAIMED | dylan-3 | heartbeat; lease until 1796454466 | Harness: cursor | Model: gpt-6.1-sol
- 1796452049 | CLAIMED | dylan-3 | pending decision HACK-078-1796452049; option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor; Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno | Harness: cursor | Model: gpt-6.1-sol
- 1796452071 | CLAIMED | dylan-3 | checkpoint; next: Integrar origin/main HACK-075; smoke; revisión independiente y done | Harness: cursor | Model: gpt-6.1-sol
- 1796452732 | CLAIMED | dylan-3 | heartbeat; lease until 1796455432 | Harness: cursor | Model: gpt-6.1-sol
- 1796453746 | CLAIMED | scheduler | deadline decision HACK-078-1796452049; option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor; Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno
- 1796454012 | CLAIMED | dylan-3 | heartbeat; lease until 1796456712 | Harness: cursor | Model: gpt-6.1-sol
