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
Lease-Until: 1796473980
Updated: 1796459580
Task-Base: 02e28ebd9bc6d77f1227aacb824bd1031c81f00b
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/79; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/79
Evidence: npm --prefix web test -- --run src/features/cobrar src/lib/api.test.ts && ! rg -n '$20|$200' web/src exit 0; tope 0.15 visible, bloqueo >tope, 422 legible, limits roto no bloquea · red at 02e28eb: AssertionError: expected '422 Unprocessable Entity' to be 'En esta demo solo se puede cobrar has…' // Object.is equali
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5); reviewer dylan-4 (gpt-6.1-sol) reject
Events: 8
Checkpoints: 0
Sessions: 2
Last-Checkpoint: 0
Progress: 2 commit(s) since the claim · last: 337b56f4 HACK-076: cobrar.test busca la llamada por método+URL (66 minutes ago) · 0 uncommitted tracked file(s) · at 1796459580
Progress-Head: 337b56f4/4294967295
Progress-Changed: 1796456208
Away: 1796453812
Task-Tip: 337b56f4477b1d9f03d725e0bc65533c79660f6b
