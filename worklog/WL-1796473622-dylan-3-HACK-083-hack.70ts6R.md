# worklog/WL-1796473622-dylan-3-HACK-083-hack.70ts6R.md · HACK-083

## Live summary
- Done: Rojo 200!=404 registrado; implementado lookup público, push/reviews, proyección mínima y referencias frontend
- Decision: Scope pendiente para db/split/settlement; NULL conserva compatibilidad legacy
- Why: No tocar archivos fuera de Paths sin autorización; schema migration necesita init_db
- Failing: Pendiente conectar migración; se corrigió fallback de código en fixtures legacy tras 2 fallos distintos
- Commands: uak red HACK-083 RED_OK; test_schemas 6 passed; npm pagar 14 passed 2 failed antes de fallback
- Next: Esperar autorización de Paths mientras se verifica frontend y contratos

## History
- 1796473622 | CLAIMED | dylan-3 | claim; next: rojo de test_numeric_id_without_owner_is_404. | Harness: unknown | Model: unknown
- 1796473645 | CLAIMED | dylan-3 | heartbeat; lease until 1796476345 | Harness: cursor | Model: gpt-6.1-sol
- 1796473721 | CLAIMED | dylan-3 | pending decision HACK-083-1796473721; option: Migración en init_db y control uniforme en rutas split/settlement; Why: Acceptance exige backfill antiguo y compatibilidad NULL; esas rutas también reciben ID y están fuera de Paths | Harness: cursor | Model: gpt-6.1-sol
- 1796473932 | CLAIMED | dylan-3 | checkpoint; next: Esperar autorización de Paths mientras se verifica frontend y contratos | Harness: cursor | Model: gpt-6.1-sol
