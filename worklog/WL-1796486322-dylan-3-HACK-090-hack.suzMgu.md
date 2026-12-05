# worklog/WL-1796486322-dylan-3-HACK-090-hack.suzMgu.md · HACK-090

## Live summary
- Done: Rojo registrado y primer Verify verde (88 tests); build y design-lint pasan.
- Decision: Resolver public_ref desde owners locales; conservar ID interno solo para split.
- Why: Cobrar navega con ID interno, pero GET orders exige referencia pública.
- Failing: Ninguno en el primer Verify; ampliando cobertura y preparando navegador.
- Commands: uak red HACK-090; q npm --prefix web test -- --run src/features/dividir src/features/cobrar; npm --prefix web run build; design-lint
- Next: Verify ampliado, smoke afectado y capturas con critic antes de PR.

## History
- 1796486322 | CLAIMED | dylan-3 | claim; next: rojo del test de carga por public_ref en dividir. | Harness: unknown | Model: unknown
- 1796486356 | CLAIMED | dylan-3 | heartbeat; lease until 1796489056 | Harness: cursor | Model: gpt-6.1-sol
- 1796486587 | CLAIMED | dylan-3 | checkpoint; next: Verify ampliado, smoke afectado y capturas con critic antes de PR. | Harness: cursor | Model: gpt-6.1-sol
