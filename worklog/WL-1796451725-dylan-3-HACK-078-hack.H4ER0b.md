# worklog/WL-1796451725-dylan-3-HACK-078-hack.H4ER0b.md · HACK-078

## Live summary
- Done: RED_OK concurrencia assert10==1; RED_OK latencia; Verify exit0 (61 casos); suite app/tests exit0; ruff exit0; smoke --affected exit0; smoke PRODUCT_PASS; arquitectura GO; 18 conductas cubiertas, sin activar push · existing tests changed with a human's approval (dylan) · red at e32a3ec: E   AssertionError: assert {'sent': True...ast4': '5678'} == {'already_sen...nds_left': 30}
- Decision: Revalidar orden tras segundo lock; extender live_until tras respuesta y fallo ambiguo; reloj después del lock
- Why: Regresiones deterministas confirmaron latencia e invalidación entre transacciones
- Failing: Ninguno; crash tras aceptación antes de mapping requiere conciliación
- Commands: q Verify exit0; q uv run pytest -q --tb=short -x app/tests exit0; ruff exit0; smoke --affected exit0; smoke PRODUCT_PASS
- Next: Integrated in main: c6819ad718f38faf658b200a0edb919dedfe18a9

## History
- 1796451725 | CLAIMED | dylan-3 | claim; next: rojo de test_concurrent_pushes_never_exceed_caps (10 hilos, exactamente 1 llamada al Fake). | Harness: unknown | Model: unknown
- 1796451766 | CLAIMED | dylan-3 | heartbeat; lease until 1796454466 | Harness: cursor | Model: gpt-6.1-sol
- 1796452049 | CLAIMED | dylan-3 | pending decision HACK-078-1796452049; option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor; Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno | Harness: cursor | Model: gpt-6.1-sol
- 1796452071 | CLAIMED | dylan-3 | checkpoint; next: Integrar origin/main HACK-075; smoke; revisión independiente y done | Harness: cursor | Model: gpt-6.1-sol
- 1796452732 | CLAIMED | dylan-3 | heartbeat; lease until 1796455432 | Harness: cursor | Model: gpt-6.1-sol
- 1796453746 | CLAIMED | scheduler | deadline decision HACK-078-1796452049; option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor; Why: TTL coincide con create_push; aceptación excluye 404/409/422 de cubos y conserva idempotencia del concepto interno
- 1796454012 | CLAIMED | dylan-3 | heartbeat; lease until 1796456712 | Harness: cursor | Model: gpt-6.1-sol
- 1796454101 | CLAIMED | dylan-3 | checkpoint; next: Crear PR, uak done y revisión cruzada | Harness: cursor | Model: gpt-6.1-sol
- 1796454128 | REVIEW | dylan-3 | done; PR https://github.com/DylanMCDS/Negosocios/pull/78; evidence: RED_OK concurrencia assert10==1; RED_OK latencia; Verify exit0 (61 casos); suite app/tests exit0; ruff exit0; smoke --affected exit0; smoke PRODUCT_PASS; arquitectura GO; 18 conductas cubiertas, sin activar push · existing tests changed with a human's approval (dylan) · red at e32a3ec: E   AssertionError: assert {'sent': True...ast4': '5678'} == {'already_sen...nds_left': 30}; reviewer: - | Harness: cursor | Model: gpt-6.1-sol
- 1796454275 | REVIEW | dylan-1 | review; approve; SHA b47f8b1c82db73270cd05cdbfe668d36393c6c5b; reviewer dylan-1 | Harness: claude-code | Model: claude-sonnet-5-5
- 1796454307 | REVIEW | dylan-3 | heartbeat; lease until 1796468707 | Harness: cursor | Model: gpt-6.1-sol
- 1796454330 | INTEGRATED | dylan-3 | merge; smoke and Verify PASS (smoke: full); commit c6819ad718f38faf658b200a0edb919dedfe18a9; reviewer dylan-1 | Harness: cursor | Model: gpt-6.1-sol
