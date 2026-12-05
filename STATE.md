# STATE

Phase: execution
Updated: 1796479138
AVAILABLE: HACK-087 HACK-088 HACK-089 
CLAIMED: HACK-083 
BLOCKED: -
REVIEW: -
INTEGRATED: (85; last 12) ... HACK-074 HACK-075 HACK-076 HACK-077 HACK-078 HACK-079 HACK-080 HACK-081 HACK-082 HACK-084 HACK-085 HACK-086 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-083 | CLAIMED | dylan-3 | until 1796481838

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1796474044 | HACK-083 | Esperar scope #519: db.py, routers/splits.py, routers/payout_accounts.py | Why: Acceptance requiere init_db antes de insertar fixtures NULL y 404 uniforme
- 1796475719 | deadline decision/HACK-083-1796473721/1796474621 | BLOCKED_OTHER_TASK | Option: Migración en init_db y control uniforme en rutas split/settlement; Why: Acceptance e
- 1796475774 | plan --amend | dylan/dylan | amended: HACK-083 Paths: app/services/orders.py, app/routers/orders.py, app/routers/push.py, app/routers/points.py, app/services/points.
- 1796479134 | deadline decision/HACK-083-1796475777/1796476677 | BLOCKED_OTHER_TASK | Option: Ampliar Paths solo con app/db.py; no splits.py ni payout_accounts.py; Why: Voto 2-1 d
- 1796479134 | deadline decision/HACK-083-1796476231/1796477131 | BLOCKED_OTHER_TASK | Option: Corregir prueba nueva test_public_ref.py:71 a igualdad existente/desconocido por endp

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
