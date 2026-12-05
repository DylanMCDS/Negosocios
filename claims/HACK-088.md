# HACK-088
ID: HACK-088
State: REVIEW
Owner: dylan-4
Branch: feat/hack-088
Worktree: /home/box/projects/Negosocios-main-wt/hack-088
Worklog: worklog/WL-1796486333-dylan-4-HACK-088-hack.Y5gAOZ.md
Priority: P2
Paths: app/services/reconciliation.py, app/routers/closing.py, web/src/features/cobrar/index.tsx, web/src/features/cierre/, app/tests/test_overpayment.py
Depends: HACK-081, HACK-083
Verify: `uv run pytest -q --tb=short -x app/tests/test_overpayment.py app/tests/test_payments_real_payload.py && npm --prefix web test -- --run src/features/cobrar src/features/cierre`
Lease-Until: 1796504625
Updated: 1796490225
Task-Base: 8842c45a8e1ca4b6e895c780c6a12a510d322240
Next: Esperar merge humano PR87; uak integrate HACK-088 y finalizar LISTO HACK-088
PR: https://github.com/DylanMCDS/Negosocios/pull/87
Evidence: -
Thread-Read: 563
