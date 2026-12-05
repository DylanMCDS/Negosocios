# worklog/WL-1796495656-dylan-3-HACK-099-hack.nTbhvm.md · HACK-099

## Live summary
- Done: Red registrado; índice corregido; regresiones nuevas pasan en Verify
- Decision: Esperar autorización del helper existente antes de editarlo
- Why: Solo test_push_guard.py:303-311 autorizado; helper :53 codifica cadena anterior
- Failing: test_per_ip_cap_30_per_hour :145 assert 429 == 200
- Commands: uak red HACK-099 -- uv run pytest -q --tb=short app/tests/test_client_ip_proxy.py; Verify completo exit 1
- Next: Autorización helper :53; Verify y smoke, commit push done

## History
- 1796495656 | CLAIMED | dylan-3 | claim; next: rojo de signup_sixth_from_same_client_behind_rotating_proxy_is_429 con TestClient(client=(ip_distinta, ...)) y X-Forwarded-For fijo. | Harness: unknown | Model: unknown
- 1796495672 | CLAIMED | dylan-3 | heartbeat; lease until 1796498372 | Harness: cursor | Model: gpt-6.1-sol
- 1796495814 | CLAIMED | dylan-3 | checkpoint; next: Autorización helper :53; Verify y smoke, commit push done | Harness: cursor | Model: gpt-6.1-sol
- 1796495919 | CLAIMED | dylan-3 | pending decision HACK-099-1796495919; option: Mantener el helper existente sin editar hasta autorización explícita de la línea 53; implementación lista y smoke verde; Why: Verify identifica fixture con XFF anterior; autorización actual cubre solo 303-311 | Harness: cursor | Model: gpt-6.1-sol
- 1796496600 | CLAIMED | dylan-3 | heartbeat; lease until 1796499300 | Harness: cursor | Model: gpt-6.1-sol
- 1796496820 | CLAIMED | dylan-3 | pending decision HACK-099-1796496820; option: Aplicar amend de Dylan: conservar client_ip de main y configurar TRUSTED_PROXY_HOPS=2 en Dockerfile; Why: Cadena real cliente, Cloudflare rotativo, proxy interno rotativo requiere forwarded[-3]; defaults locales y tests existentes intactos | Harness: cursor | Model: gpt-6.1-sol
