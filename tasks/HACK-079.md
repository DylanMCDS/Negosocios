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
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5)
Events: 3
Checkpoints: 1
Sessions: 1
Last-Checkpoint: 1796462805
Progress: 0 commit(s) since the claim · last: 99acac1c Merge pull request #79 from DylanMCDS/feat/hack-076 (33 seconds ago) · 0 uncommitted tracked file(s) · at 1796462661
Progress-Head: 99acac1c/4294967295
Progress-Changed: 1796462657
Away: 1796462657
