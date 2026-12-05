# HACK-075
ID: HACK-075
State: REVIEW
Owner: dylan-1
Branch: feat/hack-075
Worktree: /home/box/projects/Negosocios-main-wt/hack-075
Worklog: worklog/WL-1796451720-dylan-1-HACK-075-hack.srgGXZ.md
Priority: P0
Paths: app/schemas/__init__.py, app/services/pey.py, app/main.py, render.yaml, app/routers/orders.py, app/tests/test_max_charge.py, app/tests/test_health.py
Depends: HACK-074
Verify: `uv run pytest -q --tb=short -x app/tests/test_max_charge.py app/tests/test_pey_amounts.py app/tests/test_orders.py app/tests/test_pey.py app/tests/test_health.py`
Lease-Until: 1796466274
Updated: 1796451874
Task-Base: 173fbf036310e62b6973c9725fae8b9d8fe61899
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/76; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/76
Evidence: -
Thread-Read: 457
