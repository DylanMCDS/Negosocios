# HACK-092
ID: HACK-092
State: REVIEW
Owner: dylan-1
Branch: feat/hack-092
Worktree: /home/box/projects/Negosocios-main-wt/hack-092
Worklog: worklog/WL-1796490727-dylan-1-HACK-092-hack.o9z6dM.md
Priority: P0
Paths: app/routers/orders.py, app/tests/test_public_expired.py
Depends: None
Verify: `uv run pytest -q --tb=short -x app/tests --deselect app/tests/test_owner_auth.py::test_rosa_allows_order_and_attach_but_not_point_changes`
Lease-Until: 1796505261
Updated: 1796490861
Task-Base: c23a3c97d82c7cc6a2cc22af797889b9c13096c8
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/91; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/91
Evidence: -
Thread-Read: 0
