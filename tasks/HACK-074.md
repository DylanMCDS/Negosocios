# HACK-074
ID: HACK-074
State: CLAIMED
Owner: dylan-1
Branch: feat/hack-074
Worktree: /home/box/projects/Negosocios-main-wt/hack-074
Worklog: worklog/WL-1796450810-dylan-1-HACK-074-hack.NbRCeQ.md
Priority: P0
Paths: app/config.py, app/routers/push.py, app/tests/conftest.py, app/tests/test_push_switch.py, docs/propuestas/
Depends: None
Verify: `uv run pytest -q --tb=short -x app/tests/test_push_switch.py app/tests/test_push.py && test -s docs/propuestas/PROPUESTA-v6.md`
Lease-Until: 1796453510
Updated: 1796450810
Task-Base: fe7be54a3d1b34a35e1ad8ca828362c3664fd01f
Next: copiar los dos .md a docs/propuestas/ y escribir test_push_disabled_by_default_returns_503 (con monkeypatch.delenv("PUSH_ENABLED")) en rojo.
PR: -
Evidence: -
Participants: author dylan-1 (unknown)
Events: 1
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
