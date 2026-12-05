# HACK-076
ID: HACK-076
State: INTEGRATED
Owner: dylan-1
Branch: feat/hack-076
Worktree: /home/box/projects/Negosocios-main-wt/hack-076
Worklog: worklog/WL-1796453789-dylan-1-HACK-076-hack.G6i7Gj.md
Priority: P0
Paths: web/src/features/cobrar/index.tsx, web/src/lib/api.ts, web/src/lib/api.test.ts, web/src/features/cobrar/cobrar.test.tsx, web/src/features/cobrar/tope.test.tsx
Depends: HACK-075, HACK-005
Verify: `npm --prefix web test -- --run src/features/cobrar src/lib/api.test.ts && ! rg -n '\$20|\$200' web/src`
Lease-Until: 0
Updated: 1796462631
Task-Base: 02e28ebd9bc6d77f1227aacb824bd1031c81f00b
Next: Integrated in main: 99acac1cafa78bf73905df53a9505ae1ee41c8b5; claim next P0
PR: https://github.com/DylanMCDS/Negosocios/pull/79
Evidence: Verify exit 0; .uak-shots/HACK-076 (1280x720, 390x844, reduced motion) + critic.txt SHIP · red at 02e28eb: AssertionError: expected '422 Unprocessable Entity' to be 'En esta demo solo se puede cobrar has…' // Object.is equali
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5); reviewer dylan-4 (gpt-6.1-sol) reject; reviewer dylan-2 (claude-sonnet-5-5) approve; merged-by dylan-1 (claude-sonnet-5-5); integrated-by dylan (gpt-6.1-sol)
Events: 14
Checkpoints: 0
Sessions: 4
Last-Checkpoint: 0
Progress: 3 commit(s) since the claim · last: 755f829d HACK-076: capturas 1280/390 y design-critic SHIP (49 minutes ago) · 0 uncommitted tracked file(s) · at 1796462618
Progress-Head: 755f829d/4294967295
Progress-Changed: 1796460929
Away: 1796453812
Task-Tip: 755f829d6d74acd0f30f34ec1c66a20dac514c09
Integration-Proof: ancestry
Merge-Commit: 99acac1cafa78bf73905df53a9505ae1ee41c8b5
Reviewer: dylan-2
