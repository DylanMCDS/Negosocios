# HACK-086
ID: HACK-086
State: CLAIMED
Owner: dylan-3
Branch: feat/hack-086
Worktree: /home/box/projects/Negosocios-main-wt/hack-086
Worklog: worklog/WL-1796466791-dylan-3-HACK-086-hack.0XBJsJ.md
Priority: P1
Paths: app/services/bootstrap.py, app/routers/bootstrap.py, app/tests/test_bootstrap.py
Depends: HACK-078, HACK-079
Verify: `uv run pytest -q --tb=short -x app/tests/test_bootstrap.py app/tests/test_points.py`
Lease-Until: 1796469862
Updated: 1796467162
Task-Base: 1fc0541808e5af9173a6ac25f92f841e5be11d44
Next: Apply option: Mantener siembra exigida al arranque; pausar corrección del test legacy fuera de Paths y esperar autorización humana
PR: -
Evidence: -
Thread-Read: 493
