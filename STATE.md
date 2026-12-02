# STATE

Phase: feature freeze; authorized fixes, rehearsal and submission only
Updated: 1796181298
AVAILABLE: -
CLAIMED: -
BLOCKED: -
REVIEW: -
INTEGRATED: (73; last 12) ... HACK-062 HACK-063 HACK-064 HACK-065 HACK-066 HACK-067 HACK-068 HACK-069 HACK-070 HACK-071 HACK-072 HACK-073 
CANCELLED: -

Claims (first 24; status --task ID shows detail):

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1795914295 | plan --amend | dylan/dylan-1 | amended: HACK-072 Paths: web/src/App.tsx, web/src/lib/ui/NavBar.tsx → web/src/App.tsx, web/src/lib/ui/NavBar.tsx, web/src/index.css;
- 1795914607 | HACK-072 | md→lg en NavBar; padding inferior en index.css | Why: 832x390 usaba barra de escritorio
- 1795914675 | HACK-073 | Texto visible del botón = 'Enviar al celular del cliente' sin aria-label (tests existentes lo exigen) | Why: no puedo editar tests existentes
- 1795915396 | allow | Dylan-Martinez | test change: HACK-073 | Why: Autorizado por la persona responsable: la ruta del QR pasa a #cobrar/qr/<id> (R4-3); charge.test.tsx:45 actuali
- 1796181261 | deadline freeze/event/1795996740 | FREEZE_DEMO_FIXES_ONLY | New claims only with Freeze-Allowed: yes; respect authorization.

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
