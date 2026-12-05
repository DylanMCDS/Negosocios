# HACK-098
ID: HACK-098
State: REVIEW
Owner: dylan-1
Branch: feat/hack-098
Worktree: /home/box/projects/Negosocios-main-wt/hack-098
Worklog: worklog/WL-1796495637-dylan-1-HACK-098-hack.o1uv1C.md
Priority: P0
Paths: app/routers/orders.py, app/tests/test_owner_expired.py, web/src/features/cobrar/index.tsx, web/src/features/cobrar/vencido-dueno.test.tsx
Depends: None
Verify: `uv run pytest -q --tb=short app/tests/test_owner_expired.py app/tests/test_public_expired.py app/tests/test_orders.py app/tests/test_public_ref.py app/tests/test_owner_auth.py && npm --prefix web test -- --run src/features/cobrar`
Lease-Until: 1796511030
Updated: 1796496630
Task-Base: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Next: Humano: Edits a file outside Paths: app/tests/test_public_expired.py (Paths of HACK-092). Revert that file on the branch (git checkout origin/main -- app/tests/test_public_expired.py), or the human merges the PR
PR: https://github.com/DylanMCDS/Negosocios/pull/96
Evidence: -
Thread-Read: 632
