# STATE

Phase: execution
Updated: 1796497789
AVAILABLE: HACK-089 
CLAIMED: -
BLOCKED: -
REVIEW: HACK-100 
INTEGRATED: (98; last 12) ... HACK-087 HACK-088 HACK-090 HACK-091 HACK-092 HACK-093 HACK-094 HACK-095 HACK-096 HACK-097 HACK-098 HACK-099 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-100 | REVIEW | dylan-2 | until 1796511637

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1796496919 | deadline decision/HACK-099-1796495919/1796496819 | REVERSIBLE_AND_LOG | Option: Mantener el helper existente sin editar hasta autorización explícita de la línea 5
- 1796496932 | HACK-099 | Amend humano aplicado: semántica original client_ip, ENV TRUSTED_PROXY_HOPS=2 en Dockerfile | Why: Dos proxies rotativos requieren forwarded[-3]; no hace
- 1796497056 | deadline decision/HACK-100-1796496152/1796497052 | BLOCKED_OTHER_TASK | Option: GET settlement y GET split de rosa responden 404 T404_ORDER; POST split de rosa sigue
- 1796497170 | plan --amend | dylan/dylan | amended: HACK-100 Paths: app/routers/profile.py, app/routers/network.py, app/services/owner_auth.py, app/routers/splits.py, app/routers/
- 1796497789 | deadline decision/HACK-099-1796496820/1796497720 | REVERSIBLE_AND_LOG | Option: Aplicar amend de Dylan: conservar client_ip de main y configurar TRUSTED_PROXY_HOPS=2

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
