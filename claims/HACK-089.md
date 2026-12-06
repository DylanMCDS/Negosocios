# HACK-089
ID: HACK-089
State: REVIEW
Owner: dylan-1
Branch: feat/hack-089
Worktree: /home/box/projects/Negosocios-main-wt/hack-089
Worklog: worklog/WL-1796571162-dylan-1-HACK-089-hack.5IddOy.md
Priority: P0
Paths: render.yaml, docs/PEY.md, docs/RIESGOS-JURADO.md
Depends: HACK-075, HACK-082
Verify: `curl -s https://negosocios.onrender.com/api/health/limits | grep -q '"max_charge_cents":15'`
Lease-Until: 1796587143
Updated: 1796572743
Task-Base: 2d611bb6e8a3532ef22e75d24b71c5c9b5ebda73
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/99; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/99
Evidence: -
Thread-Read: 572
