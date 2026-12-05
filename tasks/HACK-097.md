# HACK-097
ID: HACK-097
State: REVIEW
Owner: dylan-1
Branch: feat/hack-097
Worktree: /home/box/projects/Negosocios-main-wt/hack-097
Worklog: worklog/WL-1796491433-dylan-1-HACK-097-hack.G1v817.md
Priority: P0
Paths: web/src/features/cobrar/index.tsx, web/src/features/cobrar/vencido.test.tsx, .uak-shots/HACK-097/
Depends: HACK-088
Verify: `npm --prefix web test -- --run src/features/cobrar`
Lease-Until: 1796505976
Updated: 1796491576
Task-Base: 4f8762744ed7baf50840aaa8d5204840433e604a
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/94; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/94
Evidence: npm --prefix web test -- --run src/features/cobrar exit 0 (63 tests); cobro_vencido_dice_que_vencio y fallo_al_crear_conserva_texto_actual verdes; capturas 390/1280 en .uak-shots/HACK-097; design-critic SHIP · red at 4f87627: exit 1 (no assertion line recognized: the reviewer reads the log)
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5); reviewer dylan-3 (gpt-6.1-sol) reject
Events: 4
Checkpoints: 0
Sessions: 2
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: 4f876274 Merge HACK-094 reviewed by dylan-1 (5 minutes ago) · 0 uncommitted tracked file(s) · at 1796491458
Progress-Head: 4f876274/4294967295
Progress-Changed: 1796491445
Away: 1796491445
Task-Tip: 43026f912cd1e17e737475d2ebd821bcd57b77d9
