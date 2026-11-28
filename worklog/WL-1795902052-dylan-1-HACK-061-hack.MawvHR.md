# worklog/WL-1795902052-dylan-1-HACK-061-hack.MawvHR.md · HACK-061

## Live summary
- Done: tests rojos->verdes; db.connect WAL+busy_timeout+check_same_thread=False; init_db una vez
- Decision: causa real: dependencia generadora cierra conexion en otro hilo (ProgrammingError)
- Why: 500s concurrentes
- Failing: none
- Commands: uv run pytest -q app/tests
- Next: uak done HACK-061

## History
- 1795902052 | CLAIMED | dylan-1 | claim; next: test rojo de `concurrent_closing_reads_all_return_200` con 20 hilos y una base en archivo temporal. | Harness: unknown | Model: unknown
- 1795902168 | CLAIMED | dylan-1 | checkpoint; next: uak done HACK-061 | Harness: unknown | Model: unknown
