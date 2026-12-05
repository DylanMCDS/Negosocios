# HACK-084
ID: HACK-084
State: REVIEW
Owner: dylan-4
Branch: feat/hack-084
Worktree: /home/box/projects/Negosocios-main-wt/hack-084
Worklog: worklog/WL-1796451732-dylan-4-HACK-084-hack.CVgI14.md
Priority: P1
Paths: app/routers/closing.py, app/routers/recommendations.py, app/tests/test_demo_flag.py
Depends: HACK-074
Verify: `uv run pytest -q --tb=short -x app/tests/test_demo_flag.py app/tests/test_closing.py app/tests/test_recurring.py`
Lease-Until: 1796466331
Updated: 1796451931
Task-Base: 173fbf036310e62b6973c9725fae8b9d8fe61899
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/77; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/77
Evidence: -
Thread-Read: 465
