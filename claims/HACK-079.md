# HACK-079
ID: HACK-079
State: CLAIMED
Owner: dylan-1
Branch: feat/hack-079
Worktree: /home/box/projects/Negosocios-main-wt/hack-079
Worklog: worklog/WL-1796462647-dylan-1-HACK-079-hack.XaZDFB.md
Priority: P0
Paths: app/services/owner_auth.py, app/routers/businesses.py, app/routers/points.py, app/routers/orders.py, web/src/lib/api.ts, web/src/lib/business.ts, web/src/features/cobrar/index.tsx, web/src/features/cobrar/proteger.test.tsx, app/tests/test_owner_auth.py
Depends: HACK-074, HACK-076, HACK-005
Verify: `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_orders.py app/tests/test_businesses_multi.py && npm --prefix web test -- --run src/features/cobrar src/lib`
Lease-Until: 1796465505
Updated: 1796462805
Task-Base: 99acac1cafa78bf73905df53a9505ae1ee41c8b5
Next: frontend: proteger.test.tsx rojo, aviso en cobrar, credentials same-origin, mensajes 401/403/409/429/404
PR: -
Evidence: -
Thread-Read: 468
