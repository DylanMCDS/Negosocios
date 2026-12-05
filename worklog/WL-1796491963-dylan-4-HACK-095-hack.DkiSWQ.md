# worklog/WL-1796491963-dylan-4-HACK-095-hack.DkiSWQ.md · HACK-095

## Live summary
- Done: Rojo registrado, fix mínimo y 21 tests verdes; capturas Playwright 390/1280; build y lint verdes
- Decision: Reutilizar ownerErrorText exclusivamente para ApiError 429
- Why: Mantener mensaje genérico para otros errores y evitar duplicar copy
- Failing: Ninguno de producto; smoke completo y critic pendientes
- Commands: uak red HACK-095; q npm --prefix web test -- --run src/features/negocio; design-lint; npm --prefix web run build; npm --prefix web run lint; Playwright
- Next: Critic SHIP, smoke, push, PR, done, review cruzada y merge

## History
- 1796491963 | CLAIMED | dylan-4 | claim; next: rojo de alta_con_429_muestra_texto_del_limite mockeando `POST /api/businesses` con 429. | Harness: unknown | Model: unknown
- 1796491982 | CLAIMED | dylan-4 | heartbeat; lease until 1796494682 | Harness: cursor | Model: gpt-6.1-sol
- 1796492126 | CLAIMED | dylan-4 | checkpoint; next: Critic SHIP, smoke, push, PR, done, review cruzada y merge | Harness: cursor | Model: gpt-6.1-sol
