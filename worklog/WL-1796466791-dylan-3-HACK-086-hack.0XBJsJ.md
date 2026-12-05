# worklog/WL-1796466791-dylan-3-HACK-086-hack.0XBJsJ.md · HACK-086

## Live summary
- Done: RED_OK y Verify verde; 3 puntos fijos, idempotencia, 403 y /p cubiertos
- Decision: Usar points_db e INSERT OR IGNORE en una transacción, sin disco persistente
- Why: Reusar esquema de puntos; preservar negocio y puntos existentes
- Failing: Pendiente resolver nombre Fonda Rosa versus test existente Tacos de Doña Rosa; smoke en ejecución
- Commands: uak red HACK-086; bash .uak/bin/q uv run pytest -q --tb=short -x app/tests/test_bootstrap.py app/tests/test_points.py (exit 0)
- Next: Smoke, commit push PR; resolver criterio de nombre y solicitar revisión

## History
- 1796466791 | CLAIMED | dylan-3 | claim; next: rojo de test_seed_is_idempotent_and_ids_fixed. | Harness: unknown | Model: unknown
- 1796466825 | CLAIMED | dylan-3 | heartbeat; lease until 1796469525 | Harness: cursor | Model: gpt-6.1-sol
- 1796466887 | CLAIMED | dylan-3 | pending decision HACK-086-1796466887; option: Conservar nombre existente mientras se resuelve contradicción y avanzar en siembra de puntos; Why: Acceptance Fonda Rosa contradice test_bootstrap.py:39; tests existentes no se editan | Harness: cursor | Model: gpt-6.1-sol
- 1796466975 | CLAIMED | dylan-3 | checkpoint; next: Smoke, commit push PR; resolver criterio de nombre y solicitar revisión | Harness: cursor | Model: gpt-6.1-sol
