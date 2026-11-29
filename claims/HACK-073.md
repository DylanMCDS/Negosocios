# HACK-073
ID: HACK-073
State: REVIEW
Owner: dylan-5
Branch: feat/hack-073
Worktree: /Users/dylanmartinezcastillo/Documents/Repositorios/Hackathon/Negosocios-wt/hack-073
Worklog: worklog/WL-1795914390-dylan-5-HACK-073-hack.Ql68eS.md
Priority: P1
Paths: web/src/features/cobrar/, web/src/features/dividir/
Depends: HACK-071
Verify: `npm --prefix web test -- --run src/features/cobrar src/features/dividir && npm --prefix web run build && bash .uak/bin/design-lint`
Lease-Until: 1795929815
Updated: 1795915415
Task-Base: 9456ad0cf7e779973f1a1417ae709edb81af32de
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/72; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/72
Evidence: -
Thread-Read: 420
