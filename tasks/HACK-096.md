# HACK-096
ID: HACK-096
State: CLAIMED
Owner: dylan-2
Branch: feat/hack-096
Worktree: /home/box/projects/Negosocios-main-wt/hack-096
Worklog: worklog/WL-1796490712-dylan-2-HACK-096-hack.OkUKm4.md
Priority: P0
Paths: docs/DEMO.md, docs/SUBMISSION.md, app/tests/test_owner_auth.py
Depends: None
Verify: `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py && ! grep -n 'cobro de \$1.00\|Teclear \$1.00\|por ejemplo \$1.00' docs/DEMO.md docs/SUBMISSION.md`
Lease-Until: 1796493412
Updated: 1796490712
Task-Base: c23a3c97d82c7cc6a2cc22af797889b9c13096c8
Next: cambiar la línea 178 y los tres textos de docs.
PR: -
Evidence: -
Participants: author dylan-2 (unknown)
Events: 1
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: c23a3c97 Merge pull request #87 from DylanMCDS/feat/hack-088 (3 minutes ago) · 0 uncommitted tracked file(s) · at 1796490778
Progress-Head: c23a3c97/4294967295
Progress-Changed: 1796490778
Away: 1796490778
