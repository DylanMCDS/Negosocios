# worklog/WL-1796451725-dylan-3-HACK-078-hack.H4ER0b.md · HACK-078

## Live summary
- Done: Claim created; implementation pending
- Decision: Own branch and worktree
- Why: Parallel work without touching the main checkout
- Failing: No validation run yet
- Commands: `uv run pytest -q --tb=short -x app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_push_switch.py app/tests/test_orders.py`
- Next: rojo de test_concurrent_pushes_never_exceed_caps (10 hilos, exactamente 1 llamada al Fake).

## History
- 1796451725 | CLAIMED | dylan-3 | claim; next: rojo de test_concurrent_pushes_never_exceed_caps (10 hilos, exactamente 1 llamada al Fake). | Harness: unknown | Model: unknown
- 1796451766 | CLAIMED | dylan-3 | heartbeat; lease until 1796454466 | Harness: cursor | Model: gpt-6.1-sol
- 1796452049 | CLAIMED | dylan-3 | pending decision HACK-078-1796452049; option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor; Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno | Harness: cursor | Model: gpt-6.1-sol
