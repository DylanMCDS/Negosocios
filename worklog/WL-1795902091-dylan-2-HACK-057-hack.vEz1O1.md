# worklog/WL-1795902091-dylan-2-HACK-057-hack.vEz1O1.md · HACK-057

## Live summary
- Done: 5 tests nuevos verdes (cierre/gastos.test.tsx, voz/gastos.test.tsx); Cierre muestra Agregar gasto y Dictar gasto siempre; nav Voz->Gastos; errores por campo en Cierre y Voz; tests de menú actualizados; commit 73a11e7 pushed
- Decision: Acciones dentro del aviso si faltan gastos, bajo el total de gastos si no (evita botones duplicados que rompen getByRole existentes)
- Why: tests existentes usan findByRole único
- Failing: none
- Commands: npm --prefix web test -- --run src/features/cierre src/features/voz src/features/negocio src/test && npm --prefix web run build && bash .uak/bin/design-lint (all PASS)
- Next: capturas 390 y 1280 en .uak-shots/HACK-057/, design-critic SHIP, uak done HACK-057; luego revisar HACK-061 (#349)

## History
- 1795902091 | CLAIMED | dylan-2 | claim; next: test rojo de `add_expense_button_visible_even_with_expenses`. | Harness: unknown | Model: unknown
- 1795902250 | CLAIMED | dylan-2 | checkpoint; next: capturas 390 y 1280 en .uak-shots/HACK-057/, design-critic SHIP, uak done HACK-057; luego revisar HACK-061 (#349) | Harness: unknown | Model: unknown
