# HACK-079
ID: HACK-079
State: REVIEW
Owner: dylan-1
Branch: feat/hack-079
Worktree: /home/box/projects/Negosocios-main-wt/hack-079
Worklog: worklog/WL-1796462647-dylan-1-HACK-079-hack.XaZDFB.md
Priority: P0
Paths: app/services/owner_auth.py, app/routers/businesses.py, app/routers/points.py, app/routers/orders.py, web/src/lib/api.ts, web/src/lib/business.ts, web/src/features/cobrar/index.tsx, web/src/features/cobrar/proteger.test.tsx, app/tests/test_owner_auth.py
Depends: HACK-074, HACK-076, HACK-005
Verify: `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_orders.py app/tests/test_businesses_multi.py && npm --prefix web test -- --run src/features/cobrar src/lib`
Lease-Until: 1796481160
Updated: 1796466760
Task-Base: 99acac1cafa78bf73905df53a9505ae1ee41c8b5
Next: Humano: New file outside Paths: .uak-shots/HACK-079/1280.png. Move it into the task's Paths, or a human adds its dir to Additive-Paths in PROJECT.md (new files there need no reservation)
PR: https://github.com/DylanMCDS/Negosocios/pull/80
Evidence: -
Thread-Read: 486
