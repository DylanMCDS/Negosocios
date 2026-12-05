# Existing tests a human allowed to change (uak allow --tests)

Append-only. Format: - ID | epoch | human | reason. Why: a test is a spec; changing one is a human decision.

- HACK-039 | 1795800167 | dylan | El test viejo del menu rechazaba features nuevas (Aliados); se conserva Inicio primero, sin Pagar y el orden base
- HACK-035 | 1795814108 | dylan | Barra movil 5+Mas (decision de Dylan): los tests del menu deben reflejar las nuevas entradas
- HACK-046 | 1795820222 | dylan | Autorizado por Dylan (#222): actualizar explorar_opens_profile_not_payment / test de Explorar para que 'Ver negocio' abra #perfil/<id> en lugar de un cobro
- HACK-045 | 1795820961 | dylan | Autorizado por Dylan: cambiar la aserción 'Elige tu cuenta' por 'Elige tu cobro' en la UI de HACK-045
- HACK-052 | 1795894870 | dylan | dividir.test lists_pending_charges_to_split: expires_at del fixture relativo a la hora actual
- HACK-057 | 1795903093 | dylan | Voz renombrado a Gastos, autorizado en criterio y confirmado por el humano en la sesión
- HACK-073 | 1795915396 | Dylan-Martinez | Autorizado por la persona responsable: la ruta del QR pasa a #cobrar/qr/<id> (R4-3); charge.test.tsx:45 actualizado
- HACK-078 | 1796402884 | dylan | HACK-078 fija el concepto del push en 'Negosocios · Pago' (D-10): solo cambia la aserción de concepto en test_push.py:62 de 'Tacos' a 'Negosocios · Pago'
- HACK-085 | 1796402895 | dylan | HACK-085 quita la cuenta simulada de /pagar (D-07): solo cambia pagar-account.test.tsx:38-42 para afirmar que 'Recibe:' y 'cuenta simulada' ya no aparecen
- HACK-076 | 1796402904 | dylan | HACK-076 (y luego HACK-079) añaden GET al montar Cobrar: solo cambian en cobrar.test.tsx :54, :62-66 y :80-81 la búsqueda de la llamada, de posición a método y URL; ninguna aserción de comportamiento se debilita
- HACK-083 | 1796402914 | dylan | Condicional: solo si el TestClient no conserva la cookie de dueño, cambian las lecturas por id numérico en test_orders.py:72 y test_splits.py:51,193-195
- HACK-086 | 1796468071 | dylan | app/tests/test_points_custom.py:73 asume que el startup no crea puntos; contradice la aceptación de HACK-086 (Fonda Rosa y sus puntos existen siempre). Solo ajustar el fixture legacy para preparar antes del startup / contar puntos propios; no toca dinero ni seguridad
- HACK-096 | 1796490358 | dylan | test_owner_auth.py:178 usa id interno; desde HACK-083 debe usar public_ref (loop-app C-0)
- HACK-099 | 1796495614 | dylan | Dylan t30u: las aserciones de client_ip en test_push_guard.py:303-311 codifican el off-by-one que rompe el límite en Render; solo esas líneas
- HACK-100 | 1796495617 | dylan | Dylan t30u: test_profile_rosa.py:18,47 esperan PUT de rosa 200, que contradice HACK-080; solo esas líneas
- HACK-098 | 1796496578 | dylan | Dylan t30u: test_public_expired.py:85-88 (test_owner_view_of_expired_pending_order_unchanged) codifica el bug que HACK-098 arregla; se invierte a expired. Voto 3/3: el cobro CoDi vence también en pey, no hay pago tardío que mostrar en Cobrar
