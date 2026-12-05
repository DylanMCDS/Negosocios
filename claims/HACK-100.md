# HACK-100
ID: HACK-100
State: REVIEW
Owner: dylan-2
Branch: feat/hack-100
Worktree: /home/box/projects/Negosocios-main-wt/hack-100
Worklog: worklog/WL-1796495898-dylan-2-HACK-100-hack.weyZcu.md
Priority: P0
Paths: app/routers/profile.py, app/routers/network.py, app/services/owner_auth.py, app/routers/splits.py, app/routers/payout_accounts.py, app/tests/test_rosa_readonly.py, app/tests/test_profile_rosa.py, app/tests/test_network.py
Depends: None
Verify: `uv run pytest -q --tb=short app/tests/test_rosa_readonly.py app/tests/test_profile_rosa.py app/tests/test_owner_routes.py app/tests/test_owner_auth.py app/tests/test_splits.py app/tests/test_payout_accounts.py app/tests/test_network.py app/tests/test_profile.py`
Lease-Until: 1796511637
Updated: 1796497237
Task-Base: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/98; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/98
Evidence: -
Thread-Read: 638
