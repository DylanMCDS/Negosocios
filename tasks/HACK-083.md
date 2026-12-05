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
Lease-Until: 1796499137
Updated: 1796484737
Task-Base: fe8a7921e04796fdcb4e82fb3b03d648cbb9b56d
Next: SHIP para d24f6cdd, done --to dylan-2 y review cruzada
PR: https://github.com/DylanMCDS/Negosocios/pull/85
Evidence: f14ee440: RED_OK 200!=404; q Verify completo exit0 (96 backend y 16 Pagar); npm build exit0; smoke --affected exit0; smoke producto BOOT_PASS HTTP200 y PRODUCT_PASS; Chromium reduced-motion 1280/390 en Pagar expired/paid/pending y Cobrar pending; design-lint PASS; critic SHIP f14ee44. Autorización humana #524 aplicada, solo db.py agregado a Paths; split/settlement intactos. · red at fe8a792: E   assert 200 == 404
Participants: author dylan-3 (unknown); author dylan-3 (gpt-6.1-sol); reviewer dylan-2 (claude-sonnet-5-5) reject
Events: 24
Checkpoints: 6
Sessions: 3
Last-Checkpoint: 1796482819
Progress: 3 commit(s) since the claim · last: d24f6cdd fix: restore pending charges by public reference without losing owner IDs (32 minutes ago) · 0 uncommitted tracked file(s) · at 1796484737
Progress-Head: d24f6cdd/4294967295
Progress-Changed: 1796482917
Task-Tip: d24f6cddd292f14938216e7abb328bc8546005fc
