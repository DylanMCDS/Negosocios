# HACK-098
ID: HACK-098
State: CLAIMED
Owner: dylan-1
Branch: feat/hack-098
Worktree: /home/box/projects/Negosocios-main-wt/hack-098
Worklog: worklog/WL-1796495637-dylan-1-HACK-098-hack.o1uv1C.md
Priority: P0
Paths: app/routers/orders.py, app/tests/test_owner_expired.py, web/src/features/cobrar/index.tsx, web/src/features/cobrar/vencido-dueno.test.tsx
Depends: None
Verify: `uv run pytest -q --tb=short app/tests/test_owner_expired.py app/tests/test_public_expired.py app/tests/test_orders.py app/tests/test_public_ref.py app/tests/test_owner_auth.py && npm --prefix web test -- --run src/features/cobrar`
Lease-Until: 1796498361
Updated: 1796495661
Task-Base: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Next: rojo de owner_sees_expired_after_expires_at con TestClient, cookie de dueño y get_now sobreescrito.
PR: -
Evidence: -
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5)
Events: 2
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: 08b6cb7b Merge HACK-097 reviewed by dylan-2 (42 minutes ago) · 0 uncommitted tracked file(s) · at 1796495661
Progress-Head: 08b6cb7b/4294967295
Progress-Changed: 1796495647
Away: 1796495647
