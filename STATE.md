# STATE

Phase: execution
Updated: 1796487315
AVAILABLE: HACK-087 HACK-089 
CLAIMED: HACK-088 HACK-091 
BLOCKED: -
REVIEW: HACK-090 
INTEGRATED: (86; last 12) ... HACK-075 HACK-076 HACK-077 HACK-078 HACK-079 HACK-080 HACK-081 HACK-082 HACK-083 HACK-084 HACK-085 HACK-086 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-088 | CLAIMED | dylan-4 | until 1796490015
HACK-090 | REVIEW | dylan-3 | until 1796501588
HACK-091 | CLAIMED | dylan | until 1796489973

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1796486587 | HACK-090 | Resolver public_ref desde owners locales; conservar ID interno solo para split. | Why: Cobrar navega con ID interno, pero GET orders exige referencia púb
- 1796486630 | HACK-088 | Lectura separada y dueño estricto; sin estado de devolución inventado | Why: No alterar pagos ni totales ni esquema Closing
- 1796486721 | HACK-090 | Capturas locales ignoradas; no agregar archivos fuera de Paths. | Why: Gate UI consume .uak-shots sin incluirlas en el diff del PR.
- 1796487198 | HACK-088 | Sin cambios en payments ni en assertions existentes | Why: Lectura aislada preserva venta única y confidencialidad
- 1796487264 | HACK-091 | follow-up of HACK-074 by dylan: Subir PROPUESTA-v6 y DECISIONES-DYLAN a docs/propuestas | Why: same Paths, no scope change

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
