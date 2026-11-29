# HACK-072
ID: HACK-072
State: REVIEW
Owner: dylan-1
Branch: feat/hack-072
Worktree: /Users/dylanmartinezcastillo/Documents/Repositorios/Hackathon/Negosocios-wt/hack-072
Worklog: worklog/WL-1795914380-dylan-1-HACK-072-hack.7rq1UC.md
Priority: P1
Paths: web/src/App.tsx, web/src/lib/ui/NavBar.tsx, web/src/index.css
Depends: HACK-070
Verify: `npm --prefix web test -- --run src/lib src/test src/App && npm --prefix web run build && bash .uak/bin/design-lint`
Lease-Until: 1795929110
Updated: 1795914710
Task-Base: 9456ad0cf7e779973f1a1417ae709edb81af32de
Next: Humano: New file outside Paths: web/src/App.route.test.tsx. Move it into the task's Paths, or a human adds its dir to Additive-Paths in PROJECT.md (new files there need no reservation)
PR: https://github.com/DylanMCDS/Negosocios/pull/71
Evidence: -
Thread-Read: 419
