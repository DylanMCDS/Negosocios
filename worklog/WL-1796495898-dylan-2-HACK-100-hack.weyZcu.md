# worklog/WL-1796495898-dylan-2-HACK-100-hack.weyZcu.md · HACK-100

## Live summary
- Done: Claim created; implementation pending
- Decision: Own branch and worktree
- Why: Parallel work without touching the main checkout
- Failing: No validation run yet
- Commands: `uv run pytest -q --tb=short app/tests/test_rosa_readonly.py app/tests/test_profile_rosa.py app/tests/test_owner_routes.py app/tests/test_owner_auth.py app/tests/test_splits.py app/tests/test_payout_accounts.py app/tests/test_network.py app/tests/test_profile.py`
- Next: rojo de rosa_profile_put_forbidden y rosa_settlement_404_same_as_missing.

## History
- 1796495898 | CLAIMED | dylan-2 | claim; next: rojo de rosa_profile_put_forbidden y rosa_settlement_404_same_as_missing. | Harness: unknown | Model: unknown
- 1796495913 | CLAIMED | dylan-2 | heartbeat; lease until 1796498613 | Harness: claude-code | Model: claude-sonnet-5-5
- 1796496152 | CLAIMED | dylan-2 | pending decision HACK-100-1796496152; option: GET settlement y GET split de rosa responden 404 T404_ORDER; POST split de rosa sigue abierto (la respuesta trae el split). Dividir de rosa pierde releer el split tras recargar; Why: Spec exige 404 idéntico; POST abierto preserva el flujo de pago de la demo | Harness: claude-code | Model: claude-sonnet-5-5
