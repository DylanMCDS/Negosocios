# worklog/WL-1796451732-dylan-4-HACK-084-hack.CVgI14.md · HACK-084

## Live summary
- Done: Claim created; implementation pending
- Decision: Own branch and worktree
- Why: Parallel work without touching the main checkout
- Failing: No validation run yet
- Commands: `uv run pytest -q --tb=short -x app/tests/test_demo_flag.py app/tests/test_closing.py app/tests/test_recurring.py`
- Next: rojo de test_demo_seed_disabled_by_default con monkeypatch.delenv("DEMO_ENDPOINTS_ENABLED").

## History
- 1796451732 | CLAIMED | dylan-4 | claim; next: rojo de test_demo_seed_disabled_by_default con monkeypatch.delenv("DEMO_ENDPOINTS_ENABLED"). | Harness: unknown | Model: unknown
- 1796451773 | CLAIMED | dylan-4 | heartbeat; lease until 1796454473 | Harness: cursor | Model: gpt-6.1-sol
- 1796451851 | CLAIMED | dylan-4 | pending decision HACK-084-1796451851; option: Use the existing demo_endpoints_enabled setting to return 404 before either demo mutation; Why: The flag already defaults to false; both routes omit its check | Harness: cursor | Model: gpt-6.1-sol
