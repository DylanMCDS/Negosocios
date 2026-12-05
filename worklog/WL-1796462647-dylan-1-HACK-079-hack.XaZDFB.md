# worklog/WL-1796462647-dylan-1-HACK-079-hack.XaZDFB.md · HACK-079

## Live summary
- Done: Claim created; implementation pending
- Decision: Own branch and worktree
- Why: Parallel work without touching the main checkout
- Failing: No validation run yet
- Commands: `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_orders.py app/tests/test_businesses_multi.py && npm --prefix web test -- --run src/features/cobrar src/lib`
- Next: rojo de test_points_require_owner_when_hash_set.

## History
- 1796462647 | CLAIMED | dylan-1 | claim; next: rojo de test_points_require_owner_when_hash_set. | Harness: unknown | Model: unknown
- 1796462661 | CLAIMED | dylan-1 | heartbeat; lease until 1796465361 | Harness: claude-code | Model: claude-sonnet-5-5
