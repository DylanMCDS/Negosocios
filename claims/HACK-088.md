# HACK-088
ID: HACK-088
State: CLAIMED
Owner: dylan-4
Branch: feat/hack-088
Worktree: /home/box/projects/Negosocios-main-wt/hack-088
Worklog: worklog/WL-1796486333-dylan-4-HACK-088-hack.Y5gAOZ.md
Priority: P2
Paths: app/services/reconciliation.py, app/routers/closing.py, web/src/features/cobrar/index.tsx, web/src/features/cierre/, app/tests/test_overpayment.py
Depends: HACK-081, HACK-083
Verify: `uv run pytest -q --tb=short -x app/tests/test_overpayment.py app/tests/test_payments_real_payload.py && npm --prefix web test -- --run src/features/cobrar src/features/cierre`
Lease-Until: 1796491136
Updated: 1796488436
Task-Base: 8842c45a8e1ca4b6e895c780c6a12a510d322240
Next: Esperar critic; git add -f shots, commit push, uak done HACK-088 --pr https://github.com/DylanMCDS/Negosocios/pull/87; uak wait approve; uak merge
PR: -
Evidence: -
Thread-Read: 537
