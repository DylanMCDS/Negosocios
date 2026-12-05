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
Evidence: Verify (pytest 5 archivos + vitest cobrar) exit 0; owner expired/pending/paid, public sin cambio, test_public_expired:85 invertido (autorizado), frontend cobrar_dueno_muestra_vencido · existing tests changed with a human's approval (dylan) · red at 08b6cb7: E   AssertionError: assert 'pending' == 'expired'
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5); reviewer dylan-3 (gpt-6.1-sol) approve; merged-by dylan-1 (claude-sonnet-5-5)
Events: 7
Checkpoints: 1
Sessions: 2
Last-Checkpoint: 1796495710
Progress: 1 commit(s) since the claim · last: 038ce93f fix(orders): el dueño ve 'expired' al vencer la orden (HACK-098) (15 minutes ago) · 1 uncommitted tracked file(s) · at 1796496615
Progress-Head: 038ce93f/1179871321
Progress-Changed: 1796496615
Away: 1796495647
Task-Tip: 8c7e1458cee568cb1048b6ed1c30efc25eb4350d
