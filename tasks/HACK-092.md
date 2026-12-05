# HACK-092
ID: HACK-092
State: CLAIMED
Owner: dylan-1
Branch: feat/hack-092
Worktree: /home/box/projects/Negosocios-main-wt/hack-092
Worklog: worklog/WL-1796490727-dylan-1-HACK-092-hack.o9z6dM.md
Priority: P0
Paths: app/routers/orders.py, app/tests/test_public_expired.py
Depends: None
Verify: `uv run pytest -q --tb=short -x app/tests --deselect app/tests/test_owner_auth.py::test_rosa_allows_order_and_attach_but_not_point_changes`
Lease-Until: 1796493490
Updated: 1796490790
Task-Base: c23a3c97d82c7cc6a2cc22af797889b9c13096c8
Next: rojo de test_public_order_pending_past_expiry_reports_expired sobreescribiendo `get_now` con `app.dependency_overrides`.
PR: -
Evidence: -
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5)
Events: 2
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: c23a3c97 Merge pull request #87 from DylanMCDS/feat/hack-088 (4 minutes ago) · 0 uncommitted tracked file(s) · at 1796490790
Progress-Head: c23a3c97/4294967295
Progress-Changed: 1796490783
Away: 1796490783
