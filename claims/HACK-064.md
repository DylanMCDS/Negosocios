# HACK-064
ID: HACK-064
State: REVIEW
Owner: dylan-5
Branch: feat/hack-064
Worktree: /Users/dylanmartinezcastillo/Documents/Repositorios/Hackathon/Negosocios-wt/hack-064
Worklog: worklog/WL-1795910247-dylan-5-HACK-064-hack.rXvelt.md
Priority: P2
Paths: web/src/lib/ui/, web/src/features/cobrar/, web/src/features/dividir/, web/src/features/puntos/, web/src/features/cupones/
Depends: HACK-057, HACK-058, HACK-063
Verify: `npm --prefix web test -- --run src/lib src/features/cobrar src/features/dividir src/features/puntos src/features/cupones && npm --prefix web run build && bash .uak/bin/design-lint`
Lease-Until: 1795924952
Updated: 1795910552
Task-Base: 8371846414e02326564c3363b7faca34c390578e
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/68; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/68
Evidence: -
Thread-Read: 404
