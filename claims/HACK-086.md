# HACK-086
ID: HACK-086
State: REVIEW
Owner: dylan-3
Branch: feat/hack-086
Worktree: /home/box/projects/Negosocios-main-wt/hack-086
Worklog: worklog/WL-1796466791-dylan-3-HACK-086-hack.0XBJsJ.md
Priority: P1
Paths: app/services/bootstrap.py, app/routers/bootstrap.py, app/tests/test_bootstrap.py
Depends: HACK-078, HACK-079
Verify: `uv run pytest -q --tb=short -x app/tests/test_bootstrap.py app/tests/test_points.py`
Lease-Until: 1796486804
Updated: 1796472404
Task-Base: 1fc0541808e5af9173a6ac25f92f841e5be11d44
Next: Humano: Edits a file outside Paths: app/tests/test_points_custom.py (Paths of HACK-045). Revert that file on the branch (git checkout origin/main -- app/tests/test_points_custom.py), or the human merges the PR
PR: https://github.com/DylanMCDS/Negosocios/pull/82
Evidence: -
Thread-Read: 500
