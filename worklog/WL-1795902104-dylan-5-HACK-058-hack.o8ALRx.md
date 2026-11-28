# worklog/WL-1795902104-dylan-5-HACK-058-hack.o8ALRx.md · HACK-058

## Live summary
- Done: 7 pruebas charge.test.tsx verdes + resto de cobrar; build y design-lint OK; ver commit
- Decision: QR con hash propio #cobrar/qr para que el menú Cobrar sea un cambio real; inflight ref contra doble toque; aviso de cobro parecido (60 s) con waiting
- Why: App.tsx fuera de Paths; el menú con el mismo hash no dispara hashchange
- Failing: -
- Commands: npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build && bash .uak/bin/design-lint
- Next: design-critic (390/1280, reduced motion) → .uak-shots/HACK-058/critic.txt; gh pr create; uak done HACK-058 --pr URL --evidence ...

## History
- 1795902104 | CLAIMED | dylan-5 | claim; next: test rojo de `double_tap_creates_single_order`. | Harness: unknown | Model: unknown
- 1795902219 | CLAIMED | dylan-5 | checkpoint; next: design-critic (390/1280, reduced motion) → .uak-shots/HACK-058/critic.txt; gh pr create; uak done HACK-058 --pr URL --evidence ... | Harness: unknown | Model: unknown
