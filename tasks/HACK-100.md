# HACK-100
ID: HACK-100
State: CLAIMED
Owner: dylan-2
Branch: feat/hack-100
Worktree: /home/box/projects/Negosocios-main-wt/hack-100
Worklog: worklog/WL-1796495898-dylan-2-HACK-100-hack.weyZcu.md
Priority: P0
Paths: app/routers/profile.py, app/routers/network.py, app/services/owner_auth.py, app/routers/splits.py, app/routers/payout_accounts.py, app/tests/test_rosa_readonly.py, app/tests/test_profile_rosa.py, app/tests/test_network.py
Depends: None
Verify: `uv run pytest -q --tb=short app/tests/test_rosa_readonly.py app/tests/test_profile_rosa.py app/tests/test_owner_routes.py app/tests/test_owner_auth.py app/tests/test_splits.py app/tests/test_payout_accounts.py app/tests/test_network.py app/tests/test_profile.py`
Lease-Until: 1796499863
Updated: 1796497163
Task-Base: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Next: esperar uak allow --tests para test_network.py:118 (rows[1]); luego uak done HACK-100
PR: -
Evidence: -
Participants: author dylan-2 (unknown); author dylan-2 (claude-sonnet-5-5)
Events: 5
Checkpoints: 1
Sessions: 1
Last-Checkpoint: 1796496472
Progress: 1 commit(s) since the claim · last: adda1b40 HACK-100: rosa solo lectura en perfil/red; settlement y split de rosa responden 404 como id inexistente (17 min · 1 uncommitted tracked file(s) · at 1796497163
Progress-Head: adda1b40/2082073114
Progress-Changed: 1796497163
Away: 1796495909
