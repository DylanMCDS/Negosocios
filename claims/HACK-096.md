# HACK-096
ID: HACK-096
State: REVIEW
Owner: dylan-2
Branch: feat/hack-096
Worktree: /home/box/projects/Negosocios-main-wt/hack-096
Worklog: worklog/WL-1796490712-dylan-2-HACK-096-hack.OkUKm4.md
Priority: P0
Paths: docs/DEMO.md, docs/SUBMISSION.md, app/tests/test_owner_auth.py
Depends: None
Verify: `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py && ! grep -n 'cobro de \$1.00\|Teclear \$1.00\|por ejemplo \$1.00' docs/DEMO.md docs/SUBMISSION.md`
Lease-Until: 1796505849
Updated: 1796491449
Task-Base: c23a3c97d82c7cc6a2cc22af797889b9c13096c8
Next: Another agent reviews https://github.com/DylanMCDS/Negosocios/pull/90; run .uak/bin/smoke
PR: https://github.com/DylanMCDS/Negosocios/pull/90
Evidence: -
Thread-Read: 589
