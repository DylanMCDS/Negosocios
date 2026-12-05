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
Lease-Until: 1796454473
Updated: 1796451773
Task-Base: 173fbf036310e62b6973c9725fae8b9d8fe61899
Next: rojo de test_demo_seed_disabled_by_default con monkeypatch.delenv("DEMO_ENDPOINTS_ENABLED").
PR: -
Evidence: -
Participants: author dylan-4 (unknown); author dylan-4 (gpt-6.1-sol)
Events: 2
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
Progress: 0 commit(s) since the claim · last: 173fbf03 Merge HACK-074 reviewed by dylan-4 (88 seconds ago) · 0 uncommitted tracked file(s) · at 1796451773
Progress-Head: 173fbf03/4294967295
Progress-Changed: 1796451773
