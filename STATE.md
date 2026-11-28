# STATE

Phase: execution
Updated: 1795907533
AVAILABLE: HACK-064 HACK-067 HACK-068 HACK-069 
CLAIMED: HACK-059 HACK-062 HACK-065 
BLOCKED: -
REVIEW: -
INTEGRATED: (62; last 12) ... HACK-051 HACK-052 HACK-053 HACK-054 HACK-055 HACK-056 HACK-057 HACK-058 HACK-060 HACK-061 HACK-063 HACK-066 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
HACK-059 | CLAIMED | dylan-1 | until 1795910176
HACK-062 | CLAIMED | dylan-5 | until 1795910218
HACK-065 | CLAIMED | dylan-2 | until 1795910213

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1795906371 | HACK-063 | Enlace <a href=#perfil/id> sobre el mapa; seleccion de aliado ya funcionaba en jsdom | Why: Unico test rojo era el boton Volver
- 1795906543 | HACK-066 | numeros en digitos para speechSynthesis; un efecto unico por orden | Why: cubre pago creado-pagado y por polling
- 1795907278 | HACK-066 | importe en digitos; un efecto por orden | Why: speechSynthesis lo lee igual; cubre pago creado-pagado y por polling
- 1795907295 | HACK-060 | ROSA como constante en profile.py (profiles.json exige 36) | Why: test_demo_businesses_have_profiles compara ids con las 36 empresas
- 1795907310 | HACK-063 | Enlace Volver sobre el mapa; setView solo al cambiar centro | Why: el re-centrado en cada repintado deshacía el encuadre de la red

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
