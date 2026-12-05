# STATE

Phase: execution
Updated: 1796490836
AVAILABLE: HACK-089 HACK-095 HACK-097 
CLAIMED: HACK-092 HACK-093 HACK-094 HACK-096 
BLOCKED: -
REVIEW: -
INTEGRATED: (90; last 12) ... HACK-079 HACK-080 HACK-081 HACK-082 HACK-083 HACK-084 HACK-085 HACK-086 HACK-087 HACK-088 HACK-090 HACK-091 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-092 | CLAIMED | dylan-1 | until 1796493490
HACK-093 | CLAIMED | dylan-3 | until 1796493495
HACK-094 | CLAIMED | dylan-4 | until 1796493461
HACK-096 | CLAIMED | dylan-2 | until 1796493487

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1796488836 | deadline decision/HACK-087-1796487888/1796488788 | BLOCKED_OTHER_TASK | Option: Push activado en producción: empezar HACK-087 ya (sábado), sin esperar al domingo n
- 1796489292 | HACK-087 | esperar aprobacion | Why: autor no revisa lo suyo
- 1796490098 | HACK-088 | Merge humano según instrucción explícita de Dylan para scope de shots | Why: Gate MERGE_HUMAN: New file outside Paths .uak-shots/HACK-088/1280.png
- 1796490284 | plan | dylan/dylan | tasks added: HACK-092 HACK-093 HACK-094 HACK-095 HACK-096 HACK-097 | Why: backlog without PR (Plan-Channel: claims)
- 1796490358 | allow | dylan | test change: HACK-096 | Why: test_owner_auth.py:178 usa id interno; desde HACK-083 debe usar public_ref (loop-app C-0)

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
