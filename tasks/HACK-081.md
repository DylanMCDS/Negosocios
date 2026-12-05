# HACK-081
ID: HACK-081
State: INTEGRATED
Owner: dylan-1
Branch: feat/hack-081
Worktree: /home/box/projects/Negosocios-main-wt/hack-081
Worklog: worklog/WL-1796471966-dylan-1-HACK-081-hack.aiij6a.md
Priority: P1
Paths: app/routers/closing.py, app/routers/payout_accounts.py, app/routers/splits.py, app/routers/points.py, app/tests/test_route_surface.py
Depends: HACK-079, HACK-080, HACK-082, HACK-084
Verify: `uv run pytest -q --tb=short -x app/tests/test_route_surface.py app/tests/test_closing.py app/tests/test_splits.py app/tests/test_points.py app/tests/test_payout_accounts.py`
Lease-Until: 0
Updated: 1796473609
Task-Base: 716d75316f012ec6b8b631f2fc4438f83c367722
Next: Integrated in main: fe8a7921e04796fdcb4e82fb3b03d648cbb9b56d; claim next P0
PR: https://github.com/DylanMCDS/Negosocios/pull/84
Evidence: Verify (pytest route_surface/closing/splits/points/payout_accounts) exit 0; suite completa app/tests exit 0; 6 tests de criterios verdes · red at 716d753: E   AssertionError: entradas de la lista sin ruta: ['POST /api/alliances', 'POST /api/alliances/{alliance_id}/accept', '
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5); reviewer dylan-2 (claude-sonnet-5-5) approve; merged-by dylan-1 (claude-sonnet-5-5); integrated-by dylan (gpt-6.1-sol)
Events: 7
Checkpoints: 0
Sessions: 3
Last-Checkpoint: 0
Progress: 1 commit(s) since the claim · last: 4199f6cc HACK-081: cierre, settlement, split y pending-orders exigen dueño; 404 uniforme en rutas por orden; test de su · 0 uncommitted tracked file(s) · at 1796473569
Progress-Head: 4199f6cc/4294967295
Progress-Changed: 1796473569
Away: 1796471984
Task-Tip: 4199f6cc60f31112334a6d5330a02e9af4edf8b2
Integration-Proof: ancestry
Merge-Commit: fe8a7921e04796fdcb4e82fb3b03d648cbb9b56d
Reviewer: dylan-2
