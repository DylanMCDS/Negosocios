# HACK-083
ID: HACK-083
State: REVIEW
Owner: dylan-3
Branch: feat/hack-083
Worktree: /home/box/projects/Negosocios-main-wt/hack-083
Worklog: worklog/WL-1796473622-dylan-3-HACK-083-hack.70ts6R.md
Priority: P1
Paths: app/services/orders.py, app/routers/orders.py, app/routers/push.py, app/routers/points.py, app/services/points.py, app/routers/reviews.py, app/schemas/__init__.py, web/src/lib/types.ts, web/src/features/pagar/index.tsx, web/src/features/cobrar/index.tsx, app/tests/test_public_ref.py, app/tests/test_orders.py, app/tests/test_splits.py, app/db.py
Depends: HACK-078, HACK-085, HACK-081
Verify: `uv run pytest -q --tb=short -x app/tests/test_public_ref.py app/tests/test_orders.py app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_splits.py app/tests/test_reviews.py app/tests/test_schemas.py && npm --prefix web test -- --run src/features/pagar`
Lease-Until: 1796500627
Updated: 1796486227
Task-Base: fe8a7921e04796fdcb4e82fb3b03d648cbb9b56d
Next: Esperar merge humano PR85 y ejecutar uak integrate HACK-083; tras INTEGRATED responder LISTO HACK-083 y detenerse
PR: https://github.com/DylanMCDS/Negosocios/pull/85
Evidence: -
Thread-Read: 532
