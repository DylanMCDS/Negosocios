# HACK-097
ID: HACK-097
State: INTEGRATED
Owner: dylan-1
Branch: feat/hack-097
Worktree: /home/box/projects/Negosocios-main-wt/hack-097
Worklog: worklog/WL-1796491433-dylan-1-HACK-097-hack.G1v817.md
Priority: P0
Paths: web/src/features/cobrar/index.tsx, web/src/features/cobrar/vencido.test.tsx, .uak-shots/HACK-097/
Depends: HACK-088
Verify: `npm --prefix web test -- --run src/features/cobrar`
Lease-Until: 0
Updated: 1796493118
Task-Base: 4f8762744ed7baf50840aaa8d5204840433e604a
Next: Integrated in main: 08b6cb7be1434e8e782b644ea8876486378e2b3e
PR: https://github.com/DylanMCDS/Negosocios/pull/94
Evidence: npm --prefix web test -- --run src/features/cobrar exit 0 (63 tests); capturas 390/1280 con aviso visible; design-critic SHIP efdee0e · red at 4f87627: exit 1 (no assertion line recognized: the reviewer reads the log)
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5); reviewer dylan-3 (gpt-6.1-sol) reject; reviewer dylan-4 (gpt-6.1-sol) reject; reviewer dylan-2 (claude-sonnet-5-5) approve; merged-by dylan-1 (claude-sonnet-5-5)
Events: 11
Checkpoints: 1
Sessions: 4
Last-Checkpoint: 1796492289
Progress: 4 commit(s) since the claim · last: 2afd67fb HACK-097: design-critic SHIP sobre el UI actual (efdee0e) (12 minutes ago) · 0 uncommitted tracked file(s) · at 1796493014
Progress-Head: 2afd67fb/4294967295
Progress-Changed: 1796493014
Away: 1796491445
Task-Tip: 2afd67fb11577492464c58a14f0a8120020cd2e8
Merge-Commit: 08b6cb7be1434e8e782b644ea8876486378e2b3e
Reviewer: dylan-2
Integration-Proof: ancestry
Smoke: full
