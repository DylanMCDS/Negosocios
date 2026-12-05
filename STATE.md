# STATE

Phase: execution
Updated: 1796497056
AVAILABLE: HACK-089 
CLAIMED: HACK-100 
BLOCKED: -
REVIEW: HACK-098 HACK-099 
INTEGRATED: (96; last 12) ... HACK-085 HACK-086 HACK-087 HACK-088 HACK-090 HACK-091 HACK-092 HACK-093 HACK-094 HACK-095 HACK-096 HACK-097 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-098 | REVIEW | dylan-1 | until 1796511030
HACK-099 | REVIEW | dylan-3 | until 1796511332
HACK-100 | CLAIMED | dylan-2 | until 1796499172

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1796496578 | allow | dylan | test change: HACK-098 | Why: Dylan t30u: test_public_expired.py:85-88 (test_owner_view_of_expired_pending_order_unchanged) codifica el bug que HACK-0
- 1796496874 | HACK-099 | Conservar client_ip y default=1; Dockerfile ENV TRUSTED_PROXY_HOPS=2 | Why: Cadena real cliente, Cloudflare, 10.x requiere forwarded[-3]
- 1796496919 | deadline decision/HACK-099-1796495919/1796496819 | REVERSIBLE_AND_LOG | Option: Mantener el helper existente sin editar hasta autorización explícita de la línea 5
- 1796496932 | HACK-099 | Amend humano aplicado: semántica original client_ip, ENV TRUSTED_PROXY_HOPS=2 en Dockerfile | Why: Dos proxies rotativos requieren forwarded[-3]; no hace
- 1796497056 | deadline decision/HACK-100-1796496152/1796497052 | BLOCKED_OTHER_TASK | Option: GET settlement y GET split de rosa responden 404 T404_ORDER; POST split de rosa sigue

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
