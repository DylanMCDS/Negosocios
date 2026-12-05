# worklog/WL-1796473622-dylan-3-HACK-083-hack.70ts6R.md · HACK-083

## Live summary
- Done: Frontend build, 16 tests Pagar, 6 schema tests, design-lint y Chromium 1280/390 reduced motion verdes; capturas .uak-shots/HACK-083
- Decision: Esperar scope #519: db.py, routers/splits.py, routers/payout_accounts.py
- Why: Acceptance requiere init_db antes de insertar fixtures NULL y 404 uniforme en todas las rutas numéricas
- Failing: Scope pendiente #519/#521: app/db.py para conectar migrate_public_refs en init_db; routers/splits.py y payout_accounts.py para cierre uniforme. Verify: sqlite3.OperationalError: table orders has no column named public_ref. Rojo RED_OK, frontend 16 tests y schema 6 tests verdes; migración aislada 1 passed. No commit/push de backend incompleto.
- Commands: npm --prefix web run build; npm --prefix web test -- --run src/features/pagar; uv run pytest -q app/tests/test_schemas.py; python3 /tmp/hack083-browser.py; design-lint
- Next: Al autorizar Paths conectar init_db a migrate_public_refs, proteger split/settlement, correr Verify y smoke, commit push done review merge

## History
- 1796473622 | CLAIMED | dylan-3 | claim; next: rojo de test_numeric_id_without_owner_is_404. | Harness: unknown | Model: unknown
- 1796473645 | CLAIMED | dylan-3 | heartbeat; lease until 1796476345 | Harness: cursor | Model: gpt-6.1-sol
- 1796473721 | CLAIMED | dylan-3 | pending decision HACK-083-1796473721; option: Migración en init_db y control uniforme en rutas split/settlement; Why: Acceptance exige backfill antiguo y compatibilidad NULL; esas rutas también reciben ID y están fuera de Paths | Harness: cursor | Model: gpt-6.1-sol
- 1796473932 | CLAIMED | dylan-3 | checkpoint; next: Esperar autorización de Paths mientras se verifica frontend y contratos | Harness: cursor | Model: gpt-6.1-sol
- 1796474044 | CLAIMED | dylan-3 | checkpoint; next: Al autorizar Paths conectar init_db a migrate_public_refs, proteger split/settlement, correr Verify y smoke, commit push done review merge | Harness: cursor | Model: gpt-6.1-sol
- 1796474115 | CLAIMED | dylan-3 | heartbeat; lease until 1796476815 | Harness: cursor | Model: gpt-6.1-sol
- 1796474168 | BLOCKED | dylan-3 | Scope pendiente #519/#521: app/db.py para conectar migrate_public_refs en init_db; routers/splits.py y payout_accounts.py para cierre uniforme. Verify: sqlite3.OperationalError: table orders has no column named public_ref. Rojo RED_OK, frontend 16 tests y schema 6 tests verdes; migración aislada 1 passed. No commit/push de backend incompleto. | Harness: cursor | Model: gpt-6.1-sol
- 1796475719 | BLOCKED | dylan-3 | heartbeat; lease until 1796478419 | Harness: cursor | Model: gpt-6.1-sol
- 1796474168 | BLOCKED | dylan-3 | Scope pendiente #519/#521: app/db.py para conectar migrate_public_refs en init_db; routers/splits.py y payout_accounts.py para cierre uniforme. Verify: sqlite3.OperationalError: table orders has no column named public_ref. Rojo RED_OK, frontend 16 tests y schema 6 tests verdes; migración aislada 1 passed. No commit/push de backend incompleto. | Harness: cursor | Model: gpt-6.1-sol
- 1796475777 | BLOCKED | dylan | pending decision HACK-083-1796475777; option: Ampliar Paths solo con app/db.py; no splits.py ni payout_accounts.py; Why: Voto 2-1 de 3 revisores (B): db.py necesario para ejecutar migrate_public_refs en init_db (Verify falla sin columna public_ref); splits.py y payout_accounts.py ya usan owner_auth.guard_order de HACK-081 con 404 uniforme, no se amplían rutas de dinero. Si el test exige cambio ahi (demo_open), pedir de nuevo con archivo:linea. | Harness: cursor | Model: gpt-6.1-sol
- 1796476140 | CLAIMED | dylan-3 | Dylan autoriza app/db.py; migración conectada, split/settlement intactos | Harness: cursor | Model: gpt-6.1-sol
- 1796476231 | CLAIMED | dylan-3 | pending decision HACK-083-1796476231; option: Corregir prueba nueva test_public_ref.py:71 a igualdad existente/desconocido por endpoint conservando 404; Why: Dylan excluye cambios split/settlement; prueba exige texto global innecesario, HACK-081 ya devuelve mensaje uniforme por ruta. Reproducción enviada en #524. | Harness: cursor | Model: gpt-6.1-sol
- 1796479131 | CLAIMED | dylan-3 | Dylan autoriza ajuste #524; retomo Verify y smoke | Harness: cursor | Model: gpt-6.1-sol
- 1796479138 | CLAIMED | dylan-3 | heartbeat; lease until 1796481838 | Harness: cursor | Model: gpt-6.1-sol
