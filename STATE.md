# STATE

Phase: execution
Updated: 1796453820
AVAILABLE: HACK-079 HACK-080 HACK-081 HACK-082 HACK-083 HACK-086 HACK-087 HACK-088 HACK-089 
CLAIMED: HACK-076 HACK-078 
BLOCKED: -
REVIEW: -
INTEGRATED: (78; last 12) ... HACK-067 HACK-068 HACK-069 HACK-070 HACK-071 HACK-072 HACK-073 HACK-074 HACK-075 HACK-077 HACK-084 HACK-085 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-076 | CLAIMED | dylan-1 | until 1796456520
HACK-078 | CLAIMED | dylan-3 | until 1796455432

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1796451920 | HACK-084 | Reuse existing setting; return 404 before writes | Why: Default false must disable both mutation endpoints
- 1796452071 | HACK-078 | Reserva durable antes de pey; TTL360; errores de validación no consumen cubos | Why: Evitar pushes repetidos y superar topes bajo concurrencia sin persis
- 1796452080 | deadline decision/HACK-077-1796451165/1796452065 | REVERSIBLE_AND_LOG | Option: Añadir stub con apply_patch y registrar rojo unitario; Why: Dos ejecuciones RED_WRON
- 1796453746 | deadline decision/HACK-078-1796452049/1796452949 | REVERSIBLE_AND_LOG | Option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se
- 1796453746 | deadline decision/HACK-084-1796451851/1796452751 | REVERSIBLE_AND_LOG | Option: Use the existing demo_endpoints_enabled setting to return 404 before either demo muta

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
