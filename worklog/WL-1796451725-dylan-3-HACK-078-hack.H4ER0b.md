# worklog/WL-1796451725-dylan-3-HACK-078-hack.H4ER0b.md · HACK-078

## Live summary
- Done: Verify 61 casos verde; suite backend completa verde; ruff verde; ambos smoke verdes; arquitectura GO
- Decision: Revalidar orden tras segundo lock; extender live_until tras respuesta y fallo ambiguo; reloj después del lock
- Why: Regresiones deterministas confirmaron latencia e invalidación entre transacciones
- Failing: Ninguno; crash tras aceptación antes de mapping requiere conciliación
- Commands: q Verify exit0; q uv run pytest -q --tb=short -x app/tests exit0; ruff exit0; smoke --affected exit0; smoke PRODUCT_PASS
- Next: Crear PR, uak done y revisión cruzada

## History
- 1796451725 | CLAIMED | dylan-3 | claim; next: rojo de test_concurrent_pushes_never_exceed_caps (10 hilos, exactamente 1 llamada al Fake). | Harness: unknown | Model: unknown
- 1796451766 | CLAIMED | dylan-3 | heartbeat; lease until 1796454466 | Harness: cursor | Model: gpt-6.1-sol
- 1796452049 | CLAIMED | dylan-3 | pending decision HACK-078-1796452049; option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor; Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno | Harness: cursor | Model: gpt-6.1-sol
- 1796452071 | CLAIMED | dylan-3 | checkpoint; next: Integrar origin/main HACK-075; smoke; revisión independiente y done | Harness: cursor | Model: gpt-6.1-sol
- 1796452732 | CLAIMED | dylan-3 | heartbeat; lease until 1796455432 | Harness: cursor | Model: gpt-6.1-sol
- 1796453746 | CLAIMED | scheduler | deadline decision HACK-078-1796452049; option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor; Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno
- 1796454012 | CLAIMED | dylan-3 | heartbeat; lease until 1796456712 | Harness: cursor | Model: gpt-6.1-sol
- 1796454101 | CLAIMED | dylan-3 | checkpoint; next: Crear PR, uak done y revisión cruzada | Harness: cursor | Model: gpt-6.1-sol
