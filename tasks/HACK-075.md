# HACK-075
ID: HACK-075
State: CLAIMED
Owner: dylan-1
Branch: feat/hack-075
Worktree: /home/box/projects/Negosocios-main-wt/hack-075
Worklog: worklog/WL-1796451720-dylan-1-HACK-075-hack.srgGXZ.md
Priority: P0
Paths: app/schemas/__init__.py, app/services/pey.py, app/main.py, render.yaml, app/routers/orders.py, app/tests/test_max_charge.py, app/tests/test_health.py
Depends: HACK-074
Verify: `uv run pytest -q --tb=short -x app/tests/test_max_charge.py app/tests/test_pey_amounts.py app/tests/test_orders.py app/tests/test_pey.py app/tests/test_health.py`
Lease-Until: 1796454470
Updated: 1796451770
Task-Base: 173fbf036310e62b6973c9725fae8b9d8fe61899
Next: rojo de test_order_above_cap_returns_422 con setenv MAX_CHARGE_CENTS=15 y amount_cents=16.
PR: -
Evidence: -
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5)
Events: 2
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: 173fbf03 Merge HACK-074 reviewed by dylan-4 (84 seconds ago) · 0 uncommitted tracked file(s) · at 1796451770
Progress-Head: 173fbf03/4294967295
Progress-Changed: 1796451759
Away: 1796451759
