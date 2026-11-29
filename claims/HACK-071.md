# HACK-071
ID: HACK-071
State: CLAIMED
Owner: dylan-5
Branch: feat/hack-071
Worktree: /Users/dylanmartinezcastillo/Documents/Repositorios/Hackathon/Negosocios-wt/hack-071
Worklog: worklog/WL-1795912301-dylan-5-HACK-071-hack.SuWROv.md
Priority: P1
Paths: web/src/features/cobrar/, web/src/features/dividir/
Depends: HACK-066
Verify: `npm --prefix web test -- --run src/features/cobrar src/features/dividir && npm --prefix web run build && bash .uak/bin/design-lint`
Lease-Until: 1795915059
Updated: 1795912359
Task-Base: 535ec193ab28b2a79555942b517f1904f38f6e6e
Next: test rojo de `dividir_amounts_always_show_two_decimals` con $1 en 2 partes.
PR: -
Evidence: -
Thread-Read: 410
