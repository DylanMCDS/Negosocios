# HACK-085
ID: HACK-085
State: REVIEW
Owner: dylan-2
Branch: feat/hack-085
Worktree: /home/box/projects/Negosocios-main-wt/hack-085
Worklog: worklog/WL-1796450823-dylan-2-HACK-085-hack.iGcnAy.md
Priority: P0
Paths: web/src/App.tsx, web/src/App.route.test.tsx, web/src/features/pagar/, web/src/features/puntos/, web/src/features/perfil/, web/src/features/cupones/
Depends: HACK-005
Verify: `npm --prefix web test -- --run src/features/pagar src/features/puntos src/App.route.test.tsx && ! rg -n 'ningún cargo|Recibe:|NFC' web/src/features/pagar web/src/App.tsx --glob '!*.test.tsx'`
Lease-Until: 1796465786
Updated: 1796451386
Task-Base: fe7be54a3d1b34a35e1ad8ca828362c3664fd01f
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/74; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/74
Evidence: -
Thread-Read: 448
