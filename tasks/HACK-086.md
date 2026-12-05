# HACK-086
ID: HACK-086
State: REVIEW
Owner: dylan-3
Branch: feat/hack-086
Worktree: /home/box/projects/Negosocios-main-wt/hack-086
Worklog: worklog/WL-1796466791-dylan-3-HACK-086-hack.0XBJsJ.md
Priority: P1
Paths: app/services/bootstrap.py, app/routers/bootstrap.py, app/tests/test_bootstrap.py
Depends: HACK-078, HACK-079
Verify: `uv run pytest -q --tb=short -x app/tests/test_bootstrap.py app/tests/test_points.py`
Lease-Until: 1796486804
Updated: 1796472404
Task-Base: 1fc0541808e5af9173a6ac25f92f841e5be11d44
Next: Humano: Edits a file outside Paths: app/tests/test_points_custom.py (Paths of HACK-045). Revert that file on the branch (git checkout origin/main -- app/tests/test_points_custom.py), or the human merges the PR
PR: https://github.com/DylanMCDS/Negosocios/pull/82
Evidence: Task Verify exit 0; full app/tests 327 passed; smoke --affected exit 0, secret scan 684 archivos. Puntos rosa-caja/rosa-mesa-1/rosa-mesa-2 estables, siembra idempotente, revocación 403 y /p resuelve. Fixture legacy corregido antes del startup con las mismas aserciones y autorización humana --tests #499; archivo fuera de Paths incluido según instrucción de Dylan, requiere merge humano. Conserva nombre fixture existente. · existing tests changed with a human's approval (dylan) · red at 1fc0541: E   AssertionError: assert {} == {'rosa-caja':..., 'assigned')}
Participants: author dylan-3 (unknown); author dylan-3 (gpt-6.1-sol); reviewer dylan-2 (claude-sonnet-5-5) approve; merged-by dylan-3 (gpt-6.1-sol)
Events: 18
Checkpoints: 4
Sessions: 2
Last-Checkpoint: 1796472404
Progress: 4 commit(s) since the claim · last: 5e67d1ae Merge remote-tracking branch 'origin/main' into feat/hack-086 (64 minutes ago) · 1 uncommitted tracked file(s) · at 1796472333
Progress-Head: 5e67d1ae/2737786596
Progress-Changed: 1796472333
Task-Tip: 10808054aa4fc7ccc10a2d9279022178bf8721c4
