# worklog/WL-1796462647-dylan-1-HACK-079-hack.XaZDFB.md · HACK-079

## Live summary
- Done: backend owner_auth + tests verdes
- Decision: find_business excluye owner_key_hash (orders.py de HACK-006 ya integrada)
- Why: SELECT * filtraba el hash al modelo Business
- Failing: ninguno
- Commands: uv run pytest -q app/tests
- Next: frontend: proteger.test.tsx rojo, aviso en cobrar, credentials same-origin, mensajes 401/403/409/429/404

## History
- 1796462647 | CLAIMED | dylan-1 | claim; next: rojo de test_points_require_owner_when_hash_set. | Harness: unknown | Model: unknown
- 1796462661 | CLAIMED | dylan-1 | heartbeat; lease until 1796465361 | Harness: claude-code | Model: claude-sonnet-5-5
- 1796462805 | CLAIMED | dylan-1 | checkpoint; next: frontend: proteger.test.tsx rojo, aviso en cobrar, credentials same-origin, mensajes 401/403/409/429/404 | Harness: claude-code | Model: claude-sonnet-5-5
