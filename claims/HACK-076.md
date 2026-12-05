# HACK-076
ID: HACK-076
State: REVIEW
Owner: dylan-1
Branch: feat/hack-076
Worktree: /home/box/projects/Negosocios-main-wt/hack-076
Worklog: worklog/WL-1796453789-dylan-1-HACK-076-hack.G6i7Gj.md
Priority: P0
Paths: web/src/features/cobrar/index.tsx, web/src/lib/api.ts, web/src/lib/api.test.ts, web/src/features/cobrar/cobrar.test.tsx, web/src/features/cobrar/tope.test.tsx
Depends: HACK-075, HACK-005
Verify: `npm --prefix web test -- --run src/features/cobrar src/lib/api.test.ts && ! rg -n '\$20|\$200' web/src`
Lease-Until: 1796477018
Updated: 1796462618
Task-Base: 02e28ebd9bc6d77f1227aacb824bd1031c81f00b
Next: Humano: New file outside Paths: .uak-shots/HACK-076/1280.png. Move it into the task's Paths, or a human adds its dir to Additive-Paths in PROJECT.md (new files there need no reservation)
PR: https://github.com/DylanMCDS/Negosocios/pull/79
Evidence: -
Thread-Read: 479
