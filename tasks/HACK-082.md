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
Lease-Until: 1796470777
Updated: 1796468077
Task-Base: 053a6d1d13175fc3e3200ae7d5866a9c018d090f
Next: rojo de test_mode_pey_rejected_by_default con monkeypatch.delenv("PEY_DIRECT_PAYOUT_ENABLED").
PR: -
Evidence: -
Participants: author dylan-1 (unknown)
Events: 1
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
