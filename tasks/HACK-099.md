# HACK-099
ID: HACK-099
State: CLAIMED
Owner: dylan-3
Branch: feat/hack-099
Worktree: /home/box/projects/Negosocios-main-wt/hack-099
Worklog: worklog/WL-1796495656-dylan-3-HACK-099-hack.nTbhvm.md
Priority: P0
Paths: app/services/push_guard.py, app/config.py, app/services/owner_auth.py, app/tests/test_client_ip_proxy.py, app/tests/test_push_guard.py
Depends: None
Verify: `uv run pytest -q --tb=short app/tests/test_client_ip_proxy.py app/tests/test_push_guard.py app/tests/test_owner_auth.py app/tests/test_push.py app/tests/test_businesses_multi.py`
Lease-Until: 1796498356
Updated: 1796495656
Task-Base: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Next: rojo de signup_sixth_from_same_client_behind_rotating_proxy_is_429 con TestClient(client=(ip_distinta, ...)) y X-Forwarded-For fijo.
PR: -
Evidence: -
Participants: author dylan-3 (unknown)
Events: 1
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
