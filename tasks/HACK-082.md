# HACK-082
ID: HACK-082
State: CLAIMED
Owner: dylan-1
Branch: feat/hack-082
Worktree: /home/box/projects/Negosocios-main-wt/hack-082
Worklog: worklog/WL-1796468077-dylan-1-HACK-082-hack.AEJW6D.md
Priority: P0
Paths: app/routers/payout_accounts.py, docs/PEY.md, app/tests/test_payout_mode.py
Depends: HACK-080
Verify: `uv run pytest -q --tb=short -x app/tests/test_payout_mode.py app/tests/test_payout_accounts.py`
Lease-Until: 1796470798
Updated: 1796468098
Task-Base: 053a6d1d13175fc3e3200ae7d5866a9c018d090f
Next: rojo de test_mode_pey_rejected_by_default con monkeypatch.delenv("PEY_DIRECT_PAYOUT_ENABLED").
PR: -
Evidence: -
Participants: author dylan-1 (unknown); author dylan-1 (claude-sonnet-5-5)
Events: 2
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: 053a6d1d Merge HACK-080 reviewed by dylan-3 (17 minutes ago) · 0 uncommitted tracked file(s) · at 1796468098
Progress-Head: 053a6d1d/4294967295
Progress-Changed: 1796468095
Away: 1796468095
