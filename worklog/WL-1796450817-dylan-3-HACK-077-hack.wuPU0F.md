# worklog/WL-1796450817-dylan-3-HACK-077-hack.wuPU0F.md · HACK-077

## Live summary
- Done: Validación estricta y lifespan implementados; Verify pasa; rojo real 200 != 401 con clave de 15 bytes
- Decision: Rechazar con 401 sin bloquear arranque; aviso único sin valor
- Why: Criterios del claim; lifespan evita duplicar startup
- Failing: Solo import sorting nuevo corregido; pendiente smoke completo
- Commands: uak red -k short_signing_key: AssertionError 200 == 401; q Verify exit 0
- Next: Verify y lint nuevos, smoke, commit push PR y done

## History
- 1796450817 | CLAIMED | dylan-3 | claim; next: rojo de test_degenerate_secret_rejects_forged_signature_401 parametrizado con "", "whsec_", " ", "whsec_!!". | Harness: unknown | Model: unknown
- 1796450996 | CLAIMED | dylan-3 | heartbeat; lease until 1796453696 | Harness: cursor | Model: gpt-6.1-sol
- 1796451165 | CLAIMED | dylan-3 | pending decision HACK-077-1796451165; option: Añadir stub con apply_patch y registrar rojo unitario; Why: Dos ejecuciones RED_WRONG por import faltante; python no disponible. No cambia alcance ni pruebas existentes. | Harness: cursor | Model: gpt-6.1-sol
- 1796451273 | CLAIMED | dylan-3 | checkpoint; next: Verify y lint nuevos, smoke, commit push PR y done | Harness: cursor | Model: gpt-6.1-sol
