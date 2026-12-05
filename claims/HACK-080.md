# HACK-080
ID: HACK-080
State: REVIEW
Owner: dylan-1
Branch: feat/hack-080
Worktree: /home/box/projects/Negosocios-main-wt/hack-080
Worklog: worklog/WL-1796466784-dylan-1-HACK-080-hack.mYNk1d.md
Priority: P0
Paths: app/routers/payout_accounts.py, app/routers/profile.py, app/routers/network.py, app/tests/test_owner_routes.py
Depends: HACK-079
Verify: `uv run pytest -q --tb=short -x app/tests/test_owner_routes.py app/tests/test_payout_accounts.py app/tests/test_profile.py app/tests/test_profile_rosa.py app/tests/test_network.py`
Lease-Until: 1796481347
Updated: 1796466947
Task-Base: 1fc0541808e5af9173a6ac25f92f841e5be11d44
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/81; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/81
Evidence: -
Thread-Read: 489
