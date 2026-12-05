# HACK-081
ID: HACK-081
State: CLAIMED
Owner: dylan-1
Branch: feat/hack-081
Worktree: /home/box/projects/Negosocios-main-wt/hack-081
Worklog: worklog/WL-1796471966-dylan-1-HACK-081-hack.aiij6a.md
Priority: P1
Paths: app/routers/closing.py, app/routers/payout_accounts.py, app/routers/splits.py, app/routers/points.py, app/tests/test_route_surface.py
Depends: HACK-079, HACK-080, HACK-082, HACK-084
Verify: `uv run pytest -q --tb=short -x app/tests/test_route_surface.py app/tests/test_closing.py app/tests/test_splits.py app/tests/test_points.py app/tests/test_payout_accounts.py`
Lease-Until: 1796474693
Updated: 1796471993
Task-Base: 716d75316f012ec6b8b631f2fc4438f83c367722
Next: rojo de test_write_route_surface_is_owner_or_allowlisted.
PR: -
Evidence: -
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5)
Events: 2
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: 716d7531 Merge HACK-082 reviewed by dylan-2 (35 minutes ago) · 0 uncommitted tracked file(s) · at 1796471993
Progress-Head: 716d7531/4294967295
Progress-Changed: 1796471984
Away: 1796471984
