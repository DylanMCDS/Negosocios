# worklog/WL-1796473622-dylan-3-HACK-083-hack.70ts6R.md · HACK-083

## Live summary
- Done: Claim created; implementation pending
- Decision: Own branch and worktree
- Why: Parallel work without touching the main checkout
- Failing: No validation run yet
- Commands: `uv run pytest -q --tb=short -x app/tests/test_public_ref.py app/tests/test_orders.py app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_splits.py app/tests/test_reviews.py app/tests/test_schemas.py && npm --prefix web test -- --run src/features/pagar`
- Next: rojo de test_numeric_id_without_owner_is_404.

## History
- 1796473622 | CLAIMED | dylan-3 | claim; next: rojo de test_numeric_id_without_owner_is_404. | Harness: unknown | Model: unknown
- 1796473645 | CLAIMED | dylan-3 | heartbeat; lease until 1796476345 | Harness: cursor | Model: gpt-6.1-sol
- 1796473721 | CLAIMED | dylan-3 | pending decision HACK-083-1796473721; option: Migración en init_db y control uniforme en rutas split/settlement; Why: Acceptance exige backfill antiguo y compatibilidad NULL; esas rutas también reciben ID y están fuera de Paths | Harness: cursor | Model: gpt-6.1-sol
