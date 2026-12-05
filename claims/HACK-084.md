# HACK-084
ID: HACK-084
State: CLAIMED
Owner: dylan-4
Branch: feat/hack-084
Worktree: /home/box/projects/Negosocios-main-wt/hack-084
Worklog: worklog/WL-1796451732-dylan-4-HACK-084-hack.CVgI14.md
Priority: P1
Paths: app/routers/closing.py, app/routers/recommendations.py, app/tests/test_demo_flag.py
Depends: HACK-074
Verify: `uv run pytest -q --tb=short -x app/tests/test_demo_flag.py app/tests/test_closing.py app/tests/test_recurring.py`
Lease-Until: 1796454620
Updated: 1796451920
Task-Base: 173fbf036310e62b6973c9725fae8b9d8fe61899
Next: Submit PR for independent review, review offered Claude work while waiting, merge after approval
PR: -
Evidence: -
Thread-Read: 459
