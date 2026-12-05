# HACK-099
ID: HACK-099
State: REVIEW
Owner: dylan-3
Branch: feat/hack-099
Worktree: /home/box/projects/Negosocios-main-wt/hack-099
Worklog: worklog/WL-1796495656-dylan-3-HACK-099-hack.nTbhvm.md
Priority: P0
Paths: app/services/push_guard.py, app/config.py, Dockerfile, app/tests/test_client_ip_proxy.py, app/tests/test_push_guard.py
Depends: None
Verify: `uv run pytest -q --tb=short app/tests/test_client_ip_proxy.py app/tests/test_push_guard.py app/tests/test_owner_auth.py app/tests/test_push.py app/tests/test_businesses_multi.py`
Lease-Until: 1796511302
Updated: 1796496902
Task-Base: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Next: Apply option: Mantener el helper existente sin editar hasta autorización explícita de la línea 53; implementación lista y smoke verde
PR: https://github.com/DylanMCDS/Negosocios/pull/97
Evidence: -
Thread-Read: 628
