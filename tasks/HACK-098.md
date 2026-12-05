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
Lease-Until: 1796499315
Updated: 1796496615
Task-Base: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Next: esperar respuesta human, luego uak done
PR: -
Evidence: -
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5)
Events: 4
Checkpoints: 1
Sessions: 1
Last-Checkpoint: 1796495710
Progress: 1 commit(s) since the claim · last: 038ce93f fix(orders): el dueño ve 'expired' al vencer la orden (HACK-098) (15 minutes ago) · 1 uncommitted tracked file(s) · at 1796496615
Progress-Head: 038ce93f/1179871321
Progress-Changed: 1796496615
Away: 1796495647
