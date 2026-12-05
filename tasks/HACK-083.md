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
Lease-Until: 1796493781
Updated: 1796479381
Task-Base: fe8a7921e04796fdcb4e82fb3b03d648cbb9b56d
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/85; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/85
Evidence: f14ee440: RED_OK 200!=404; q Verify completo exit0 (96 backend y 16 Pagar); npm build exit0; smoke --affected exit0; smoke producto BOOT_PASS HTTP200 y PRODUCT_PASS; Chromium reduced-motion 1280/390 en Pagar expired/paid/pending y Cobrar pending; design-lint PASS; critic SHIP f14ee44. Autorización humana #524 aplicada, solo db.py agregado a Paths; split/settlement intactos. · red at fe8a792: E   assert 200 == 404
Participants: author dylan-3 (unknown); author dylan-3 (gpt-6.1-sol)
Events: 17
Checkpoints: 4
Sessions: 2
Last-Checkpoint: 1796479362
Progress: 0 commit(s) since the claim · last: fe8a7921 Merge pull request #84 from DylanMCDS/feat/hack-081 (2 hours ago) · 11 uncommitted tracked file(s) · at 1796479138
Progress-Head: fe8a7921/1638365157
Progress-Changed: 1796479138
Task-Tip: f14ee4406c4f51e71bee362d9e9fcc4148398364
