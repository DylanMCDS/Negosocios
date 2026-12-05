# HACK-081
ID: HACK-081
State: REVIEW
Owner: dylan-1
Branch: feat/hack-081
Worktree: /home/box/projects/Negosocios-main-wt/hack-081
Worklog: worklog/WL-1796471966-dylan-1-HACK-081-hack.aiij6a.md
Priority: P1
Paths: app/routers/closing.py, app/routers/payout_accounts.py, app/routers/splits.py, app/routers/points.py, app/tests/test_route_surface.py
Depends: HACK-079, HACK-080, HACK-082, HACK-084
Verify: `uv run pytest -q --tb=short -x app/tests/test_route_surface.py app/tests/test_closing.py app/tests/test_splits.py app/tests/test_points.py app/tests/test_payout_accounts.py`
Lease-Until: 1796486496
Updated: 1796472096
Task-Base: 716d75316f012ec6b8b631f2fc4438f83c367722
Next: Humano: Edits a file outside Paths: app/services/owner_auth.py (Paths of HACK-079). Revert that file on the branch (git checkout origin/main -- app/services/owner_auth.py), or the human merges the PR
PR: https://github.com/DylanMCDS/Negosocios/pull/84
Evidence: -
Thread-Read: 508
