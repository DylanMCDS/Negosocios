# HACK-082
ID: HACK-082
State: REVIEW
Owner: dylan-1
Branch: feat/hack-082
Worktree: /home/box/projects/Negosocios-main-wt/hack-082
Worklog: worklog/WL-1796468077-dylan-1-HACK-082-hack.AEJW6D.md
Priority: P0
Paths: app/routers/payout_accounts.py, docs/PEY.md, app/tests/test_payout_mode.py
Depends: HACK-080
Verify: `uv run pytest -q --tb=short -x app/tests/test_payout_mode.py app/tests/test_payout_accounts.py`
Lease-Until: 1796484228
Updated: 1796469828
Task-Base: 053a6d1d13175fc3e3200ae7d5866a9c018d090f
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/83; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/83
Evidence: -
Thread-Read: 0
