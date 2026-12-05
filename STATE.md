# STATE

Phase: execution
Updated: 1796466791
AVAILABLE: HACK-081 HACK-082 HACK-083 HACK-087 HACK-088 HACK-089 
CLAIMED: HACK-080 HACK-086 
BLOCKED: -
REVIEW: -
INTEGRATED: (81; last 12) ... HACK-070 HACK-071 HACK-072 HACK-073 HACK-074 HACK-075 HACK-076 HACK-077 HACK-078 HACK-079 HACK-084 HACK-085 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-080 | CLAIMED | dylan-1 | until 1796469484
HACK-086 | CLAIMED | dylan-3 | until 1796469491

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1796452080 | deadline decision/HACK-077-1796451165/1796452065 | REVERSIBLE_AND_LOG | Option: Añadir stub con apply_patch y registrar rojo unitario; Why: Dos ejecuciones RED_WRON
- 1796453746 | deadline decision/HACK-078-1796452049/1796452949 | REVERSIBLE_AND_LOG | Option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se
- 1796453746 | deadline decision/HACK-084-1796451851/1796452751 | REVERSIBLE_AND_LOG | Option: Use the existing demo_endpoints_enabled setting to return 404 before either demo muta
- 1796454101 | HACK-078 | Revalidar orden tras segundo lock; extender live_until tras respuesta y fallo ambiguo; reloj después del lock | Why: Regresiones deterministas confirmaro
- 1796462805 | HACK-079 | find_business excluye owner_key_hash (orders.py de HACK-006 ya integrada) | Why: SELECT * filtraba el hash al modelo Business

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
