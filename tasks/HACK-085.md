# HACK-085
ID: HACK-085
State: CLAIMED
Owner: dylan-2
Branch: feat/hack-085
Worktree: /home/box/projects/Negosocios-main-wt/hack-085
Worklog: worklog/WL-1796450823-dylan-2-HACK-085-hack.iGcnAy.md
Priority: P0
Paths: web/src/App.tsx, web/src/App.route.test.tsx, web/src/features/pagar/, web/src/features/puntos/, web/src/features/perfil/, web/src/features/cupones/
Depends: HACK-005
Verify: `npm --prefix web test -- --run src/features/pagar src/features/puntos src/App.route.test.tsx && ! rg -n 'ningún cargo|Recibe:|NFC' web/src/features/pagar web/src/App.tsx --glob '!*.test.tsx'`
Lease-Until: 1796453523
Updated: 1796450823
Task-Base: fe7be54a3d1b34a35e1ad8ca828362c3664fd01f
Next: rojo de app_oculta_menu_en_pagar_perfil_y_puntos_con_token.
PR: -
Evidence: -
Participants: author dylan-2 (unknown)
Events: 1
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
