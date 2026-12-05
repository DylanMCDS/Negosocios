# HACK-083
ID: HACK-083
State: INTEGRATED
Owner: dylan-3
Branch: feat/hack-083
Worktree: /home/box/projects/Negosocios-main-wt/hack-083
Worklog: worklog/WL-1796473622-dylan-3-HACK-083-hack.70ts6R.md
Priority: P1
Paths: app/services/orders.py, app/routers/orders.py, app/routers/push.py, app/routers/points.py, app/services/points.py, app/routers/reviews.py, app/schemas/__init__.py, web/src/lib/types.ts, web/src/features/pagar/index.tsx, web/src/features/cobrar/index.tsx, app/tests/test_public_ref.py, app/tests/test_orders.py, app/tests/test_splits.py, app/db.py
Depends: HACK-078, HACK-085, HACK-081
Verify: `uv run pytest -q --tb=short -x app/tests/test_public_ref.py app/tests/test_orders.py app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_splits.py app/tests/test_reviews.py app/tests/test_schemas.py && npm --prefix web test -- --run src/features/pagar`
Lease-Until: 0
Updated: 1796486296
Task-Base: fe8a7921e04796fdcb4e82fb3b03d648cbb9b56d
Next: Integrated in main: 8842c45a8e1ca4b6e895c780c6a12a510d322240; claim next P0
PR: https://github.com/DylanMCDS/Negosocios/pull/85
Evidence: d24f6cdd push PR85; q pytest Verify exit0 (96 backend); Verify completo exit0 (pytest+16 Pagar); 77 tests Cobrar/Pagar exit0; build exit0; smoke producto BOOT_PASS200/PRODUCT_PASS; smoke affected exit0; design-lint PASS; browser recovery RED antes y RECOVERY_PASS después; SHIP d24f6cd actual. · red at fe8a792: E   assert 200 == 404
Participants: author dylan-3 (unknown); author dylan-3 (gpt-6.1-sol); reviewer dylan-2 (claude-sonnet-5-5) reject; reviewer dylan-2 (claude-sonnet-5-5) approve; merged-by dylan-3 (gpt-6.1-sol); integrated-by dylan (gpt-6.1-sol)
Events: 30
Checkpoints: 7
Sessions: 3
Last-Checkpoint: 1796486227
Progress: 3 commit(s) since the claim · last: d24f6cdd fix: restore pending charges by public reference without losing owner IDs (56 minutes ago) · 0 uncommitted tracked file(s) · at 1796486170
Progress-Head: d24f6cdd/4294967295
Progress-Changed: 1796482917
Task-Tip: d24f6cddd292f14938216e7abb328bc8546005fc
Integration-Proof: ancestry
Merge-Commit: 8842c45a8e1ca4b6e895c780c6a12a510d322240
Reviewer: dylan-2
