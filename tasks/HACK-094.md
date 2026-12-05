# HACK-094
ID: HACK-094
State: REVIEW
Owner: dylan-4
Branch: feat/hack-094
Worktree: /home/box/projects/Negosocios-main-wt/hack-094
Worklog: worklog/WL-1796490761-dylan-4-HACK-094-hack.uWnG3H.md
Priority: P0
Paths: web/src/features/voz/index.tsx, web/src/features/voz/fecha.test.tsx, .uak-shots/HACK-094/
Depends: None
Verify: `npm --prefix web test -- --run src/features/voz`
Lease-Until: 1796505495
Updated: 1796491095
Task-Base: c23a3c97d82c7cc6a2cc22af797889b9c13096c8
Next: uak wait HACK-094 --for approve en ejecución; al aprobar uak merge HACK-094
PR: https://github.com/DylanMCDS/Negosocios/pull/92
Evidence: RED_OK antes del arreglo: 2 aserciones fallidas por fecha UTC. Verify npm --prefix web test -- --run src/features/voz: 21/21. Build y lint exit 0. smoke --affected exit 0. Playwright reduced-motion 1280x720 y 390x844: fecha visible y POST 2026-12-05 a 2026-12-06T02:00Z, API fake; capturas y design-critic SHIP 65d221a en .uak-shots/HACK-094/. · red at c23a3c9: Received:
Participants: author dylan-4 (unknown); author dylan-4 (gpt-6.1-sol); reviewer dylan-1 (claude-sonnet-5-5) approve
Events: 5
Checkpoints: 2
Sessions: 3
Last-Checkpoint: 1796491095
Task-Tip: 65d221a9712cca72357ed4e4db6d091982046159
