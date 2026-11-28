# HACK-065
ID: HACK-065
State: REVIEW
Owner: dylan-2
Branch: feat/hack-065
Worktree: /Users/dylanmartinezcastillo/Documents/Repositorios/Hackathon/Negosocios-wt/hack-065
Worklog: worklog/WL-1795907513-dylan-2-HACK-065-hack.KxIEyq.md
Priority: P1
Paths: web/src/features/perfil/, web/src/features/explorar/
Depends: HACK-063
Verify: `npm --prefix web test -- --run src/features/perfil src/features/explorar && npm --prefix web run build && bash .uak/bin/design-lint`
Lease-Until: 1795922103
Updated: 1795907703
Task-Base: 55c5b21dd10f6e251edda4a11d12b57abb57ad91
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/62; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/62
Evidence: -
Thread-Read: 385
