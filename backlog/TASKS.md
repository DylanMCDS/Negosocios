# Backlog published on claims (uak plan)

Append-only; added to .uak/TASKS.md from main. Why: adding tasks never waits for a PR.
## HACK-017 · Parser de gasto por voz (backend)

- **Type:** feature
- **Priority:** P1
- **Estimate:** 40 min
- **Rubric / Spec:** C5, C2 · `docs/CONTEXTO-CoDi.md` §10.1
- **Depends on:** HACK-008
- **Paths:** app/services/voice_parse.py, app/routers/voice.py, app/tests/test_voice.py
- **Freeze-Allowed:** no
- **Acceptance:** `POST /api/expenses/parse` recibe el texto transcrito y devuelve `{amount_cents, category, description, ambiguous}` con reglas (sin LLM): "gasté 350 en tortillas" → 35000, "insumos", "tortillas"., Entiende "350 pesos", "$350", "trescientos cincuenta" (al menos centenas y decenas comunes) y decimales "35.50"., Importe ausente o con dos números → `ambiguous: true`; nunca guarda: sólo propone. Guardar sigue siendo `POST /api/expenses` (HACK-008)., La parte de UI queda para HACK-013, que reutiliza este endpoint.
- **Tests:** parses_amount_and_item_from_spanish_phrase, parses_amount_written_with_pesos_word, parses_amount_in_words, flags_ambiguous_amount, parse_endpoint_does_not_save_expense
- **Verify:** `uv run pytest -q app/tests/test_voice.py`
- **Next step:** tabla de frases de ejemplo en `app/tests/test_voice.py` y `uak red HACK-017`.

## HACK-018 · Cierre: la línea Cuenta mezcla pesos y % (200 − (100+50) = 25 %); mostrar 200 − 150 = 50 (25 % del precio) y tomar business_id del alta (follow-up of HACK-011)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** HACK-011
- **Follow-up of:** HACK-011
- **Paths:** web/src/features/cierre/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Cierre: la línea Cuenta mezcla pesos y % (200 − (100+50) = 25 %); mostrar 200 − 150 = 50 (25 % del precio) y tomar business_id del alta
- **Verify:** `npm --prefix web test -- --run src/features/cierre && npm --prefix web run build`
## HACK-019 · El puesto demo existe siempre al arrancar (bug en producción)

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1, C3 · reportado en Render 2026-11-26
- **Depends on:** HACK-008
- **Paths:** app/services/bootstrap.py, app/routers/bootstrap.py, app/tests/test_bootstrap.py
- **Freeze-Allowed:** yes
- **Acceptance:** Bug: en Render la base SQLite se borra en cada deploy; la pantalla Cobrar usa el negocio `rosa` y `POST /api/orders` responde 404 "Negocio no encontrado" → "No pudimos crear el cobro"., Al arrancar la app (evento de startup en un router auto-descubierto; `app/main.py` no se toca), si no existe el negocio `rosa`, se crea desde `app/fixtures/demo_day.json` (sólo el negocio; las ventas y gastos demo siguen en `POST /api/demo/seed`)., Idempotente: arrancar dos veces no duplica ni pisa datos existentes.
- **Tests:** creating_order_for_demo_business_works_on_empty_database, startup_does_not_duplicate_existing_business
- **Verify:** `uv run pytest -q app/tests/test_bootstrap.py`
- **Next step:** reproducir con TestClient sobre una base vacía: `POST /api/orders` con `business_id=rosa` da 404.
## HACK-020 · El webhook real de pey no marca la orden pagada (payload plano)

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 · https://docs.pey.mx/en/docs/webhooks/codi/qr/ · cobro real de 1 MXN en Render 2026-11-26
- **Depends on:** HACK-007
- **Paths:** app/services/payments.py, app/tests/test_webhooks.py, app/tests/test_payments_real_payload.py, docs/PEY.md
- **Freeze-Allowed:** yes
- **Acceptance:** Bug: Dylan pagó 1 MXN real; pey envió `codi.qr.payment_received` y la orden siguió `pending`. Causa: `process_event` lee `event["data"]["codiQrId"]`, pero el payload real de pey es PLANO: `{"type","amount","codiQrId","transactionId","numRef","concept","datePaid","apiKeyId","metadata"}` sin `data`., `process_event` lee los campos del nivel superior del evento (aceptar también `data` anidado sólo como compatibilidad). `amount` viene en pesos (número, p. ej. `1` o `150`) → centavos., Los tests firmados existentes de HACK-007 se corrigen al formato real (el formato `data` anidado nunca existió en pey); se agrega un test con el ejemplo literal de la documentación., Si llega un pago con `codiQrId` desconocido, queda en `webhook_events` con `event_type` y se registra en el log del servidor (sin datos personales) para poder diagnosticarlo., `docs/PEY.md` documenta el payload real.
- **Tests:** marks_order_paid_with_real_flat_pey_payload, real_payload_amount_in_pesos_converts_to_cents, logs_unknown_qr_payment_for_diagnosis
- **Verify:** `uv run pytest -q app/tests/test_webhooks.py app/tests/test_payments_real_payload.py`
- **Next step:** copiar el ejemplo JSON de https://docs.pey.mx/en/docs/webhooks/codi/qr/ a un test firmado y ver que falla (`uak red HACK-020`).
## HACK-021 · Navegación clara y Cobrar usa el puesto dado de alta

- **Type:** feature
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C4, C2 · revisión de Dylan en producción 2026-11-26
- **Depends on:** HACK-012
- **Paths:** web/src/App.tsx, web/src/features/pagar/, web/src/features/negocio/, web/src/features/cobrar/, web/src/lib/business.ts
- **Freeze-Allowed:** yes
- **Acceptance:** Recipe: flow · Hero: el puesto activo visible en Cobrar., Menú: "Inicio" primero; "Pagar" sale del menú del comerciante (es la pantalla del cliente y sólo se abre desde el QR/enlace `/pagar/<id>`). Abrir Pagar sin id muestra "Escanea el QR del puesto para pagar" en lugar de "No encontramos este cobro"., Alta del puesto: placeholders con ejemplos ("Ej. Tacos, Barbería, Abarrotes" en Giro; "Ej. Tianguis de Santa Cruz, Iztapalapa" en Zona) y una línea de ayuda: la zona es aproximada, no la dirección exacta., Tras guardar el alta, ese puesto queda como **puesto activo** (`web/src/lib/business.ts`, guardado en localStorage con try/catch) y Cobrar cobra a su nombre; sin puesto guardado o si el puesto ya no existe en el servidor (base reiniciada), usa `rosa`. Cobrar muestra el nombre del puesto activo.
- **Tests:** pagar_without_order_id_asks_to_scan_qr, nav_has_no_pagar_and_starts_with_inicio, alta_fields_show_examples, cobrar_uses_business_saved_by_alta, cobrar_falls_back_to_rosa_when_saved_business_missing
- **Verify:** `npm --prefix web test -- --run src/features/pagar src/features/negocio src/features/cobrar && npm --prefix web run build`
- **Next step:** test rojo de `pagar_without_order_id_asks_to_scan_qr` con la ruta `/pagar` sin id.
## HACK-022 · El menú se arma solo desde las features (comerciante y cliente)

- **Type:** setup
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C4 · idea original: experiencia separada para comerciante y cliente
- **Depends on:** HACK-021
- **Paths:** web/src/App.tsx, web/src/lib/ui/NavBar.tsx, web/src/features/landing/nav.ts, web/src/features/cobrar/nav.ts, web/src/features/cierre/nav.ts, web/src/features/negocio/nav.ts, web/src/features/voz/nav.ts, web/src/features/pagar/nav.ts, web/src/test/nav.test.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** Cada feature declara su entrada en `web/src/features/<f>/nav.ts`: `export const nav = { label, icon, order, group: "negocio" | "clientes" | "inicio", hidden? }`. `App.tsx` descubre `nav.ts` con `import.meta.glob` igual que `index.tsx`; una feature nueva aparece en el menú sin tocar `App.tsx`., El menú muestra dos grupos: **Mi negocio** (Cobrar, Cierre, Voz, Negocio y las que se agreguen) y **Clientes** (Explorar y las que se agreguen). Inicio primero; Pagar sigue oculta., En móvil (390 px) el menú no desborda (scroll horizontal o menú compacto).
- **Tests:** feature_with_nav_file_appears_in_menu, hidden_feature_is_not_in_menu, menu_groups_merchant_and_customer
- **Verify:** `npm --prefix web test -- --run src/test/nav.test.tsx && npm --prefix web run build`
- **Next step:** test rojo con una feature falsa que exporta `nav` y no aparece en el menú.

## HACK-023 · Red de negocios: perfiles con ubicación, horario y verificación (API)

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C2, C5 · idea original: mapa con red local de negocios · `docs/CONTEXTO-CoDi.md` §9, §10.5
- **Depends on:** HACK-019
- **Paths:** app/services/network.py, app/routers/network.py, app/fixtures/network_demo.json, app/tests/test_network.py
- **Freeze-Allowed:** no
- **Acceptance:** Tabla propia `network_profiles` creada por el servicio (`CREATE TABLE IF NOT EXISTS`, sin tocar `app/db.py`): business_id, lat, lng aproximados (3 decimales), horario (apertura/cierre por día), acepta CoDi, `verified` (con texto de qué se verificó), ubicación temporal con expiración., `GET /api/network?lat=&lng=&radius_km=&category=&open_now=` devuelve negocios ordenados por distancia con distancia, abierto ahora y rating; la ubicación temporal vencida no se muestra como vigente., `GET /api/network/{business_id}` perfil público; `PUT /api/network/{business_id}` el dueño publica ubicación (exacta o aproximada) y horario., Al arrancar se siembran 8–10 negocios demo alrededor del tianguis de Doña Rosa (`network_demo.json`, `demo_data: true`; fonda, papelería, barbería, frutería, abarrotes…), idempotente.
- **Tests:** lists_businesses_sorted_by_distance, filters_by_category_and_open_now, expired_temporary_location_is_not_current, seeds_demo_network_once
- **Verify:** `uv run pytest -q app/tests/test_network.py`
- **Next step:** fixture de 3 negocios a distancias conocidas y test de orden por distancia.

## HACK-024 · Explorar: mapa de negocios para clientes

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C2, C4 · idea original: el usuario accede a la red de negocios autorizados
- **Depends on:** HACK-022, HACK-023
- **Paths:** web/src/features/explorar/, web/package.json, web/package-lock.json
- **Freeze-Allowed:** no
- **Acceptance:** Recipe: map + panel · Hero: el mapa con los puestos cercanos., Mapa con Leaflet + teselas de OpenStreetMap (sin llave), centrado en el tianguis demo; marcadores por giro; panel con lista ordenada por distancia y filtros (giro, abierto ahora, con promoción de aliado)., Al tocar un negocio: perfil con horario, sello "Verificado: qué se comprobó", estrellas de clientes, "Recomendado por N aliados" (separado de las estrellas) y "Paga aquí con CoDi"., Sin permiso de ubicación o sin red de teselas: la lista funciona sola. `nav.ts` en grupo `clientes`.
- **Tests:** shows_nearby_businesses_from_api, filters_by_category, shows_list_when_map_unavailable
- **Verify:** `npm --prefix web test -- --run src/features/explorar && npm --prefix web run build`
- **Next step:** mock de `/api/network` y test de la lista ordenada.

## HACK-025 · Alianzas entre negocios, referidos y reseñas verificadas (API)

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C2 · idea original: alianzas, estrellas, descuentos con aliados sin afectar ganancia · `docs/CONTEXTO-CoDi.md` §9, §9.1, §10.6
- **Depends on:** HACK-023
- **Paths:** app/services/alliances.py, app/routers/alliances.py, app/services/reviews.py, app/routers/reviews.py, app/tests/test_alliances.py, app/tests/test_reviews.py
- **Freeze-Allowed:** no
- **Acceptance:** Tablas propias (creadas por el servicio): alliances (negocio A, negocio B, estado propuesta/activa/cerrada, descuento %, presupuesto, usos, código de referido), referrals (alianza, orden, descuento aplicado), reviews (orden, estrellas 1–5, texto)., Proponer y aceptar alianza; el **descuento de la alianza no puede superar `finance.max_discount`** con el precio, costo y contribución mínima del negocio que lo da (respuesta 422 con la cuenta si lo excede)., `POST /api/alliances/{id}/quote` con importe → importe con descuento, presupuesto restante; el beneficio se reserva una sola vez por orden y respeta presupuesto y usos ante solicitudes simultáneas., Métricas por alianza: referencias, compras pagadas atribuidas, costo de beneficios, contribución estimada (correlación observada, no causalidad)., Reseña sólo de una orden `paid` y una por orden; las alianzas **no** suben las estrellas: el perfil expone por separado `rating`, `reviews_count` y `endorsements` (aliados activos).
- **Tests:** alliance_discount_cannot_exceed_max_discount, quote_respects_budget_and_uses, benefit_applies_once_per_order, review_requires_paid_order, alliances_do_not_raise_star_rating
- **Verify:** `uv run pytest -q app/tests/test_alliances.py app/tests/test_reviews.py`
- **Next step:** test rojo con precio 100, costo 60, contribución 30 y descuento propuesto 15 % → 422.

## HACK-026 · Pantalla Aliados y descuento de aliado al cobrar

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C4 · idea original: incentivar alianzas y dar visibilidad
- **Depends on:** HACK-022, HACK-025
- **Paths:** web/src/features/aliados/, web/src/features/cobrar/
- **Freeze-Allowed:** no
- **Acceptance:** Recipe: list · Hero: las ventas que te trajeron tus aliados., Aliados: buscar negocios de la red y proponer alianza; aceptar propuestas; configurar descuento con un deslizador que **se detiene en el máximo sin perder** y muestra la cuenta (reusa el simulador); métricas por aliado., Cobrar: opción "Cliente referido por…" (o código de referido) que muestra precio original, descuento del aliado y total antes de generar el QR; el QR se crea por el total con descuento., `nav.ts` de aliados en grupo `negocio`.
- **Tests:** slider_stops_at_max_discount, proposes_alliance_to_network_business, cobrar_applies_referral_discount_before_qr
- **Verify:** `npm --prefix web test -- --run src/features/aliados src/features/cobrar && npm --prefix web run build`
- **Next step:** mock de `/api/alliances` y test del deslizador.

## HACK-027 · Pagos periódicos detectados y recomendaciones explicadas

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C2 · idea original: analizar finanzas y recomendar (pagos periódicos) · `docs/CONTEXTO-CoDi.md` §8.3, §8.4
- **Depends on:** HACK-008
- **Paths:** app/services/recurring.py, app/routers/recommendations.py, app/fixtures/expenses_history_demo.json, app/tests/test_recurring.py, web/src/features/cierre/
- **Freeze-Allowed:** no
- **Acceptance:** Detecta gastos repetidos por descripción/categoría, monto similar (±10 %) y frecuencia (semanal, quincenal, mensual) con ≥ 3 ocurrencias; los propone como compromiso y el dueño confirma o descarta (nada se vuelve compromiso sin confirmación)., `GET /api/recommendations?business_id=` devuelve recomendaciones calculadas con reglas, cada una con periodo, datos usados y datos faltantes: "Tu renta ($1,200) vence en 5 días: reserva $240 diarios", "El gasto en tortillas subió 18 % vs. la semana pasada", "Tu producto con mejor margen es…"., Historial demo de 6 semanas de gastos (`demo_data`) cargado por `POST /api/demo/seed` o al arrancar., En la pantalla Cierre, sección "Recomendaciones" y "Pagos próximos" con botón confirmar/descartar.
- **Tests:** detects_monthly_rent_after_three_payments, does_not_commit_without_confirmation, recommendation_lists_used_and_missing_data, flags_growing_expense
- **Verify:** `uv run pytest -q app/tests/test_recurring.py && npm --prefix web test -- --run src/features/cierre && npm --prefix web run build`
- **Next step:** tabla de gastos con renta mensual en `test_recurring.py`.

## HACK-028 · Cobro a distancia: notificación push CoDi al celular del cliente

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C1 (aprovecha push de CoDi) · https://docs.pey.mx/en/docs/api/create-push-notification/ · https://docs.pey.mx/en/docs/webhooks/codi/pn/
- **Depends on:** HACK-026
- **Paths:** app/services/pey.py, app/services/payments.py, app/routers/push.py, app/tests/test_push.py, web/src/features/cobrar/, docs/PEY.md
- **Freeze-Allowed:** no
- **Acceptance:** Leer la doc de pey (create-push-notification y webhook `codi.pn.payment_received`) y anotar en `docs/PEY.md` el contrato real: payload PLANO como en QR (lección de HACK-020)., `PeyClient.create_push(phone, amount, concept, num_ref)` + Fake; `POST /api/orders/{id}/push` envía el cobro al celular (10 dígitos) de la orden existente., `payments.process_event` marca `paid` también con `codi.pn.payment_received` (asocia por la referencia guardada al enviar el push), con las mismas reglas de idempotencia y monto., Cobrar: botón "Enviar al celular del cliente" junto al QR; el estado sigue llegando por el mismo sondeo.
- **Tests:** sends_push_with_phone_and_amount, push_payment_webhook_marks_order_paid, rejects_invalid_phone
- **Verify:** `uv run pytest -q app/tests/test_push.py app/tests/test_webhooks.py && npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build`
- **Next step:** leer la doc de push de pey y copiar el ejemplo de payload a un test firmado.

## HACK-029 · Dividir la cuenta: cada amigo paga su parte con CoDi

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C1, C5 · idea original: movimientos de dinero entre usuarios con QR u otro método innovador (sin guardar saldos: cada parte se paga directo al negocio)
- **Depends on:** HACK-028
- **Paths:** app/services/splits.py, app/routers/splits.py, app/services/payments.py, app/tests/test_splits.py, web/src/features/dividir/
- **Freeze-Allowed:** no
- **Acceptance:** Desde una orden, dividir en N partes (iguales o por montos); cada parte tiene su propio QR CoDi (o push) y su página `/pagar/<id>`; la orden pasa a `paid` cuando todas las partes están pagadas; el centavo sobrante va a la primera parte., El webhook de cada parte la marca pagada (reusa `payments.py`); la pantalla muestra quién falta., Nunca hay saldo en la app: el dinero va directo a la cuenta del negocio (Ley Fintech, `docs/CONTEXTO-CoDi.md` §11.2)., `nav.ts` en grupo `clientes` o acceso desde Cobrar.
- **Tests:** splits_order_into_equal_parts_with_remainder, order_paid_only_when_all_parts_paid, part_webhook_is_idempotent
- **Verify:** `uv run pytest -q app/tests/test_splits.py && npm --prefix web test -- --run src/features/dividir && npm --prefix web run build`
- **Next step:** test rojo: 100.00 entre 3 → 33.34, 33.33, 33.33.

## HACK-030 · Puntos NFC/QR del puesto (entrada, caja, mesa) revocables

- **Type:** feature
- **Priority:** P2
- **Estimate:** 45 min
- **Rubric / Spec:** C1, C5 · idea original: stickers NFC en puntos estratégicos · `docs/CONTEXTO-CoDi.md` §7
- **Depends on:** HACK-022, HACK-023
- **Paths:** app/services/points.py, app/routers/points.py, app/tests/test_points.py, web/src/features/puntos/
- **Freeze-Allowed:** no
- **Acceptance:** Cada puesto crea puntos con tipo (entrada → perfil, caja → orden pendiente más reciente de ese punto, mesa → cuenta de la mesa) e identificador aleatorio revocable; `GET /p/<point_id>` resuelve el destino; un punto revocado muestra "Este punto ya no está activo"., Pantalla Puntos: lista, QR imprimible y la URL para grabar en un sticker NFC (instrucciones de 3 pasos con una app de NFC gratuita); el destino siempre muestra el receptor antes de pagar., Con dos órdenes pendientes en la misma caja pide elegir la correcta.
- **Tests:** entrance_point_opens_profile, cashier_point_opens_latest_pending_order, revoked_point_is_rejected, two_pending_orders_ask_to_choose
- **Verify:** `uv run pytest -q app/tests/test_points.py && npm --prefix web test -- --run src/features/puntos && npm --prefix web run build`
- **Next step:** test rojo de `revoked_point_is_rejected`.
## HACK-031 · Cada negocio tiene su cuenta receptora (simulada, lista para ser real)

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C1, C2 · idea original: cada negocio de la red recibe sus cobros · https://docs.pey.mx/en/docs/api/create-qr/ (`bankAccountId`)
- **Depends on:** HACK-023
- **Paths:** app/services/payout_accounts.py, app/routers/payout_accounts.py, app/services/orders.py, app/tests/test_payout_accounts.py, web/src/features/negocio/, web/src/features/pagar/, docs/PEY.md
- **Freeze-Allowed:** no
- **Acceptance:** Decisión de Dylan (2026-11-26): en el prototipo todos los cobros reales llegan a la cuenta CoDi de la plataforma; la cuenta de cada negocio es **simulada** y así se etiqueta en la UI y en la entrega. Nunca se afirma que el dinero llegó a la cuenta del negocio., Tabla propia `payout_accounts` (creada por el servicio): business_id, banco (de los 3 primeros dígitos de la CLABE), últimos 4 dígitos, `mode` = `simulated` | `pey` y `pey_bank_account_id` opcional. **No se guarda la CLABE completa** (sólo banco + últimos 4)., `PUT /api/businesses/{id}/payout-account` valida la CLABE: 18 dígitos y **dígito de control** (algoritmo oficial de pesos 3-7-1); CLABE inválida → 422 con mensaje claro., Al crear una orden (`orders.create_order`): si el negocio tiene `mode = pey` con `pey_bank_account_id`, se envía `bankAccountId` a `POST /codi/qr` (cobro real directo al negocio); si es `simulated` o no tiene cuenta, el QR va a la cuenta de la plataforma y la orden guarda `settlement = "simulada"` con "liquidación pendiente al negocio"., Alta del puesto: campo "CLABE donde recibes tus cobros" (opcional, con la etiqueta "Simulado en esta demo"). Página de pago: "Recibe: <negocio> · <banco> ·<últimos 4> (cuenta simulada)" antes de pagar., `docs/PEY.md`: cómo pasar a real (Register Bank Account de pey → `codiStatus: ACTIVE` → `mode = pey`).
- **Tests:** rejects_clabe_with_wrong_check_digit, stores_only_bank_and_last_four, order_uses_pey_bank_account_id_when_real, order_marks_settlement_simulated_without_real_account, pagar_shows_simulated_receiver_account
- **Verify:** `uv run pytest -q app/tests/test_payout_accounts.py app/tests/test_orders.py && npm --prefix web test -- --run src/features/negocio src/features/pagar && npm --prefix web run build`
- **Next step:** test rojo del dígito de control con una CLABE válida y la misma con el último dígito alterado.
## HACK-032 · Cobrar con centavos ($35.50)

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1, C4 · pedido de Dylan 2026-11-26
- **Depends on:** HACK-021
- **Paths:** web/src/features/cobrar/, app/services/pey.py, app/tests/test_pey_amounts.py
- **Freeze-Allowed:** yes
- **Acceptance:** Bug: el teclado de Cobrar sólo tiene dígitos y calcula `Number(digits) * 100`, así que no se puede cobrar $35.50., El teclado agrega la tecla "." (en el hueco junto al 0 o reemplazando "C" por un botón aparte); máximo 2 decimales; un solo punto; "0.50" y ".5" válidos; importe mostrado siempre como `$35.50`., El importe se convierte a centavos sin errores de coma flotante (parsear el texto, no multiplicar floats): "19.99" → 1999, "0.1" → 10, "35.5" → 3550; importe 0 deshabilita "Cobrar"., `HttpPeyClient` envía `amount` redondeado a 2 decimales (p. ej. `round(cents / 100, 2)` o `Decimal`), nunca `19.990000000000002`., Prueba manual en producción (Dylan): cobro real de $1.50 pasa a "Pagado $1.50".
- **Tests:** keypad_accepts_two_decimals, keypad_rejects_second_dot_and_third_decimal, converts_text_amount_to_cents_without_float_error, pey_amount_has_at_most_two_decimals
- **Verify:** `uv run pytest -q app/tests/test_pey_amounts.py && npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build`
- **Next step:** test rojo `converts_text_amount_to_cents_without_float_error` con "19.99" → 1999.
## HACK-033 · Rediseño v2: dirección profesional, atractiva y familiar (Dylan elige)

- **Type:** setup
- **Priority:** P0
- **Estimate:** 90 min
- **Rubric / Spec:** C4 (15 %), C2 · pedido de Dylan 2026-11-26: "el diseño no me termina de encantar; profesional, atractivo y familiar"
- **Depends on:** HACK-022
- **Paths:** web/DESIGN.md, web/src/index.css, web/src/lib/ui/, web/public/design-lock/, web/index.html
- **Freeze-Allowed:** yes
- **Acceptance:** Correr `/uak-design-lock` de nuevo con las skills `redesign-existing-projects`, `frontend-design` y `product-ui`: `bash .uak/bin/uak design round --screen landing --n 4` (y una ronda de Cobrar), con capturas reales; **Dylan elige** la dirección desde las capturas (`uak design pick`). No escribir la dirección en este plan., Diagnóstico de v1 que la nueva dirección debe resolver (capturas en producción 2026-11-26): títulos y montos en tipografía monoespaciada (se ve técnica y fría); bordes negros gruesos en botones, tarjetas y campos; todo morado sobre lila sin jerarquía; sin color de "dinero/éxito"; sin calidez ni contexto mexicano., Referencias de "familiar" para la ronda (inspiración, no copia de marca): apps de pago y banca que los comerciantes mexicanos ya usan (tarjetas blancas con sombra suave, tipografía sans amable, montos grandes y legibles, verde/acento para "Pagado"). La marca Negosocios conserva su nombre; nada que imite el logo o colores exactos de otra empresa., Entregables: tokens nuevos en `web/src/index.css` (color, tipografía sans de Google Fonts para texto **y** números con cifras tabulares, radios, sombras, espaciado), UI kit actualizado en `web/src/lib/ui/` (Button, Surface/Card, Stat/montos, Chip de estado, inputs sin borde negro, NavBar y barra inferior móvil), `web/DESIGN.md` v2 con la tabla de pantallas, y 3 pantallas bloqueadas (Inicio, Cobrar, Cierre) a 1280 y 390., Como las pantallas usan tokens y el kit, todas cambian sin tocar sus carpetas; verificar con capturas que Cobrar, Pagar, Cierre, Negocio, Voz y Explorar no se rompen. Contraste AA, tamaños táctiles ≥ 44 px., Veredicto `VERDICT: SHIP` del subagente design-critic antes de `uak done`.
- **Test-First:** no (dirección visual elegida por el humano desde capturas)
- **Verify:** `test -s web/DESIGN.md && ls web/public/design-lock/screens/*-1280.png && npm --prefix web test -- --run && npm --prefix web run build && bash .uak/bin/uak lint`
- **Next step:** capturas actuales de landing, cobrar y cierre como "antes", luego `uak design round`.

## HACK-034 · Landing v2 con contexto mexicano y la app en acción

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C2, C4 · skill `landing-story` · la landing es lo primero que abre el jurado
- **Depends on:** HACK-033
- **Paths:** web/src/features/landing/, web/public/landing/, docs/CREDITS.md
- **Freeze-Allowed:** yes
- **Acceptance:** Recipe: landing · Hero: un puesto de tianguis cobrando con el celular y la pantalla real de "Pagado"., Rehacer con la dirección v2 y `landing-story`: una línea clara, foto o ilustración de comercio local mexicano (licencia libre: Unsplash/Pexels con crédito en `docs/CREDITS.md`, o SVG propio), maqueta de celular con capturas reales (Cobrar → Pagado, Cierre, Explorar), tres pasos con íconos, un dato con fuente (CoDi sin comisión, codi.org.mx), sección "Para el comerciante / Para el cliente", y CTA "Probar la demo"., Mobile-first: se ve impecable a 390 px; imágenes optimizadas (WebP, < 200 KB cada una) y con `alt`., Mantiene el aviso: usa CoDi y la API de pey, no es producto oficial.
- **Tests:** shows_value_line_and_demo_cta, shows_real_app_screens, images_have_alt_text
- **Verify:** `npm --prefix web test -- --run src/features/landing && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** `/landing-story` con `IDEA.md` y la dirección v2 de `web/DESIGN.md`.
## HACK-035 · Auditoría de UX móvil y pulido de todos los flujos

- **Type:** feature
- **Priority:** P0
- **Estimate:** 90 min
- **Rubric / Spec:** C4, C2 · pedido de Dylan 2026-11-26: la UX es lo más importante; la mayoría usará celular
- **Depends on:** HACK-033, HACK-024, HACK-026, HACK-027, HACK-031
- **Paths:** web/src/features/cobrar/, web/src/features/pagar/, web/src/features/cierre/, web/src/features/negocio/, web/src/features/voz/, web/src/features/explorar/, web/src/features/aliados/, docs/UX-AUDIT.md
- **Freeze-Allowed:** yes
- **Acceptance:** Recorrer en un celular simulado (390×844, skill `webapp-testing`) cada flujo y registrar en `docs/UX-AUDIT.md` pasos/toques, problemas y arreglo: (1) cobrar $35.50 hasta ver "Pagado", (2) cliente abre `/pagar/<id>`, ve a quién paga y su comprobante, (3) cierre del día y simular promoción, (4) dictar un gasto y confirmarlo, (5) dar de alta el puesto, (6) encontrar un negocio en Explorar, (7) aplicar descuento de aliado al cobrar., Arreglos mínimos esperados: en Cobrar el importe va **arriba** del teclado y el botón Cobrar queda fijo al alcance del pulgar; cobrar toma ≤ 3 toques tras teclear el importe; "Pagado" se ve a pantalla completa con sonido/vibración; teclados nativos correctos (`inputmode="decimal"` en montos, `tel` en teléfonos); nada queda oculto bajo la barra inferior ni el teclado del celular; botones ≥ 44 px; textos en lenguaje del comerciante., Capturas antes/después a 390 de cada flujo en el PR; veredicto `VERDICT: SHIP` del design-critic.
- **Tests:** cobrar_amount_is_above_keypad, cobrar_action_is_fixed_in_thumb_zone, amount_inputs_use_decimal_keyboard, no_content_hidden_behind_bottom_nav
- **Verify:** `npm --prefix web test -- --run && npm --prefix web run build && bash .uak/bin/design-lint && test -s docs/UX-AUDIT.md`
- **Next step:** recorrer el flujo 1 a 390 px con Playwright y anotar cada toque.
## HACK-036 · Poblar la app con una red de negocios creíble (datos de ejemplo)

- **Type:** feature
- **Priority:** P0
- **Estimate:** 90 min
- **Rubric / Spec:** C2, C4, C5 · pedido de Dylan 2026-11-26: poblar la app con negocios aunque todos cobren a la misma cuenta
- **Depends on:** HACK-023, HACK-025, HACK-027, HACK-031
- **Paths:** app/fixtures/population/, app/services/populate.py, app/routers/populate.py, app/tests/test_populate.py, docs/DEMO-DATA.md
- **Freeze-Allowed:** yes
- **Acceptance:** Al arrancar (evento de startup en `app/routers/populate.py`, idempotente: nunca duplica ni pisa datos creados por usuarios) se cargan desde `app/fixtures/population/*.json`:, **30–40 negocios ficticios** en 3–4 zonas de la CDMX (un tianguis, un mercado, una calle comercial y un corredor de oficinas), con giros variados: fondas, tacos, tortillería, frutería, papelería, barbería, estética, abarrotes, recaudería, jugos, tamales, reparación de celulares, costurera, cerrajería, puesto de flores; mezcla de puestos itinerantes (ubicación temporal con horario) y negocios fijos; 2–3 negocios grandes con varias sucursales., Perfil de red completo: ubicación aproximada, horario, acepta CoDi, sello "Verificado: <qué se comprobó>" en la mitad, precios y costos de 3–5 productos., **Cuenta receptora simulada** por negocio (`mode = simulated`, banco + últimos 4 ficticios; nunca CLABEs completas). Todos los cobros reales siguen llegando a la cuenta de la plataforma., **Alianzas**: 12–15 activas entre negocios complementarios cercanos (fonda + jugos, papelería + copias, barbería + estética…), cada una con descuento dentro de su máximo sin perder, presupuesto, referidos y métricas., **Reseñas** de 1–5 estrellas sólo sobre órdenes pagadas de ejemplo (distribución realista, la mayoría 4–5, algunas 2–3 con texto), y **historial de 6 semanas** de ventas pagadas y gastos (con renta, proveedores y servicios recurrentes) para que Cierre y Recomendaciones muestren datos., Nombres de negocios y personas **ficticios**; sin teléfonos, CLABEs ni direcciones exactas reales; textos en español mexicano natural (sin "Lorem ipsum")., Todo lleva `demo_data: true` y la UI lo muestra con la etiqueta "Datos de ejemplo" (ya existente) en perfiles y métricas., El negocio de Dylan para la demo (`rosa`) sigue existiendo y queda conectado a la red (aliados, reseñas, historial)., `docs/DEMO-DATA.md`: qué se siembra, cómo regenerarlo y aviso de que todos los cobros reales van a la cuenta de la plataforma.
- **Tests:** populates_network_once_on_startup, does_not_overwrite_user_created_business, alliance_discounts_respect_max_discount, reviews_only_on_paid_orders, all_seeded_records_are_demo_data, no_full_clabe_or_phone_in_fixtures
- **Verify:** `uv run pytest -q app/tests/test_populate.py && bash .uak/bin/smoke-project`
- **Next step:** escribir `app/fixtures/population/businesses.json` con 5 negocios y el test de idempotencia (rojo).

## HACK-037 · NavBar móvil: los grupos reparten el ancho en partes iguales y recortan Explorar a 390 px; repartir por número de entradas (follow-up of HACK-022)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** HACK-022
- **Follow-up of:** HACK-022
- **Paths:** web/src/App.tsx, web/src/lib/ui/NavBar.tsx, web/src/features/landing/nav.ts, web/src/features/cobrar/nav.ts, web/src/features/cierre/nav.ts, web/src/features/negocio/nav.ts, web/src/features/voz/nav.ts, web/src/features/pagar/nav.ts, web/src/test/nav.test.tsx
- **Freeze-Allowed:** no
- **Acceptance:**
  - NavBar móvil: los grupos reparten el ancho en partes iguales y recortan Explorar a 390 px; repartir por número de entradas
- **Verify:** `npm --prefix web test -- --run src/test/nav.test.tsx && npm --prefix web run build`

## HACK-038 · Alianzas: listar por negocio (GET /api/alliances?business_id=) y resolver por código de referido (GET /api/alliances/code/{code}) para la pantalla Aliados y Cobrar (follow-up of HACK-025)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** HACK-025
- **Follow-up of:** HACK-025
- **Paths:** app/services/alliances.py, app/routers/alliances.py, app/services/reviews.py, app/routers/reviews.py, app/tests/test_alliances.py, app/tests/test_reviews.py
- **Freeze-Allowed:** no
- **Acceptance:**
  - Alianzas: listar por negocio (GET /api/alliances?business_id=) y resolver por código de referido (GET /api/alliances/code/{code}) para la pantalla Aliados y Cobrar
- **Verify:** `uv run pytest -q app/tests/test_alliances.py app/tests/test_reviews.py`

## HACK-039 · Actualizar la prueba antigua del menú para conservar Inicio, Pagar oculto y orden base sin rechazar features nuevas como Aliados (follow-up of HACK-012)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** HACK-012
- **Follow-up of:** HACK-012
- **Paths:** web/src/features/negocio/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Actualizar la prueba antigua del menú para conservar Inicio, Pagar oculto y orden base sin rechazar features nuevas como Aliados
- **Verify:** `npm --prefix web test -- --run src/features/negocio && npm --prefix web run build`
## HACK-040 · Puesto activo único y "Mis puestos": varios negocios por persona y cambio de puesto

- **Type:** bug
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C4, C3 · prueba de Dylan 2026-11-27 (#1, #2, #9): en la laptop Negocio dice "No encontramos ese puesto" y Dividir sale vacío; no hay forma de dar de alta otro puesto; los gastos de Voz no aparecen en Cierre
- **Depends on:** HACK-035
- **Paths:** web/src/lib/business.ts, web/src/lib/business.test.ts, web/src/App.tsx, web/src/features/negocio/, app/tests/test_businesses_multi.py
- **Freeze-Allowed:** yes
- **Acceptance:** Causa raíz: `localStorage` guarda un `business_id` que ya no existe tras cada deploy (SQLite se reinicia) y cada pantalla lo usa distinto (Cobrar valida con `resolveActiveBusiness`, Cierre/Dividir/Aliados usan `getBusinessId()` sin validar, Voz tiene `"rosa"` fijo). Al arrancar la app se valida una sola vez el puesto guardado: si ya no existe se limpia y se usa el demo `rosa`; desde entonces `getBusinessId()` devuelve siempre un id válido para todas las pantallas sin que cada una cambie (contrato para HACK-044: Voz debe usar `getBusinessId()`)., "Mis puestos" en Negocio: lista de los puestos dados de alta en este navegador más el demo "Tacos de Doña Rosa (demo)", el activo marcado, **Cambiar** con un toque y **+ Dar de alta otro puesto** que abre el formulario vacío; al cambiar, todas las pantallas usan el nuevo puesto., Una misma persona y una misma CLABE pueden estar en varios puestos (sin restricción de unicidad; el backend ya lo permite, probarlo)., El nombre del puesto activo se ve en la cabecera de la app (escritorio y celular) para saber siempre en qué puesto estás., Recipe: flow · Hero: tarjeta del puesto activo con "Cambiar"., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** stale_saved_business_falls_back_to_demo, switching_business_changes_active_id, can_register_a_second_business, same_clabe_allowed_in_two_businesses
- **Verify:** `uv run pytest -q app/tests/test_businesses_multi.py && npm --prefix web test -- --run && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `stale_saved_business_falls_back_to_demo`.

## HACK-041 · Cobrar: ver el importe al teclear, cobro pendiente visible y "Dividir este cobro"

- **Type:** feature
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C4, C1 · prueba de Dylan 2026-11-27 (#3, #4a, #4b, #7c)
- **Depends on:** HACK-035
- **Uses contract:** HACK-040
- **Paths:** web/src/features/cobrar/
- **Freeze-Allowed:** yes
- **Acceptance:** El importe muestra exactamente lo tecleado mientras se escribe (`0` → `0.` → `0.0` → `0.01` se ve como `$0.0_` y luego `$0.01`, nunca un `$0.00` que parezca que no tecleaste nada); el dígito nuevo se resalta un instante., Al volver a Cobrar con cobros pendientes se ve un aviso "Tienes N cobros pendientes" con acceso a cada uno (su QR y estado) y a Cierre; el cobro en curso no "desaparece" al cambiar de pantalla., En la pantalla del QR, botón secundario **Dividir este cobro** que abre Dividir con esa orden ya elegida (`#dividir/<order_id>`); oculto si el importe es $0.01., El campo "Código del aliado" explica de dónde sale: "Te lo da tu cliente; viene de un negocio aliado"., Recipe: flow · Hero: importe grande., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** amount_display_shows_partial_cents_while_typing, pending_orders_are_listed_on_return, split_button_opens_dividir_with_order, referral_field_explains_origin
- **Verify:** `npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `amount_display_shows_partial_cents_while_typing`.

## HACK-042 · Dividir: carrusel de QR por parte, mínimo claro y cobro por celular

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C4, C1, C5 · prueba de Dylan 2026-11-27 (#4c, #5, #10)
- **Depends on:** HACK-029, HACK-028
- **Uses contract:** HACK-041
- **Paths:** web/src/features/dividir/
- **Freeze-Allowed:** yes
- **Acceptance:** Las partes se muestran en un **carrusel**: un QR grande por pantalla con "Parte 1 de N", el monto y el estado; se desliza (touch y flechas en escritorio) y hay puntos indicadores que marcan las pagadas., Cuando una parte se paga: su tarjeta se pone verde con "Pagado ✓", aparece un aviso breve "Parte 1 pagada" y el carrusel pasa solo a la siguiente pendiente; al pagarse todas, pantalla "Cuenta completa" con el total., Cada parte tiene **Pedir por celular** (10 dígitos) que manda la solicitud CoDi push de esa parte con el mismo endpoint que usa Cobrar; si falla, "Muestra el QR"., Mínimo $0.01 por parte: el máximo de partes se ajusta al importe ($0.01 → 1, $0.03 → 3) y "Crear cobros" deshabilitado siempre dice por qué ("Cada parte debe ser de al menos $0.01"; en montos distintos, "Faltan $X" / "Sobran $X")., Recipe: flow · Hero: QR de la parte actual., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** parts_render_as_carousel_with_counter, paid_part_advances_to_next_pending, part_can_be_requested_by_phone, disabled_create_explains_minimum_per_part
- **Verify:** `npm --prefix web test -- --run src/features/dividir && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `disabled_create_explains_minimum_per_part`.

## HACK-043 · Descuentos que se entienden: formulario guiado, código de aliado visible y aceptación demo

- **Type:** feature
- **Priority:** P0
- **Estimate:** 75 min
- **Rubric / Spec:** C4, C5, C2 · prueba de Dylan 2026-11-27 (#6, #7a, #7b): "no supe qué poner en cada campo"; "¿dónde veo el código de aliado?"
- **Depends on:** HACK-026, HACK-035
- **Paths:** web/src/lib/discount/, web/src/features/aliados/, web/src/features/cierre/, app/services/alliances.py, app/routers/alliances.py, app/tests/test_alliances_demo_accept.py
- **Freeze-Allowed:** yes
- **Acceptance:** Un solo componente compartido `web/src/lib/discount/` para Aliados → Proponer y Cierre → Simulador de promoción: cada campo en lenguaje de comerciante con ejemplo ("¿En cuánto vendes el producto? Ej. $40 la orden"; "¿Cuánto te cuesta hacerlo?"; "¿Cuánto quieres ganar como mínimo por venta?"; "¿Cuánto darías en descuentos en total?"; "¿Cuántas veces se puede usar?"); en celular, una pregunta por paso., El resultado se actualiza mientras escribes en una frase: "Puedes dar hasta **$8** por venta y sigues ganando $10; con $300 te alcanza para 37 ventas"; si no alcanza: "Con estos números no puedes dar descuento sin perder"., El Simulador explica para qué sirve en su encabezado: "¿Cuánto descuento puedo dar sin perder?"., Código de aliado: en cada alianza activa donde el puesto da el descuento, el código se muestra grande con **Copiar**, **Compartir por WhatsApp** (`https://wa.me/?text=`) y un QR del código; en las alianzas donde el otro da el descuento se explica "Tus clientes reciben el código de <aliado>"., Demo: una propuesta a un negocio con `demo_data` se acepta sola a los pocos segundos (marcada como demo) para poder recorrer el flujo completo; con negocios reales sigue pidiendo aceptación., Recipe: flow · Hero: frase del resultado., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** fields_show_plain_language_examples, result_sentence_updates_while_typing, active_giver_alliance_shows_copyable_code, proposal_to_demo_business_is_auto_accepted, proposal_to_real_business_stays_pending
- **Verify:** `uv run pytest -q app/tests/test_alliances_demo_accept.py && npm --prefix web test -- --run src/features/aliados src/features/cierre src/lib/discount && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `proposal_to_demo_business_is_auto_accepted`.

## HACK-044 · Voz: control de la escucha y gastos en el puesto activo

- **Type:** bug
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C4, C5 · prueba de Dylan 2026-11-27 (#8, #9): se queda en "Escuchando…"; los gastos guardados no aparecen en Cierre
- **Depends on:** HACK-031
- **Uses contract:** HACK-040
- **Paths:** web/src/features/voz/
- **Freeze-Allowed:** yes
- **Acceptance:** Voz guarda los gastos en el puesto activo (`getBusinessId()` de `web/src/lib/business.ts`), no en `"rosa"` fijo; tras guardar, el gasto aparece en Cierre del mismo puesto y la pantalla ofrece "Ver en Cierre"., Estados visibles: "Toca para hablar" → "Escuchando…" (micrófono animado + botón **Detener**) → "Esto entendí" → confirmar; siempre se puede **Cancelar**., Tiempo límite de 8 s sin resultado: se detiene y dice "No te escuché. Intenta de nuevo o escríbelo", y enfoca el campo de texto con el ejemplo "gasté 350 en tortillas"., Permiso de micrófono negado o navegador sin voz (Safari iPhone incluido): mensaje claro y el campo de texto como camino principal., Recipe: flow · Hero: botón de micrófono., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** expense_is_saved_to_active_business, listening_can_be_stopped_and_cancelled, listening_times_out_to_text_input, denied_microphone_falls_back_to_text
- **Verify:** `npm --prefix web test -- --run src/features/voz && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `expense_is_saved_to_active_business`.

## HACK-045 · Puntos NFC/QR claros y personalizables

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C4, C5 · prueba de Dylan 2026-11-27 (#11): "no entiendo el uso de cada tipo"; "¿por qué se asocia una cuenta?"; "me gustaría que fueran personalizables"
- **Depends on:** HACK-030
- **Uses contract:** HACK-046
- **Paths:** app/services/points.py, app/routers/points.py, app/tests/test_points_custom.py, web/src/features/puntos/
- **Freeze-Allowed:** yes
- **Acceptance:** Lenguaje: "Asociar cuenta" → **Asignar cobro a este punto**; "Cuenta pendiente" → **Sin cobro asignado**; nunca "cuenta" en el sentido de consumo (se confunde con cuenta bancaria)., Al crear un punto, tarjetas por tipo con ícono, para qué sirve y "Lo que ve tu cliente": Entrada → la página del negocio; Caja → el cobro del momento; Mesa → el cobro que le asignes a esa mesa. Una guía de 3 pasos del flujo del negocio en una mesa (crear cobro → asignarlo a la mesa → el cliente acerca el celular y paga)., Puntos personalizables: nombre libre ("Barra", "Terraza", "Para llevar"), ícono de una lista y qué abre (página del negocio, cobro del momento o cobro asignado)., Lista de puntos con estado en vivo: "Mesa 3 · $0.05 · Pendiente/Pagado" o "Sin cobro asignado"., El destino "página del negocio" abre `#perfil/<business_id>` (contrato de HACK-046)., Recipe: list · Hero: lista de puntos con su estado., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** point_accepts_custom_name_icon_and_target, entrance_target_opens_business_profile, point_list_shows_assigned_order_status, copy_never_says_asociar_cuenta
- **Verify:** `uv run pytest -q app/tests/test_points_custom.py app/tests/test_points.py && npm --prefix web test -- --run src/features/puntos && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `point_accepts_custom_name_icon_and_target`.

## HACK-046 · Página pública de cada negocio (tipo perfil de red social) y "Mi página"

- **Type:** feature
- **Priority:** P1
- **Estimate:** 90 min
- **Rubric / Spec:** C5, C2, C4 · prueba de Dylan 2026-11-27 (#12): "Paga aquí con CoDi" no debe llevar a un cobro; cada negocio con su página personalizable
- **Depends on:** HACK-024, HACK-036
- **Paths:** app/services/profile.py, app/routers/profile.py, app/tests/test_profile.py, app/fixtures/population/profiles.json, web/src/features/perfil/, web/src/features/mipagina/, web/src/features/explorar/
- **Freeze-Allowed:** yes
- **Acceptance:** `GET /api/profile/<business_id>` y `PUT /api/profile/<business_id>`: descripción corta, color/ilustración de portada (de una lista, sin subir archivos), productos o menú (nombre, precio, opcional destacado), WhatsApp opcional (sólo se muestra si el negocio lo pone), horario; validación de longitudes; nada de datos sensibles (sin CLABE, sin dirección exacta)., Página pública `#perfil/<business_id>`: portada, nombre, giro, zona aproximada, "Abierto ahora", descripción, menú con precios, promociones y aliados activos, reputación y reseñas, sello **"Aquí se paga con CoDi"** (informativo, no botón de pago) y botones **WhatsApp**, **Cómo llegar** (zona aproximada) y **Compartir**., "Mi página" (en Más) para editarla con vista previa en vivo., Explorar: "Paga aquí con CoDi" se cambia por **Ver negocio**, que abre la página pública; ya no abre un cobro., Los ~36 negocios demo traen perfil de ejemplo (`profiles.json`, `demo_data: true`)., Recipe: detail · Hero: portada con nombre del negocio., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** profile_roundtrip_saves_menu_and_description, profile_never_exposes_clabe, demo_businesses_have_profiles, explorar_opens_profile_not_payment, profile_page_shows_codi_badge_not_pay_button
- **Verify:** `uv run pytest -q app/tests/test_profile.py && npm --prefix web test -- --run src/features/perfil src/features/mipagina src/features/explorar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `profile_roundtrip_saves_menu_and_description`.
## HACK-047 · Gastos: agregar un gasto a mano desde Cierre y llegar a Voz desde el aviso "Faltan tus gastos"

- **Type:** feature
- **Priority:** P1
- **Estimate:** 45 min
- **Rubric / Spec:** C4, C5 · prueba de Dylan 2026-11-28: "¿dónde se agregan los gastos por negocio? solo me da el aviso de que faltan tus gastos"
- **Depends on:** HACK-011, HACK-044
- **Paths:** web/src/features/cierre/, web/src/features/voz/, web/src/lib/types.ts
- **Freeze-Allowed:** yes
- **Acceptance:** El aviso "Faltan tus gastos" de Cierre trae dos botones: **Agregar gasto** y **Dictar gasto** (abre `#voz`). Hoy el aviso no lleva a ningún lado., **Agregar gasto** abre un formulario en la misma pantalla (sin salir de Cierre): importe, categoría de una lista corta (insumos, renta, luz y agua, gas, transporte, otro), descripción opcional y fecha (hoy por defecto). Guarda con `POST /api/expenses` (`source: "manual"`) en el negocio activo., Al guardar: el gasto aparece en Cierre sin recargar, el aviso desaparece si ya hay gastos, y la utilidad se recalcula. Errores en español, sin perder lo escrito., Validación: importe mayor a 0 con dos decimales, categoría obligatoria; el teclado numérico se abre en móvil (`inputMode="decimal"`)., En Voz, tras confirmar un gasto, el botón "Ver en Cierre" sigue funcionando y se ofrece "Agregar otro gasto" (sin cambiar la lógica de dictado)., Recipe: form · Hero: el importe del gasto., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** closing_notice_links_to_add_expense_and_voice, manual_expense_form_posts_manual_source_for_active_business, saved_expense_updates_closing_without_reload, expense_form_rejects_zero_amount
- **Verify:** `npm --prefix web test -- --run src/features/cierre src/features/voz && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `closing_notice_links_to_add_expense_and_voice`.

## HACK-048 · App fluida: transiciones suaves entre pantallas, sin saltos ni pantallas en blanco

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C2 · prueba de Dylan 2026-11-28: "que la app se sienta muy fluida sin transiciones bruscas"
- **Depends on:** HACK-005
- **Paths:** web/src/App.tsx, web/src/index.css, web/src/lib/ui/, web/src/lib/motion/
- **Freeze-Allowed:** yes
- **Acceptance:** Al cambiar de pantalla (menú, enlaces `#...`) hay una transición corta (150-220 ms, fundido con un pequeño desplazamiento) con la View Transitions API cuando existe y un fundido CSS como respaldo; nunca un corte seco., Con `prefers-reduced-motion` no hay movimiento: cambio inmediato o fundido sin desplazamiento., Sin saltos de diseño: los estados "Cargando…" usan un esqueleto del mismo tamaño que el contenido final; las listas y tarjetas no cambian de alto al llegar los datos (sin CLS visible)., Al cambiar de pantalla se vuelve arriba suavemente y se conserva la posición al volver atrás; la barra del menú no parpadea ni se re-monta., Botones y tarjetas tocables con respuesta táctil breve (pulsado/hover) sin animar propiedades que causen reflujo (sólo `opacity` y `transform`)., Las pantallas de estado largo (Pagado, Comprobante, Cuenta completa) entran con un fundido, no aparecen de golpe., Un solo módulo de movimiento (`web/src/lib/motion/`) con duraciones y curvas en tokens, sin animaciones sueltas por pantalla., Recipe: shell · Hero: el cambio de pantalla del menú., Captura a 390 y 1280 (con y sin reduced motion); design-critic SHIP.
- **Tests:** route_change_uses_transition_and_respects_reduced_motion, loading_states_render_skeleton_not_text, motion_tokens_are_single_source, pagado_screen_fades_in
- **Verify:** `npm --prefix web test -- --run src/lib src/App && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `route_change_uses_transition_and_respects_reduced_motion`.
## HACK-049 · Pagar: el negocio no queda atrapado en "Abrir página de pago"

- **Type:** fix
- **Priority:** P1
- **Estimate:** 30 min
- **Rubric / Spec:** C5, C4 · prueba de Dylan 2026-11-28: "le piqué a cobros pendientes → abrir página de pago y ya no me deja salir de ahí"
- **Depends on:** HACK-041, HACK-010
- **Paths:** web/src/features/cobrar/, web/src/features/pagar/
- **Freeze-Allowed:** yes
- **Acceptance:** En Cobrar, "Abrir página de pago" abre `#pagar/<id>` (dentro de la app, con el menú que sí funciona) y no `/pagar/<id>`. El enlace real para el cliente (QR del punto o sticker, `/pagar/<id>`) no cambia., La pantalla Pagar muestra un botón **Volver** (al `#cobrar` si se llegó desde la app) y no deja al negocio sin salida; el cliente que llega por el enlace directo no ve el botón., El menú funciona también si la URL es `/pagar/<id>`: al tocar una opción se navega (se cambia el origen a `/#<opción>`)., Recipe: detail · Hero: importe y negocio a pagar., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** open_payment_page_link_uses_hash_route, pagar_back_button_returns_to_cobrar, direct_pagar_link_hides_back_button, menu_works_from_pagar_path
- **Verify:** `npm --prefix web test -- --run src/features/cobrar src/features/pagar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `open_payment_page_link_uses_hash_route`.

## HACK-050 · Explorar: tarjeta de vista previa al seleccionar un negocio

- **Type:** feature
- **Priority:** P1
- **Estimate:** 50 min
- **Rubric / Spec:** C5, C2 · prueba de Dylan 2026-11-28: "cuando selecciones un negocio se sobreponga una tarjeta con la preview del mismo negocio"
- **Depends on:** HACK-046
- **Paths:** web/src/features/explorar/
- **Freeze-Allowed:** yes
- **Acceptance:** Al seleccionar un negocio (en el mapa o en la lista) se superpone una **tarjeta de vista previa** sobre el mapa: portada, nombre, giro, zona aproximada, "Abierto ahora", reputación (estrellas) y 1 promoción de aliado si la hay., La tarjeta usa el perfil público (`GET /api/profile/<id>`) y tiene el botón **Ver negocio** (abre `#perfil/<id>`) y un botón para cerrar; no abre un cobro., En móvil es una hoja inferior que no tapa por completo el mapa; en escritorio, una tarjeta flotante. Se cierra con el botón, con Escape y tocando fuera; el foco vuelve al elemento seleccionado., Mientras carga el perfil, esqueleto del mismo tamaño; si falla, muestra lo que ya trae el listado y "No pudimos cargar el perfil"., Recipe: map · Hero: la tarjeta del negocio., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** selecting_business_shows_preview_card, preview_card_opens_profile_not_payment, preview_card_closes_with_escape_and_returns_focus, preview_card_falls_back_when_profile_fails
- **Verify:** `npm --prefix web test -- --run src/features/explorar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `selecting_business_shows_preview_card`.

## HACK-051 · Explorar: ver la red de alianzas de cada negocio

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C2, C5 · prueba de Dylan 2026-11-28: "que se pudiera visualizar la red de alianzas de cada negocio (si es que tiene)"
- **Depends on:** HACK-050, HACK-038
- **Paths:** web/src/features/explorar/
- **Freeze-Allowed:** yes
- **Acceptance:** En la tarjeta de vista previa y en el perfil, un botón **Ver alianzas** (sólo si el negocio tiene alianzas activas, con `GET /api/alliances?business_id=`) muestra la red: el negocio al centro y sus aliados alrededor, con nombre, giro, zona y el descuento de cada alianza., Tocar un aliado lo selecciona en Explorar (mismo comportamiento que elegir en el mapa) y se puede seguir la red de ese negocio sin perder dónde se estaba (botón Volver)., En el mapa, las alianzas del negocio seleccionado se dibujan como líneas hacia sus aliados; en lista, como una lista "Aliados de este negocio"., Sin alianzas: no aparece el botón; nunca un estado vacío roto., Datos de ejemplo marcados como "Datos de ejemplo"; sin datos bancarios ni dirección exacta., Recipe: map · Hero: la red del negocio., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** alliances_button_only_when_business_has_alliances, alliance_network_lists_partners_with_discount, selecting_partner_selects_it_on_map, alliance_network_hidden_for_business_without_alliances
- **Verify:** `npm --prefix web test -- --run src/features/explorar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `alliances_button_only_when_business_has_alliances`.

## HACK-052 · Cobros vencidos: no se listan como pendientes y Dividir explica el motivo real del error

- **Type:** fix
- **Priority:** P1
- **Estimate:** 45 min
- **Rubric / Spec:** C5, C4 · prueba de Dylan 2026-11-28: dividir un cobro de $84 en 3 partes dijo "No pudimos crear los cobros. Intenta de nuevo"; con un cobro nuevo funcionó (el anterior tenía más de 10 minutos y vencido)
- **Depends on:** HACK-042, HACK-047, HACK-049
- **Paths:** web/src/features/dividir/, web/src/features/cierre/, web/src/features/cobrar/, web/src/lib/api.ts
- **Freeze-Allowed:** yes
- **Acceptance:** Un cobro vence a los 10 minutos (`expires_at`, ya viene en la orden). Dividir y el recuadro "Tienes N cobros pendientes" de Cobrar sólo muestran cobros **vigentes**; Cierre los sigue listando con el chip **"Venció"** y no los suma a las ventas., Dividir lee el mensaje real del backend: si responde 409 "venció", dice **"Este cobro venció. Genera otro en Cobrar"** con enlace a `#cobrar`; "ya está dividida" lleva a ver las partes; 422 y 502 muestran su motivo en español. "Intenta de nuevo" sólo para errores de red., `api()` conserva el código y el mensaje del error para que las pantallas lo usen., Sin cambios en backend ni esquemas., Recipe: list · Hero: lista de cobros pendientes., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** dividir_hides_expired_orders, cobrar_waiting_list_excludes_expired, cierre_marks_expired_pending_with_chip, dividir_shows_expired_message_on_409, api_error_keeps_status_and_detail
- **Verify:** `npm --prefix web test -- --run src/features/dividir src/features/cierre src/features/cobrar src/lib && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `dividir_shows_expired_message_on_409`.

## HACK-053 · Cupones de alianza (backend): emitir, guardar, validar y canjear

- **Type:** feature
- **Priority:** P1
- **Estimate:** 90 min
- **Rubric / Spec:** C2, C5 · prueba de Dylan 2026-11-28: wallet de cupones del cliente; el negocio escanea el cupón; el cupón se guarda al consumir en el negocio aliado y se aplica solo en el otro
- **Depends on:** HACK-025, HACK-038
- **Paths:** app/services/coupons.py, app/routers/coupons.py, app/tests/test_coupons.py, docs/COUPONS.md
- **Freeze-Allowed:** yes
- **Acceptance:** Un **cupón** es por cliente (token aleatorio de un solo uso), pertenece a una alianza y se emite en el negocio que **da** el beneficio; sólo vale en el negocio aliado (la dirección de la alianza) y vence a los 7 días., `POST /api/coupons/claim` (negocio emisor + orden pagada de ese negocio, o el punto del negocio) emite un cupón **sólo** si hay una orden pagada en ese negocio que no haya reclamado ya uno; sin orden pagada, 409 con motivo en español., `GET /api/coupons/{token}` devuelve estado (vigente, usado, vencido), negocio emisor, negocio donde vale y descuento; sin datos sensibles., `POST /api/coupons/{token}/redeem` con la orden del negocio donde vale: aplica el descuento con las mismas reglas de la alianza (un beneficio por orden, tope de usos y de presupuesto, descuento en centavos enteros) y marca el cupón **usado** de forma atómica; un segundo canje devuelve 409., El cupón no sirve en otro negocio ni después de vencer; reintentar el mismo canje con la misma orden es idempotente., Tablas propias (`coupons`), sin tocar `db.py` ni los esquemas existentes; documentar el contrato en `docs/COUPONS.md`., Datos de ejemplo con `demo_data: true`.
- **Tests:** claim_requires_paid_order_at_issuing_business, coupon_is_single_use, coupon_only_valid_at_partner_business, coupon_expires_after_seven_days, redeem_respects_budget_and_one_benefit_per_order, redeem_is_idempotent_for_same_order, coupon_view_never_exposes_sensitive_data
- **Verify:** `uv run pytest -q app/tests/test_coupons.py app/tests/test_alliances.py`
- **Next step:** test rojo de `coupon_is_single_use`.

## HACK-054 · Cupones (negocio): "Escanear cupón" al cobrar

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C2, C5 · prueba de Dylan 2026-11-28: "el negocio escanea el cupón de alianza del cliente y se aplica el descuento"
- **Depends on:** HACK-053, HACK-052
- **Paths:** web/src/features/cobrar/
- **Freeze-Allowed:** yes
- **Acceptance:** En Cobrar, junto al campo del código de aliado, un botón **Escanear cupón**: abre la cámara y lee el QR del cupón del cliente (con `BarcodeDetector` si el navegador lo tiene; sin dependencias nuevas), y si no hay lector o permiso, se pide pegar o escribir el código del cupón., Al leer el cupón se muestra a quién da el descuento, cuánto y el nuevo total **antes** de confirmar; confirmar aplica el descuento con `POST /api/coupons/{token}/redeem`., Errores en español y sin perder el cobro: "Este cupón ya se usó", "Venció", "No vale en este negocio", "No hay presupuesto de la alianza"., Escribir el código de aliado a mano sigue funcionando igual., Recipe: form · Hero: el importe con el descuento aplicado., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** scan_coupon_button_next_to_alliance_code, scanned_coupon_shows_discount_before_confirm, coupon_errors_show_spanish_reason, manual_alliance_code_still_works, scan_falls_back_to_typed_code_without_camera
- **Verify:** `npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `scanned_coupon_shows_discount_before_confirm`.

## HACK-055 · Cupones (cliente): wallet, ganar el cupón en el negocio aliado y aplicarlo solo en el otro

- **Type:** feature
- **Priority:** P1
- **Estimate:** 90 min
- **Rubric / Spec:** C2, C5, C4 · prueba de Dylan 2026-11-28: wallet de cupones; acercar el celular al sticker del negocio 2 guarda el cupón; en el negocio 1 se aplica solo
- **Depends on:** HACK-053, HACK-049
- **Paths:** web/src/features/cupones/, web/src/features/pagar/, web/src/features/puntos/
- **Freeze-Allowed:** yes
- **Acceptance:** Pantalla **Mis cupones** (`#cupones`, grupo clientes): lista los cupones guardados en el navegador del cliente (sólo los tokens; el estado real se pide al servidor), con negocio donde vale, descuento y vencimiento, y un **QR grande** para que el negocio lo escanee. Estados: vigente, usado, vencido., **Ganar el cupón:** al acercar el celular al sticker del negocio que da el beneficio (punto de Puntos) y haber una orden pagada allí, el cupón se guarda solo y se avisa "Guardaste un cupón para [negocio aliado]"; si no hay pago verificado, se explica el motivo sin guardar nada., **Aplicarlo solo:** al abrir el punto de cobro (sticker de la caja o de la cuenta) del negocio donde vale, si el cliente trae un cupón vigente se aplica solo (o se elige entre varios) y se muestra el descuento antes de pagar., El wallet nunca guarda datos sensibles; si se borra el navegador sólo se pierde el acceso al token., Recipe: list · Hero: el cupón con su QR., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** wallet_lists_saved_coupons_with_status, wallet_shows_qr_for_valid_coupon, sticker_at_issuing_business_saves_coupon_when_paid, sticker_without_paid_order_explains_and_saves_nothing, point_at_partner_business_applies_valid_coupon_automatically
- **Verify:** `npm --prefix web test -- --run src/features/cupones src/features/pagar src/features/puntos && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `wallet_lists_saved_coupons_with_status`.
## HACK-056 · Adoptar el movimiento en Cierre, Cobrar y Dividir: esqueletos de carga y fundidos de "Pagado" y "Cuenta completa"

- **Type:** feature
- **Priority:** P1
- **Estimate:** 40 min
- **Rubric / Spec:** C5, C2 · prueba de Dylan 2026-11-28: "que la app se sienta muy fluida sin transiciones bruscas"; parte de HACK-048 recortada por la enmienda humana porque esos archivos eran de HACK-052
- **Depends on:** HACK-048, HACK-052
- **Paths:** web/src/features/cierre/, web/src/features/cobrar/, web/src/features/dividir/
- **Freeze-Allowed:** yes
- **Acceptance:** Usa `SkeletonList` y `FadeIn` de `web/src/lib/motion/` (HACK-048), sin crear animaciones nuevas por pantalla., Cierre: mientras carga `/closing/today` muestra un esqueleto del mismo tamaño que el contenido final y no el texto "Cargando tu día…"; no cambia de alto al llegar los datos., Cobrar: la pantalla completa "Pagado" entra con `FadeIn` y no aparece de golpe., Dividir: "Cuenta completa" entra con `FadeIn`; las cargas de la lista usan esqueleto., Con `prefers-reduced-motion` no hay desplazamiento (sólo cambio inmediato o fundido), Verificado a 390 y 1280 con y sin reduced motion., Recipe: shell · Hero: el cambio de estado a "Pagado"., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** cierre_loading_shows_skeleton_not_text, cobrar_pagado_overlay_uses_fade_in, dividir_cuenta_completa_uses_fade_in, reduced_motion_removes_translate_in_these_screens
- **Verify:** `npm --prefix web test -- --run src/features/cierre src/features/cobrar src/features/dividir && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `cierre_loading_shows_skeleton_not_text`.
## HACK-057 · Gastos: "Agregar gasto" siempre visible en Cierre y la pantalla de dictado se llama "Gastos"

- **Type:** fix
- **Priority:** P1
- **Estimate:** 40 min
- **Rubric / Spec:** C5, C4 · informe QA sin contexto 2026-11-28: "Registrar un gasto se logró, pero solo por Voz"; "dejar siempre visible Agregar gasto en Cierre y renombrar Voz como Gastos por voz"
- **Depends on:** HACK-047
- **Paths:** web/src/features/cierre/, web/src/features/voz/, web/src/features/negocio/nav.test.tsx, web/src/test/nav.test.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** Hoy "Agregar gasto" sólo aparece dentro del aviso "Faltan tus gastos": en cuanto hay un gasto, ya no hay forma de agregar otro desde Cierre. Debe haber un botón **Agregar gasto** y un enlace **Dictar gasto** **siempre visibles** en la sección de gastos de Cierre, con o sin aviso., El aviso "Faltan tus gastos" se conserva y sigue llevando a las mismas acciones., La entrada del menú que hoy dice "Voz" pasa a decir **Gastos** y el título de la pantalla a **Gastos por voz**; en móvil la etiqueta cabe sin recortarse; el orden del menú no cambia., La ruta `#voz` sigue funcionando (no se rompen enlaces ni el botón "Ver en Cierre")., Las pruebas del menú que nombran "Voz" se actualizan a "Gastos" (cambio autorizado de pruebas existentes por Dylan)., Recipe: form · Hero: el importe del gasto., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** add_expense_button_visible_even_with_expenses, dictate_expense_link_always_visible, nav_label_is_gastos_and_title_is_gastos_por_voz, voz_route_still_works
- **Verify:** `npm --prefix web test -- --run src/features/cierre src/features/voz src/features/negocio src/test && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `add_expense_button_visible_even_with_expenses`.

## HACK-058 · Cobrar: respuesta inmediata al pulsar "Cobrar" y sin cobros duplicados

- **Type:** fix
- **Priority:** P1
- **Estimate:** 30 min
- **Rubric / Spec:** C5, C4 · informe QA sin contexto 2026-11-28: "dar retroalimentación al pulsar Cobrar para evitar cobros duplicados" (quedaron 2 cobros de $1 pendientes)
- **Depends on:** HACK-052
- **Paths:** web/src/features/cobrar/
- **Freeze-Allowed:** yes
- **Acceptance:** Cuando **Cobrar** está deshabilitado (sin importe, importe en cero o importe inválido), un texto visible debajo explica por qué ("Escribe un importe para cobrar"), en lugar de dejar el botón apagado sin motivo (hallazgo del informe QA)., Al pulsar **Cobrar** el botón se desactiva en el mismo instante y muestra **"Creando tu cobro…"** (con indicador), de modo que un segundo toque no crea otro cobro., Un doble toque o un reintento por red lenta reutiliza la misma clave de idempotencia y produce **un solo cobro**., Si falla, el botón vuelve a estar activo con el mensaje de error actual y sin perder el importe tecleado., Si ya hay un cobro pendiente del mismo importe en el mismo puesto creado en los últimos 60 s, antes de crear otro se avisa "Ya tienes un cobro de $X pendiente: ¿abrirlo o crear otro?"., Con `prefers-reduced-motion` el indicador no se anima con desplazamiento., Recipe: form · Hero: el botón Cobrar y su estado., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** disabled_cobrar_explains_why, cobrar_button_disables_and_shows_creating_text, double_tap_creates_single_order, failure_reenables_button_and_keeps_amount, similar_recent_pending_order_asks_before_creating_another
- **Verify:** `npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `double_tap_creates_single_order`.

## HACK-059 · Inicio y roles: que quede claro si eres negocio o cliente y cómo entrar a tu propio negocio

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C4, C2 · informe QA sin contexto 2026-11-28: "explicar los roles y cómo entrar a tu propio negocio"; "la app abre directo en el negocio demo, no hay bienvenida y los roles de cliente y negocio comparten un solo menú"
- **Depends on:** HACK-040
- **Paths:** web/src/features/landing/, web/src/features/negocio/
- **Freeze-Allowed:** yes
- **Acceptance:** La portada tiene dos entradas claras y con el mismo peso: **Soy negocio** (cobrar, ver cuánto ganaste, gastos, aliados) y **Soy cliente** (encontrar dónde pagar, ver menús, mis cupones, dividir la cuenta). Cada una explica en una línea qué se puede hacer y lleva a su primera pantalla (`#cobrar` o `#explorar`)., **Entrar a mi negocio:** quien ya tiene negocio lo elige en "Mis puestos"; quien no, ve **Crear mi negocio** con nombre, giro y zona. El puesto activo se muestra siempre y se puede cambiar., El menú muestra primero los grupos del rol elegido (negocio o cliente) sin ocultar el otro; el rol se recuerda en el navegador., La primera vez se ve una guía de 3 pasos para el negocio (crear cobro, mostrar QR, ver el cierre) y una de 2 pasos para el cliente (encontrar negocio, pagar), que se puede cerrar y no vuelve a salir., Sin cuentas ni registro: nada se pide fuera de lo ya existente., Recipe: landing · Hero: las dos entradas Soy negocio / Soy cliente., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** landing_shows_business_and_client_entries, business_entry_goes_to_cobrar_and_client_entry_to_explorar, create_business_flow_from_landing, role_is_remembered_and_orders_menu_groups, first_time_guide_dismisses_and_stays_dismissed
- **Verify:** `npm --prefix web test -- --run src/features/landing src/features/negocio && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `landing_shows_business_and_client_entries`.

## HACK-060 · Perfil de ejemplo para Doña Rosa (descripción y menú con precios)

- **Type:** fix
- **Priority:** P1
- **Estimate:** 30 min
- **Rubric / Spec:** C5, C4 · informe QA sin contexto 2026-11-28: "su menú no se pudo ver porque Rosa no tiene uno publicado"; Rosa es el negocio de la demo
- **Depends on:** HACK-046
- **Paths:** app/fixtures/population/profiles.json, app/services/profile.py, app/tests/test_profile_rosa.py
- **Freeze-Allowed:** yes
- **Acceptance:** `GET /api/profile/rosa` devuelve una descripción corta, portada, menú de tacos con precios (4 a 6 productos, uno destacado) y horario de tianguis, marcado `demo_data: true`, sin WhatsApp ni CLABE ni dirección exacta., Sólo se crea cuando el perfil de Rosa está vacío: **nunca pisa lo que el dueño editó** en Mi página, y es idempotente al reiniciar., Los 36 perfiles de la red no cambian., Los precios son de ejemplo (sin costos internos)., Recipe: detail · Hero: portada con el nombre del negocio., Captura de `#perfil/rosa` a 390 y 1280; design-critic SHIP.
- **Tests:** rosa_profile_has_menu_and_description, rosa_profile_never_overwrites_owner_edits, rosa_profile_is_idempotent, rosa_profile_never_exposes_clabe
- **Verify:** `uv run pytest -q app/tests/test_profile_rosa.py app/tests/test_profile.py`
- **Next step:** test rojo de `rosa_profile_has_menu_and_description`.
## HACK-061 · Servidor: las peticiones simultáneas no deben dar 500 (SQLite sin espera por bloqueo y `init_db` en cada petición)

- **Type:** fix
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C5, C4, C3 · smoke de navegador en producción 2026-11-28: `GET /api/closing/today?business_id=rosa` con 12 peticiones simultáneas devolvió 500 en 10 de 12; con 8 mezcladas con perfil y alianzas, 6 de 8 fallaron; con una sola petición da 200. Explica el "Cierre a veces no carga" y que los números del día parezcan cambiar entre cargas.
- **Depends on:** HACK-002
- **Paths:** app/db.py, app/services/expenses.py, app/services/orders.py, app/tests/test_concurrency.py
- **Freeze-Allowed:** yes
- **Acceptance:** Causa probable (confirmar con la prueba roja antes de cambiar nada): cada petición que usa `expenses.get_conn` y `orders.database` llama a `init_db`, un `executescript` con todos los `CREATE TABLE`, sobre el mismo archivo SQLite; `db.connect` no fija espera por bloqueo ni modo WAL, y `orders.database` fija `busy_timeout` después de `init_db`, no antes., `db.connect` fija `PRAGMA busy_timeout` (15000 ms) **antes** de cualquier otra sentencia y `PRAGMA journal_mode = WAL`, y mantiene `foreign_keys = ON`., El esquema se crea una vez por proceso (marca por ruta de base de datos), no en cada petición; el arranque de la app sigue creándolo antes de atender la primera petición., Con 20 peticiones simultáneas a `GET /api/closing/today` **todas** responden 200 y con el mismo cuerpo; lo mismo con 20 mezcladas entre cierre, perfil, alianzas y creación de cobro con `Fake` de pey., Sin cambios en el esquema ni en los contratos HTTP; las pruebas existentes siguen verdes; sin pruebas editadas., Documentar en una línea en `docs/DEPLOY.md` que la base usa WAL (no hace falta tocar ese archivo si ya lo dice otro; avisar en la nota de `done`).
- **Tests:** concurrent_closing_reads_all_return_200, concurrent_mixed_requests_do_not_fail, init_db_runs_once_per_process, connection_sets_busy_timeout_before_schema_and_wal
- **Verify:** `uv run pytest -q app/tests`
- **Next step:** test rojo de `concurrent_closing_reads_all_return_200` con 20 hilos y una base en archivo temporal.

## HACK-062 · Aliados: sin salto de diseño al cargar en móvil

- **Type:** fix
- **Priority:** P2
- **Estimate:** 30 min
- **Rubric / Spec:** C5 · smoke de navegador 2026-11-28: `#aliados` mide CLS 0.35 a 0.43 a 390 px (el resto de pantallas mide 0 a 0.03); el criterio de HACK-048 era "sin saltos de diseño"
- **Depends on:** HACK-048
- **Paths:** web/src/features/aliados/
- **Freeze-Allowed:** yes
- **Acceptance:** Mientras cargan las alianzas se reserva el alto final con un esqueleto de `web/src/lib/motion/` (`SkeletonList`), y al llegar los datos la lista no cambia de alto ni empuja el contenido de abajo., El deslizador de descuento, el formulario y los negocios sugeridos aparecen sin desplazar lo que ya se ve., Con `prefers-reduced-motion` sin desplazamientos., CLS de `#aliados` a 390 y 1280 por debajo de 0.1 (se mide en el navegador con `PerformanceObserver` de `layout-shift` y se anota en la nota de `done`)., Recipe: list · Hero: lista de alianzas., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** aliados_loading_renders_skeleton_with_final_height, aliados_list_does_not_shift_content_below
- **Verify:** `npm --prefix web test -- --run src/features/aliados && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `aliados_loading_renders_skeleton_with_final_height`.
## HACK-063 · Ver alianzas: "Volver" real y que al tocar un aliado se seleccione ese aliado

- **Type:** fix
- **Priority:** P1
- **Estimate:** 40 min
- **Rubric / Spec:** C5, C2 · informe QA con contexto 2026-11-28 (R2-1): "Fonda no aparece y no hay Volver"; comprobado en producción: la red del perfil lista a Fonda, no ofrece ningún Volver y al tocar a Fonda se llega a `#explorar/rosa` (el negocio de origen) y no a Fonda
- **Depends on:** HACK-051
- **Paths:** web/src/features/explorar/, web/src/features/perfil/ProfileView.tsx, web/src/features/perfil/alianzas.test.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** La red de alianzas del perfil y la vista de Explorar abierta desde ella muestran un botón **Volver** visible que regresa a donde se estaba (el perfil de origen o la lista), sin perder el scroll., Tocar un aliado lo **selecciona a él** (`#explorar/<id del aliado>`): su marcador y su tarjeta de vista previa se ven, incluso si está fuera del radio inicial de 5 km (por ejemplo Fonda a 18.7 km)., Todo aliado que aparece en la red aparece también en el mapa al seleccionarlo, a 390 y 1280., Desde el aliado se puede seguir su propia red y volver paso a paso., Recipe: map · Hero: la red de alianzas del negocio., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** alliance_network_has_visible_back_button, tapping_partner_selects_the_partner_not_the_origin, far_partner_marker_and_card_visible_after_selecting, back_returns_to_origin_profile
- **Verify:** `npm --prefix web test -- --run src/features/explorar src/features/perfil && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `tapping_partner_selects_the_partner_not_the_origin`.

## HACK-064 · Accesibilidad: todos los controles con nombre en todos los estados

- **Type:** fix
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5 · informe QA con contexto 2026-11-28 (R2-6): "varios botones no tienen nombre accesible"; el estado inicial de las 12 pantallas ya está limpio (comprobado con Playwright a 390 px), así que los controles sin nombre están en otros estados
- **Depends on:** HACK-057, HACK-058, HACK-063
- **Paths:** web/src/lib/ui/, web/src/features/cobrar/, web/src/features/dividir/, web/src/features/puntos/, web/src/features/explorar/, web/src/features/cupones/
- **Freeze-Allowed:** yes
- **Acceptance:** Se recorren estas pantallas en sus estados con datos: Cobrar con el QR abierto, Dividir con partes y carrusel, Puntos con la lista y el formulario, Explorar con la tarjeta de vista previa y los controles del mapa, Mis cupones con un cupón y la hoja "Más" del menú., Todo botón, enlace, campo y marcador interactivo tiene nombre accesible (texto, `aria-label` o etiqueta), sin nombres genéricos como "button" o "Marker"., Una prueba automática recorre esos estados y **falla** si encuentra un control interactivo visible sin nombre., El foco con teclado es visible en todos los controles y el orden del tabulador es lógico., Sin dependencias nuevas (no `axe-core`: la verificación se escribe con consultas del propio testing-library)., Recipe: list · Hero: la lista de controles de la pantalla revisada., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** cobrar_open_qr_controls_have_names, dividir_parts_controls_have_names, puntos_list_controls_have_names, explorar_card_and_map_controls_have_names, cupones_and_more_sheet_controls_have_names
- **Verify:** `npm --prefix web test -- --run src/lib src/features/cobrar src/features/dividir src/features/puntos src/features/explorar src/features/cupones && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `cobrar_open_qr_controls_have_names`.
## HACK-065 · Perfil inexistente: "Este negocio no existe" en vez de un error de red

- **Type:** fix
- **Priority:** P1
- **Estimate:** 20 min
- **Rubric / Spec:** C5, C4 · informe QA 2026-11-28 (R2-8): `#perfil/noexiste` dice "No pudimos cargar este negocio…" como si fuera un error de red
- **Depends on:** HACK-063
- **Paths:** web/src/features/perfil/, web/src/features/explorar/
- **Freeze-Allowed:** yes
- **Acceptance:** Un negocio que no existe (respuesta 404 de `GET /api/profile/<id>`) muestra **"Este negocio no existe"** con un enlace a Explorar; un fallo de red u otro error del servidor sigue diciendo "No pudimos cargar este negocio. Revisa tu conexión." con **Reintentar**., La app no se rompe y el menú sigue funcionando en ambos casos., Recipe: detail · Hero: el mensaje de error., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** missing_business_shows_does_not_exist_message, network_error_keeps_retry_message, missing_business_links_to_explorar
- **Verify:** `npm --prefix web test -- --run src/features/perfil src/features/explorar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `missing_business_shows_does_not_exist_message`.

## HACK-066 · Aviso de voz "Recibiste $X" cuando se confirma un pago

- **Type:** feature
- **Priority:** P1
- **Estimate:** 45 min
- **Rubric / Spec:** C2, C5 · informe QA y de innovación 2026-11-28 (idea 1, tipo Soundbox de Paytm pero sin aparato): quita el miedo de "¿ya me pagaron?"; IDEA.md ya promete que el teléfono del comerciante "suena" al pagar
- **Depends on:** HACK-058
- **Paths:** web/src/features/cobrar/
- **Freeze-Allowed:** yes
- **Acceptance:** Al pasar un cobro a "Pagado" en Cobrar, además del sonido y la vibración actuales, el navegador dice en voz alta **"Recibiste 100 pesos"** (importe real, con pesos y centavos: "Recibiste treinta y cinco pesos con cincuenta centavos") con `speechSynthesis`, voz en español de México si existe y en español si no., Un interruptor visible **"Aviso de voz"** (activado por defecto) permite silenciarlo y se recuerda en el navegador., Si el navegador no tiene `speechSynthesis` o la voz falla, no hay error ni pantalla rota: queda el sonido actual., Se dice una sola vez por cobro, aunque la pantalla se vuelva a renderizar., Sin dependencias nuevas ni envío de datos a terceros., Recipe: detail · Hero: la pantalla "Pagado"., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** paid_order_speaks_received_amount_once, voice_toggle_mutes_and_persists, missing_speech_synthesis_does_not_break_paid_screen, amount_is_spoken_in_pesos_and_centavos
- **Verify:** `npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `paid_order_speaks_received_amount_once` con `speechSynthesis` simulado.

## HACK-067 · Explorar: agrupar los pines que se encimen, sin dependencias nuevas

- **Type:** feature
- **Priority:** P2
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C2 · informe QA 2026-11-28 (H8, R2-11): "muchos pines encimados en un punto"; sólo si sobra tiempo
- **Depends on:** HACK-063
- **Paths:** web/src/features/explorar/
- **Freeze-Allowed:** yes
- **Acceptance:** Con el zoom inicial, los negocios muy cercanos se agrupan en un círculo con el número de negocios; al tocarlo, el mapa acerca hasta separarlos; al acercar lo suficiente se ven los pines individuales., El agrupamiento se calcula con una cuadrícula según el nivel de zoom, sin agregar librerías (no `leaflet.markercluster`: tocaría `package.json` y su lockfile)., Un negocio seleccionado o con la tarjeta abierta nunca queda oculto dentro de un grupo., Los filtros y la tarjeta de vista previa siguen funcionando igual a 390 y 1280., Recipe: map · Hero: el mapa con grupos., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** nearby_businesses_are_grouped_with_count, tapping_group_zooms_in, selected_business_is_never_hidden_in_group, filters_still_apply_to_groups
- **Verify:** `npm --prefix web test -- --run src/features/explorar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `nearby_businesses_are_grouped_with_count`.

## HACK-068 · Cierre: recomendaciones marcadas como ejemplo y simulador plegado

- **Type:** fix
- **Priority:** P2
- **Estimate:** 30 min
- **Rubric / Spec:** C5 · informe QA 2026-11-28 (H10, H11): los datos de ejemplo se mezclan con acciones reales (Confirmar/Descartar) y el simulador de 4 pasos estorba a quien sólo quiere cerrar el día; sólo si sobra tiempo
- **Depends on:** HACK-057
- **Paths:** web/src/features/cierre/
- **Freeze-Allowed:** yes
- **Acceptance:** Las Recomendaciones con datos de ejemplo llevan la marca visible **"Datos de ejemplo"** en cada tarjeta, y sus botones Confirmar/Descartar dicen qué afectan ("Confirmar recordatorio")., El simulador de promoción aparece **plegado** por defecto bajo un título "Simular una promoción" y se abre al tocarlo, sin cambiar su lógica., El cierre del día (ventas, gastos, utilidad, pendientes) queda primero y completo sin hacer scroll en 390 px hasta la utilidad., Recipe: list · Hero: la utilidad estimada., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** recommendations_show_sample_data_mark, simulator_is_collapsed_by_default, simulator_opens_and_still_calculates
- **Verify:** `npm --prefix web test -- --run src/features/cierre && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `simulator_is_collapsed_by_default`.

## HACK-069 · Documento para el jurado: riesgos, objeciones y respuestas (cifras sin verificar)

- **Type:** docs
- **Priority:** P1
- **Estimate:** 40 min
- **Rubric / Spec:** C1, C3, C6 · informe de ataque y defensa 2026-11-28: preguntas que un jurado o inversionista haría; AGENTS.md prohíbe inventar cifras, así que cada dato externo va marcado
- **Depends on:** HACK-016
- **Paths:** docs/RIESGOS-JURADO.md
- **Freeze-Allowed:** yes
- **Acceptance:** `docs/RIESGOS-JURADO.md` lista las objeciones del informe con su respuesta: quién paga y por qué (CoDi no cobra comisión; ingresos posibles por visibilidad, página/menú o paquete de aliados y cupones, nunca por el QR), medio de pago poco usado, huevo y gallina de comercios y clientes, usuarios informales y rastro bancario, regulación (certificación ante Banxico, CoDi para persona física, LFPDPPP), diez minutos de vigencia, cupones en el navegador (el token vive ahí; la verdad está en el servidor) y demo compartido., Cada cifra o afirmación externa lleva su enlace **y la etiqueta "sin verificar"** salvo que alguien la verifique; ninguna se presenta como dato propio ni se usa en la demo sin verificar., Una sección "Lo que todavía no sabemos" con las preguntas abiertas para Dylan: persona física con CoDi, certificación, modelo de ingresos, piloto de 8 a 15 puestos de un barrio., Una sección "Limitaciones conocidas del demo" honesta: base que se reinicia en cada despliegue, datos compartidos entre visitantes, Render gratuito que se duerme ~1 minuto., Sin cambios de código., Recipe: n/a · Hero: n/a.
- **Tests:** none
- **Verify:** `bash .uak/bin/smoke-project`
- **Next step:** crear `docs/RIESGOS-JURADO.md` con el índice de objeciones.
## HACK-070 · Menú de escritorio: sin scroll horizontal con las 11 entradas

- **Type:** fix
- **Priority:** P1
- **Estimate:** 45 min
- **Rubric / Spec:** C5, C4 · informe QA corrida 3 (H5, R2-9, R3-5) y medición propia en producción 2026-11-28: el contenedor del menú mide 1075 px con 11 entradas que ocupan 1251 px, igual a 1280, 1440 y 1920 de ancho, así que Dividir queda a medias y hay scroll horizontal
- **Depends on:** HACK-059
- **Paths:** web/src/lib/ui/NavBar.tsx, web/src/lib/ui/NavBar.test.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** A 1280, 1440 y 1920 px el menú superior no tiene scroll horizontal ni entradas cortadas: sus 11 entradas caben, o las menos usadas pasan a un botón **Más** con la misma lista que ya usa el menú móvil, sin ocultar Cobrar, Cierre ni Explorar., La causa es el ancho máximo del contenedor (1075 px) frente al contenido (1251 px): corregirla de raíz (más ancho disponible, menos relleno entre entradas o la entrada **Más**) y no con un `overflow` nuevo., El menú móvil de 5 entradas no cambia, ni las etiquetas ni el orden de los grupos; las pruebas existentes del menú no se editan (lo que haga falta se prueba en un archivo nuevo)., `lib/ui/` lo importan otras tareas: no cambiar props ni exports., Recipe: shell · Hero: la barra de navegación., Captura a 1280, 1440 y 390; design-critic SHIP.
- **Tests:** desktop_menu_has_no_horizontal_overflow_with_all_entries, overflow_entries_move_under_mas_button, primary_entries_always_visible, mobile_menu_unchanged
- **Verify:** `npm --prefix web test -- --run src/lib src/test && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `desktop_menu_has_no_horizontal_overflow_with_all_entries` midiendo `scrollWidth` frente a `clientWidth`.

## HACK-071 · Pulido de Cobrar y Dividir: "Pedir por celular", "Aviso de voz" y "$0.50"

- **Type:** fix
- **Priority:** P1
- **Estimate:** 30 min
- **Rubric / Spec:** C5, C4 · informe QA corrida 3 (R3-1, R2-5, R3-6, R3-4)
- **Depends on:** HACK-066
- **Paths:** web/src/features/cobrar/, web/src/features/dividir/
- **Freeze-Allowed:** yes
- **Acceptance:** En **Pedir por celular**, un número inválido (por ejemplo "123") muestra **"Escribe un número de 10 dígitos"** junto al campo y el botón Enviar explica por qué está deshabilitado; con 10 dígitos se habilita., El interruptor **Aviso de voz** lleva un texto breve que dice qué hace ("Dice en voz alta cuánto recibiste cuando te pagan") y su estado se lee por nombre accesible., Dividir muestra siempre dos decimales: dividir $1 en 2 da **"$0.50"** y no "$0.5"; revisar el resto de importes de la pantalla., Sin cambios de lógica de cobros ni de dividir., Recipe: form · Hero: el campo de celular y su mensaje., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** invalid_phone_shows_ten_digits_message, voice_toggle_has_explanatory_text, dividir_amounts_always_show_two_decimals
- **Verify:** `npm --prefix web test -- --run src/features/cobrar src/features/dividir && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `dividir_amounts_always_show_two_decimals` con $1 en 2 partes.
## HACK-072 · Rutas desconocidas y marcado del menú: sin pantallas mudas ni dos opciones activas

- **Type:** fix
- **Priority:** P1
- **Estimate:** 35 min
- **Rubric / Spec:** C5, C4 · informe QA corrida 4 (R4-1, R4-2, R4-5): `#gastos` y `#rutainventada` abren Cobrar en silencio; "Inicio" y "Más" se marcan a la vez; el botón central de la barra inferior no tiene nombre en Cobrar
- **Depends on:** HACK-070
- **Paths:** web/src/App.tsx, web/src/lib/ui/NavBar.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** Una ruta que no existe (`#rutainventada`) muestra una pantalla **"No encontramos esa página"** con botones a **Inicio** y **Cobrar**, y no abre Cobrar en silencio; la URL no se reescribe a otra cosa., Alias razonables llevan a su pantalla real: `#gastos` abre la de gastos (`#voz`) y la URL se corrige a la real., Con la hoja **Más** abierta solo queda marcada **Más**; al cerrarla vuelve a marcarse la pantalla actual., El botón central de la barra inferior tiene nombre accesible en todas las pantallas, también en Cobrar., Las rutas válidas (`#cobrar`, `#cierre`, `#explorar`, `#perfil/<id>`, `#pagar/<id>`, `/pagar/<id>`) no cambian de comportamiento; sin cambios de props ni exports en `lib/ui/`., Recipe: detail · Hero: el mensaje de ruta no encontrada., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** unknown_route_shows_not_found_with_links, gastos_alias_opens_voz_and_fixes_url, mas_sheet_marks_only_mas, center_button_has_accessible_name_in_cobrar, valid_routes_unchanged
- **Verify:** `npm --prefix web test -- --run src/lib src/test src/App && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `unknown_route_shows_not_found_with_links`.

## HACK-073 · Cobrar en móvil: el QR sobrevive a recargar, los pendientes aparecen al instante y los botones del QR se ven

- **Type:** fix
- **Priority:** P1
- **Estimate:** 45 min
- **Rubric / Spec:** C5, C4 · informe QA corrida 4 (R4-3, R4-6, R4-7, R4-8): recargar en `#cobrar/qr` pierde el QR; tras "Nuevo cobro" los chips de pendientes no aparecen hasta volver a entrar; los botones quedan una pantalla debajo del QR en móvil; el nombre accesible de "Pedir por celular" no coincide con su texto visible
- **Depends on:** HACK-071
- **Paths:** web/src/features/cobrar/
- **Freeze-Allowed:** yes
- **Acceptance:** Al recargar con el QR abierto vuelve a verse **ese QR**: el id del cobro queda en la ruta (`#cobrar/qr/<id>`) y se pide al servidor; si el cobro ya no existe o venció, se explica y se vuelve al teclado., Tras pulsar **Nuevo cobro**, el recuadro **"Tienes N cobros pendientes"** aparece de inmediato con el cobro anterior, sin salir y volver a entrar., En móvil, **Abrir página de pago**, **Pedir por celular**, **Dividir este cobro** y **Nuevo cobro** se ven sin bajar una pantalla desde el QR (junto o encima de él), con objetivos táctiles de al menos 44 px., El nombre accesible de **Pedir por celular** empieza por su texto visible (por ejemplo "Pedir por celular al cliente")., Un cobro pagado, vencido o inexistente en la ruta no rompe la pantalla., Recipe: detail · Hero: el QR y sus acciones., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** reload_on_qr_route_restores_same_order, expired_order_on_qr_route_explains_and_returns_to_keypad, new_order_shows_pending_chips_immediately, qr_actions_are_visible_without_scrolling_on_mobile, push_to_phone_accessible_name_starts_with_visible_text
- **Verify:** `npm --prefix web test -- --run src/features/cobrar && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `reload_on_qr_route_restores_same_order`.
## HACK-074 · El push queda apagado por defecto y la config del plan existe

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-0 y §Preparación común
- **Depends on:** None
- **Paths:** app/config.py, app/routers/push.py, app/tests/conftest.py, app/tests/test_push_switch.py, docs/propuestas/
- **Freeze-Allowed:** no
- **Acceptance:** `Settings` declara en este PR, con su forma final, todos los campos del plan (ninguna otra tarea edita config.py): MAX_CHARGE_CENTS=15 (`Field(15, gt=0, le=100000)`), PUSH_ENABLED=false, PUSH_HASH_SECRET (sin default: falla cerrado), PUSH_PER_NUMBER_HOUR=3, PUSH_PER_IP_HOUR=30, PUSH_GLOBAL_HOUR=60, PUSH_GLOBAL_DAY=300, PUSH_NEW_BUSINESS_DAY=10, PUSH_ROSA_HOUR=10, BUSINESS_CREATE_PER_HOUR=5, TRUSTED_PROXY_HOPS=1, COOKIE_SECURE=true, DEMO_ENDPOINTS_ENABLED=false, PEY_DIRECT_PAYOUT_ENABLED=false, TEAM_WHATSAPP=""., Con el interruptor apagado `POST /api/orders/{id}/push` responde 503 "Por ahora no se puede pedir el pago al celular. Paga con el QR desde otro celular o con tu app del banco." antes de leer la base y sin llamar a pey; con PUSH_ENABLED=true el comportamiento actual no cambia., `app/tests/conftest.py` (hoy vacío) gana un fixture autouse que fija para todos los tests: MAX_CHARGE_CENTS=100000, PUSH_ENABLED=true, PUSH_HASH_SECRET=test-secret, COOKIE_SECURE=false, DEMO_ENDPOINTS_ENABLED=true, PEY_DIRECT_PAYOUT_ENABLED=true. Ninguna tarea posterior toca conftest.py. No se edita ninguna aserción existente., Sube a `docs/propuestas/` los archivos PROPUESTA-v6.md y DECISIONES-DYLAN.md del loop (fuente: /Users/dylanmartinezcastillo/Documents/Repositorios/Hackathon/negosocios-propuesta-v6/).
- **Tests:** test_push_disabled_by_default_returns_503, test_push_disabled_never_calls_pey, test_push_enabled_flag_restores_current_behavior
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_push_switch.py app/tests/test_push.py && test -s docs/propuestas/PROPUESTA-v6.md`
- **Next step:** copiar los dos .md a docs/propuestas/ y escribir test_push_disabled_by_default_returns_503 (con monkeypatch.delenv("PUSH_ENABLED")) en rojo.

## HACK-075 · Ningún cobro puede pasar de $0.15 (tope duro en servidor)

- **Type:** bug
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-1
- **Depends on:** HACK-074
- **Paths:** app/schemas/__init__.py, app/services/pey.py, app/main.py, render.yaml, app/routers/orders.py, app/tests/test_max_charge.py, app/tests/test_health.py
- **Freeze-Allowed:** no
- **Acceptance:** `create_app()` construye `Settings()` una vez; con MAX_CHARGE_CENTS no numérico, ≤0 o >100000 la app no arranca (ValidationError al importar app.main)., `OrderCreate.amount_cents` mayor al tope → 422 "En esta demo solo se puede cobrar hasta $0.15. Pon un monto de $0.15 o menos." (importe del texto sale de la variable)., `HttpPeyClient.create_qr` y `create_push` (y el Fake) lanzan PeyError("AMOUNT_ABOVE_CAP") antes de cualquier llamada de red; comparan en centavos enteros (`round(amount_mxn*100)`); aplica a todos los negocios incluida "rosa" y a splits., Ruta nueva `GET /api/health/limits` → `{"max_charge_cents": int, "push_enabled": bool}` leyendo get_settings(); `/api/health` NO cambia (test_health.py:19 exige igualdad exacta)., `render.yaml` fija `MAX_CHARGE_CENTS` con `value: "15"` y no declara DEMO_ENDPOINTS_ENABLED ni PEY_DIRECT_PAYOUT_ENABLED. routers/orders.py solo si hace falta una línea en get_pey_client., Los tests que ejercen el tope hacen setenv MAX_CHARGE_CENTS=15 y prueban con 15 y 16 centavos.
- **Tests:** test_order_above_cap_returns_422, test_order_at_cap_is_accepted, test_cap_applies_to_rosa_and_new_business, test_http_adapter_rejects_above_cap_before_network, test_http_adapter_push_rejects_above_cap, test_split_cannot_exceed_cap, test_invalid_env_cap_fails_closed, test_settings_defaults_with_clean_env, test_health_limits_exposes_cap_and_push_flag, test_render_pins_cap_to_15, test_module_import_fails_with_invalid_cap
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_max_charge.py app/tests/test_pey_amounts.py app/tests/test_orders.py app/tests/test_pey.py app/tests/test_health.py`
- **Next step:** rojo de test_order_above_cap_returns_422 con setenv MAX_CHARGE_CENTS=15 y amount_cents=16.

## HACK-076 · Cobrar avisa el tope de $0.15 y muestra el error legible

- **Type:** feature
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C4 · docs/propuestas/PROPUESTA-v6.md §HD-1w
- **Depends on:** HACK-075, HACK-005
- **Paths:** web/src/features/cobrar/index.tsx, web/src/lib/api.ts, web/src/lib/api.test.ts, web/src/features/cobrar/cobrar.test.tsx, web/src/features/cobrar/tope.test.tsx
- **Freeze-Allowed:** no
- **Acceptance:** Recipe: flow · Hero: el campo de importe con el aviso del tope., Bajo el importe: "En esta demo solo se puede cobrar hasta $0.15. Pon un monto de $0.15 o menos." (valor leído de /api/health/limits); un importe mayor se bloquea con ese texto; un 422 del servidor muestra su mensaje, nunca un error genérico., Si /api/health/limits falla o no trae max_charge_cents numérico, el formulario no bloquea ni muestra el texto (decide el servidor)., `rg '\$20|\$200' web/src` sin resultados., Edición pre-autorizada por Dylan (uak allow --tests): cobrar.test.tsx :54, :62-66 y :80-81 buscan la llamada por método y URL en vez de por posición; ninguna aserción de comportamiento se debilita.
- **Tests:** cobrar_muestra_el_tope_de_15_centavos, cobrar_bloquea_importes_mayores_al_tope, api_traduce_el_422_de_tope_a_texto_legible
- **Verify:** `npm --prefix web test -- --run src/features/cobrar src/lib/api.test.ts && ! rg -n '\$20|\$200' web/src`
- **Next step:** rojo de cobrar_bloquea_importes_mayores_al_tope en tope.test.tsx.

## HACK-077 · Un webhook firmado con secreto vacío se rechaza

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-2
- **Depends on:** None
- **Paths:** app/routers/webhooks.py, app/services/pey_webhook.py, app/tests/test_webhook_secret.py
- **Freeze-Allowed:** no
- **Acceptance:** `verify_webhook` lanza error si, quitando "whsec_", el resto no decodifica en base64 estricto a ≥16 bytes (cubre "", "whsec_", espacios, base64 inválido), antes de construir Webhook; el chequeo también corre al arrancar y loguea una línea sin el valor., Con secreto degenerado, un evento firmado con clave vacía → 401 y ninguna orden cambia; con secreto válido el flujo sigue igual.
- **Tests:** test_degenerate_secret_rejects_forged_signature_401, test_empty_secret_never_marks_order_paid, test_valid_secret_still_accepted
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_webhook_secret.py app/tests/test_webhooks.py app/tests/test_pey.py app/tests/test_payments_real_payload.py`
- **Next step:** rojo de test_degenerate_secret_rejects_forged_signature_401 parametrizado con "", "whsec_", " ", "whsec_!!".

## HACK-078 · El cobro al celular no se puede usar para acosar ni duplicar

- **Type:** bug
- **Priority:** P0
- **Estimate:** 3 h
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-3
- **Depends on:** HACK-074
- **Uses contract:** HACK-075
- **Paths:** app/routers/push.py, app/services/push_guard.py, app/services/payments.py, app/services/orders.py, app/db.py, app/tests/test_push_guard.py, app/tests/test_push.py
- **Freeze-Allowed:** no
- **Acceptance:** Concepto del push fijo "Negosocios · Pago"; el concepto del QR (services/orders.py, solo la línea del concepto) se sanea: sin URLs, "@", ≥6 dígitos seguidos ni nombres de bancos de una lista corta; si se descarta, "Negosocios · Pago"., Tope por número con HMAC-SHA256 (PUSH_HASH_SECRET; si falta → 503, falla cerrado); 3/hora; el número completo nunca se guarda ni se loguea (phone_hash + phone_last4)., Topes: global 60/h y 300/día; cubo propio de "rosa" 10/h; por IP 30/h (client_ip toma X-Forwarded-For de Render: última entrada menos TRUSTED_PROXY_HOPS, nunca la primera); negocio sin ventas pagadas 10 push/día. Excedido → 429 con salida por QR. Contadores en SQLite (se reinician con la base: declarado)., Un push vivo por orden: mismo número → 200 {"already_sent": true, "seconds_left": n}; otro número → 409 "Alguien ya está pagando este cobro. Si nadie lo aprueba, se libera en X min. Mientras, puedes pagar con el QR.", Solo orden pending, no dividida y con ≥360 s según expires_at (si no hay expires_at la regla no aplica); si no → 409 "Este cobro ya casi vence. Pídele al negocio uno nuevo, o paga con el QR.", Orden fijo: 503 apagado, 422 formato, tope IP, 404 orden, 409 estado/tiempo/dividida, push vivo, tope por número, cuarentena y cubos; luego RESERVA con BEGIN IMMEDIATE (contar e insertar en la misma transacción) y solo entonces pey. Si pey falla, la reserva cuenta. 409/422/404 no consumen cubos., Al integrar, el push sigue apagado hasta que Dylan lo active. Si el sábado 14:00 no cierra: se recortan IP y cuarentena (declarado)., Edición pre-autorizada por Dylan (uak allow --tests): test_push.py:62, concepto "Tacos" → "Negosocios · Pago". Ninguna otra aserción existente cambia.
- **Tests:** test_push_concept_is_fixed, test_qr_concept_is_sanitized, test_phone_hash_not_plain, test_missing_hash_secret_fails_closed, test_per_number_cap_3_per_hour, test_global_cap_hour_and_day, test_per_ip_cap_30_per_hour, test_forged_xff_does_not_change_bucket, test_new_business_quarantine_10_per_day, test_rosa_has_own_bucket, test_one_live_push_per_order_same_number_returns_status, test_one_live_push_other_number_409, test_push_rejected_under_360s, test_push_rejected_when_split_or_not_pending, test_phone_never_in_db_or_logs, test_concurrent_pushes_never_exceed_caps, test_rejected_requests_do_not_consume_global_bucket, test_push_without_expires_at_skips_time_rule
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_push_switch.py app/tests/test_orders.py`
- **Next step:** rojo de test_concurrent_pushes_never_exceed_caps (10 hilos, exactamente 1 llamada al Fake).

## HACK-079 · Solo el dueño cambia su puesto: protección, puntos y cobros

- **Type:** feature
- **Priority:** P0
- **Estimate:** 3 h
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-4 y §HD-4a
- **Depends on:** HACK-074, HACK-076, HACK-005
- **Uses contract:** HACK-078
- **Paths:** app/services/owner_auth.py, app/routers/businesses.py, app/routers/points.py, app/routers/orders.py, web/src/lib/api.ts, web/src/lib/business.ts, web/src/features/cobrar/index.tsx, web/src/features/cobrar/proteger.test.tsx, app/tests/test_owner_auth.py
- **Freeze-Allowed:** no
- **Acceptance:** Recipe: flow · Hero: el aviso "Protege tu puesto"., owner_auth: cookie owner_<business_id> HttpOnly, SameSite=Lax, Secure según COOKIE_SECURE, Path=/, Max-Age=31536000; en base solo SHA-256 en businesses.owner_key_hash (ensure_owner_column idempotente, sin tocar db.py); compare_digest. Hash NULL = abierto como hoy; con hash: sin cookie 401, clave de otro negocio 403 (se valida el negocio del recurso)., POST /api/businesses crea negocio y hash en la MISMA transacción y entrega cookie; 5 negocios nuevos/hora por IP → 429. POST /api/businesses/{id}/claim una sola vez si hash NULL; "rosa" 403; segunda vez 409. GET /api/businesses/{id}/owner-status → {protected, is_owner}., Exigencia en POST /api/points, DELETE /api/points/{id}, POST /api/points/{id}/orders, POST /api/orders; "rosa" solo crea orden y la asigna., Textos al dueño (nunca el detalle crudo): 401 "Solo el dueño del puesto puede hacer esto, desde el celular donde lo creó. Si cambiaste de celular, toca «Crear mi negocio» y arma tu puesto otra vez."; 403 "Este puesto es de otra persona. Abre el tuyo desde el celular donde lo creaste."; 403 rosa "Este es el puesto de ejemplo. Aquí no se puede cambiar eso. Crea el tuyo."; 409 claim "Este puesto ya está protegido. Si es tuyo, ábrelo desde el celular donde lo protegiste."; 429 "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar."; 404 "No encontramos tu puesto: la demo se reinició y tu puesto se borró. Toca «Crear mi negocio» para armarlo otra vez (tarda un minuto)." Nunca cae a "rosa" en silencio., Cobrar: aviso con role="status" (nunca alert) solo si protected === false: "Protege tu puesto" / "Toca el botón y solo tu celular podrá cambiar tu puesto y cobrar. No lo hagas en un celular prestado." / botón "Proteger mi puesto" / éxito "Listo. Tu puesto quedó protegido en este celular." y siempre "Es una demo: si la app se actualiza o se duerme, tu puesto se borra y hay que crearlo otra vez." (también antes de crear el puesto). fetch con credentials: "same-origin". Ningún PR exige clave sin claim y aviso integrados.
- **Tests:** test_create_business_sets_owner_cookie, test_claim_once_only, test_claim_rosa_forbidden, test_points_require_owner_when_hash_set, test_points_open_when_hash_null, test_other_business_key_is_403, test_create_order_requires_owner_when_hash_set, test_rosa_allows_order_and_attach_but_not_point_changes, test_business_creation_cap_5_per_hour_429, test_owner_status, test_owner_cookie_flags, muestra_protege_tu_puesto_y_llama_a_claim, error_401_muestra_texto_de_dueno, errores_403_409_429_en_espanol, error_404_de_puesto_no_cae_a_rosa
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_orders.py app/tests/test_businesses_multi.py && npm --prefix web test -- --run src/features/cobrar src/lib`
- **Next step:** rojo de test_points_require_owner_when_hash_set.

## HACK-080 · Solo el dueño cambia cuenta de cobro, perfil y red

- **Type:** bug
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-4b
- **Depends on:** HACK-079
- **Paths:** app/routers/payout_accounts.py, app/routers/profile.py, app/routers/network.py, app/tests/test_owner_routes.py
- **Freeze-Allowed:** no
- **Acceptance:** PUT/GET /api/businesses/{id}/payout-account, PUT /api/profile/{id}, PUT /api/network/{id} exigen dueño (regla de HACK-079); "rosa": payout solo lectura, 403 en PUT., GET de payout no devuelve datos bancarios a quien no es dueño de un puesto con hash., radius_km con máximo 50 (Query(ge=0, le=50)) → 422 por encima.
- **Tests:** test_payout_put_get_require_owner, test_profile_put_requires_owner, test_network_put_requires_owner, test_rosa_payout_readonly_profile_forbidden, test_radius_above_max_is_422
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_owner_routes.py app/tests/test_payout_accounts.py app/tests/test_profile.py app/tests/test_profile_rosa.py app/tests/test_network.py`
- **Next step:** rojo de test_payout_put_get_require_owner.

## HACK-081 · Cierre, liquidación, división y pendientes son solo del dueño

- **Type:** bug
- **Priority:** P1
- **Estimate:** 90 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-4c
- **Depends on:** HACK-079, HACK-080, HACK-082, HACK-084
- **Paths:** app/routers/closing.py, app/routers/payout_accounts.py, app/routers/splits.py, app/routers/points.py, app/tests/test_route_surface.py
- **Freeze-Allowed:** no
- **Acceptance:** Cierre, GET /api/orders/{id}/settlement, split (GET y POST) y /api/points/pending-orders exigen dueño del negocio de la orden., Las rutas por ID de orden responden el mismo 404 y el mismo cuerpo ("No encontramos ese cobro. Puede que no sea de tu puesto.") para inexistente, sin cookie y cookie ajena., GET /api/points?business_id= sigue público solo con id y etiqueta., Test de superficie: recorre app.routes y falla si una ruta POST/PUT/PATCH/DELETE no usa require_owner y no está en una lista explícita de permitidas con razón (webhooks/pey, orders/{id}/push, crear negocio, claim, demo; gastos, voz, campañas, cupones, reseñas, alianzas y populate declaradas como "demo sin cuenta de usuario")., Debe estar en revisión el sábado 15:00; si no cierra, se declara en el corte de las 18:00.
- **Tests:** test_closing_requires_owner, test_settlement_requires_owner, test_split_get_post_require_owner, test_pending_orders_requires_owner, test_write_route_surface_is_owner_or_allowlisted, test_order_routes_uniform_404_for_missing_and_foreign
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_route_surface.py app/tests/test_closing.py app/tests/test_splits.py app/tests/test_points.py app/tests/test_payout_accounts.py`
- **Next step:** rojo de test_write_route_surface_is_owner_or_allowlisted.

## HACK-082 · La liquidación directa a cuenta pey queda prohibida en producción

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-5
- **Depends on:** HACK-080
- **Paths:** app/routers/payout_accounts.py, docs/PEY.md, app/tests/test_payout_mode.py
- **Freeze-Allowed:** no
- **Acceptance:** PUT payout-account con mode="pey" → 422 mientras PEY_DIRECT_PAYOUT_ENABLED sea falso (default), aunque el cliente soporte bank_account_id; el flujo simulated no cambia., docs/PEY.md y el docstring: no se agrega bank_account_id al adaptador en este sprint.
- **Tests:** test_mode_pey_rejected_by_default, test_mode_simulated_still_works
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_payout_mode.py app/tests/test_payout_accounts.py`
- **Next step:** rojo de test_mode_pey_rejected_by_default con monkeypatch.delenv("PEY_DIRECT_PAYOUT_ENABLED").

## HACK-083 · Las órdenes se comparten con una referencia aleatoria, no con números consecutivos

- **Type:** bug
- **Priority:** P1
- **Estimate:** 2 h
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-6
- **Depends on:** HACK-078, HACK-085, HACK-081
- **Paths:** app/services/orders.py, app/routers/orders.py, app/routers/push.py, app/routers/points.py, app/services/points.py, app/routers/reviews.py, app/schemas/__init__.py, web/src/lib/types.ts, web/src/features/pagar/index.tsx, web/src/features/cobrar/index.tsx, app/tests/test_public_ref.py, app/tests/test_orders.py, app/tests/test_splits.py
- **Freeze-Allowed:** no
- **Acceptance:** Cada orden tiene public_ref = secrets.token_urlsafe(16), índice único y migración idempotente para filas viejas; campo public_ref en Order (Python) y en types.ts (test_schemas exige llaves idénticas)., GET /api/orders/{ref} público con lo mínimo para pagar; el ID numérico sin cookie de dueño → 404 uniforme. push, /pagar/… y reviews usan public_ref; /pagar/<n> viejo ya no sirve; el código corto son los primeros 6 caracteres de public_ref., resolve y pending-orders no exponen IDs numéricos de orden. Compatibilidad sin editar tests: filas con public_ref NULL (solo en tests) se sirven por ID; _brief devuelve public_ref or id; Cobrar consulta con public_ref ?? id., services/points.py y schemas son del carril P: avisar con uak msg y tocar una línea cada uno., Si no integra a tiempo: se declara en el corte del sábado 18:00 (push sigue por ID con los topes) y test_public_ref.py no se crea; sin xfail ni skip., Edición condicional pre-autorizada por Dylan: test_orders.py:72 y test_splits.py:51,193-195 solo si el TestClient no conserva la cookie de dueño.
- **Tests:** test_order_has_unique_random_public_ref, test_numeric_id_without_owner_is_404, test_all_order_id_routes_reject_numeric_without_owner, test_push_by_ref_only, test_old_pagar_numeric_url_not_served, test_migration_backfills_refs, test_resolve_and_pending_orders_expose_no_numeric_id, test_reviews_probe_gives_uniform_404, test_null_public_ref_row_is_served_by_id, test_brief_falls_back_to_id
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_public_ref.py app/tests/test_orders.py app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_splits.py app/tests/test_reviews.py app/tests/test_schemas.py && npm --prefix web test -- --run src/features/pagar`
- **Next step:** rojo de test_numeric_id_without_owner_is_404.

## HACK-084 · Los atajos de datos demo se apagan en producción

- **Type:** bug
- **Priority:** P1
- **Estimate:** 30 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-7
- **Depends on:** HACK-074
- **Paths:** app/routers/closing.py, app/routers/recommendations.py, app/tests/test_demo_flag.py
- **Freeze-Allowed:** no
- **Acceptance:** POST /api/demo/seed y POST /api/recommendations/demo-history → 404 con DEMO_ENDPOINTS_ENABLED falso (producción); con el flag encendido se comportan como hoy.
- **Tests:** test_demo_seed_disabled_by_default, test_demo_history_disabled_by_default, test_demo_endpoints_work_when_flag_on
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_demo_flag.py app/tests/test_closing.py app/tests/test_recurring.py`
- **Next step:** rojo de test_demo_seed_disabled_by_default con monkeypatch.delenv("DEMO_ENDPOINTS_ENABLED").

## HACK-085 · La página de pago dice la verdad y no muestra el menú del negocio

- **Type:** feature
- **Priority:** P0
- **Estimate:** 90 min
- **Rubric / Spec:** C4, C5 · docs/propuestas/PROPUESTA-v6.md §W-1
- **Depends on:** HACK-005
- **Paths:** web/src/App.tsx, web/src/App.route.test.tsx, web/src/features/pagar/, web/src/features/puntos/, web/src/features/perfil/, web/src/features/cupones/
- **Freeze-Allowed:** no
- **Acceptance:** Recipe: detail · Hero: "Pagas a <negocio>" con el importe., Sin menú ni banner de negocio en /pagar/…, #pagar/…, #perfil/… y #puntos/<token>; #puntos sin token y #cupones conservan el menú (en #cupones solo se ocultan banner y aviso de demo)., Sin "ningún cargo", sin cuenta ni banco simulados, sin párrafo de cupón; nunca la palabra "NFC"., "Pagas a <negocio>" (el nombre sigue en su propio elemento) y aviso: "En tu banco puede salir otro nombre, no el de <negocio>. Es normal. Revisa solo que el importe sea $<importe>.", Vencido (título "Este cobro expiró" se conserva): "Este cobro ya venció y no se puede pagar. Pide otro cobro al negocio. Si ya aprobaste el pago en tu banco, enséñale este código al negocio: <negocio> · $<importe> · <hora> · código <ref corto>. Si no aprobaste nada, no se te cobró nada.", Pagado (conserva "Comprobante de pago" y "Folio"): "Listo, tu pago llegó. <negocio> · $<importe> · <hora> · código <ref corto>. No tienes que hacer nada más. Guarda esta pantalla. Si ves otra solicitud igual en tu banco, recházala. ¿Pagaste dos veces? Enséñale este código al negocio." Código corto: últimos 6 caracteres del id en mayúsculas (HACK-083 lo cambia)., Mesa vacía: "Todavía no hay nada por pagar en esta mesa. Avisa al mesero o al dueño.", Edición pre-autorizada por Dylan (uak allow --tests): pagar-account.test.tsx:38-42 pasa a afirmar que "Recibe:" y "cuenta simulada" ya no aparecen.
- **Tests:** pagar_no_muestra_cuenta_simulada_ni_cupon, pagar_muestra_pagas_a_y_aviso_de_beneficiario, vencido_muestra_importe_negocio_hora_y_codigo, pagado_muestra_codigo_y_hora, app_oculta_menu_en_pagar_perfil_y_puntos_con_token, app_conserva_menu_en_puntos_y_cupones
- **Verify:** `npm --prefix web test -- --run src/features/pagar src/features/puntos src/App.route.test.tsx && ! rg -n 'ningún cargo|Recibe:|NFC' web/src/features/pagar web/src/App.tsx --glob '!*.test.tsx'`
- **Next step:** rojo de app_oculta_menu_en_pagar_perfil_y_puntos_con_token.

## HACK-086 · "Fonda Rosa" y sus puntos existen siempre con IDs fijos

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5 demo · docs/propuestas/PROPUESTA-v6.md §R-1 (base efímera, D-06)
- **Depends on:** HACK-078, HACK-079
- **Paths:** app/services/bootstrap.py, app/routers/bootstrap.py, app/tests/test_bootstrap.py
- **Freeze-Allowed:** no
- **Acceptance:** Al arrancar con base vacía se siembran "Fonda Rosa" (rosa) y sus puntos Caja, Mesa 1 y Mesa 2 con IDs fijos, de forma idempotente, para que un sticker grabado siga funcionando tras cada despliegue., Los puntos de "rosa" no se pueden revocar (regla 403 de HACK-079; aquí el test de arranque) y /p/<id> resuelve los sembrados., Base efímera sin disco, sin gasto y sin promesa de persistencia (no se crea PERSISTENT_DB). La etiqueta DEMO en /pagar se difiere (choque de archivo con HACK-085/083).
- **Tests:** test_empty_db_boot_seeds_rosa_and_three_points, test_seed_is_idempotent_and_ids_fixed, test_rosa_points_cannot_be_revoked, test_p_route_resolves_seeded_points
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_bootstrap.py app/tests/test_points.py`
- **Next step:** rojo de test_seed_is_idempotent_and_ids_fixed.

## HACK-087 · El cliente paga con su número desde el mismo celular (condicional)

- **Type:** feature
- **Priority:** P2
- **Estimate:** 2 h
- **Rubric / Spec:** C1, C5 · docs/propuestas/PROPUESTA-v6.md §W-2
- **Depends on:** HACK-078, HACK-085
- **Uses contract:** HACK-083
- **Paths:** web/src/features/pagar/index.tsx, web/src/features/pagar/numero.test.tsx, web/src/lib/phone.ts, web/src/lib/phone.test.ts
- **Freeze-Allowed:** no
- **Acceptance:** Recipe: flow · Hero: el botón "Pagar $<importe>"., Solo se empieza el domingo si las tres se cumplen: HACK-078 integrado, HACK-083 integrado o declarado, y Dylan confirmó que el push llega y activó PUSH_ENABLED=true en Render. Si falta una, no se empieza., Campo de 10 dígitos que normaliza +52, 52 y espacios; mal escrito: "Escribe tu celular de 10 dígitos, por ejemplo 55 1234 5678."; confirmación "¿Es 55 1234 5678? [Sí, es mío] [Cambiar]"., Consentimiento: "Te mandaremos a tu banco una solicitud de pago de $<importe> al celular que termina en <4321>. Usamos tu número solo para este cobro." Espera: "Abre tu app del banco y aprueba el pago de $<importe>. Te quedan <mm:ss>." (segundos del servidor)., QR plegado tras "¿No te llegó? Paga con el QR desde otro celular" con el aviso "Ya mandamos una solicitud al celular que termina en <4321>. Si pagas con este QR, rechaza esa solicitud en tu banco."; "No es mi celular" borra el número., Fallas: 429 "Ya se mandaron varias solicitudes a este número. Espera un rato o paga con el QR desde otro celular."; already_sent "Ya mandamos una solicitud a tu banco para este cobro. Ábrela y apruébala, o paga con el QR y rechaza esa solicitud."; 409 el texto del servidor; 503 "Por ahora no se puede pedir el pago al celular. Paga con el QR desde otro celular o con tu app del banco." Sin "Mandar otra vez"; orden dividida sin push; el número no va en la URL., El PR se abre a más tardar el domingo 08:00; si no entra, se entrega el QR y el endpoint probado.
- **Tests:** normaliza_numero_con_lada, no_existe_boton_mandar_otra_vez, con_push_vivo_el_qr_esta_a_un_toque_con_aviso, errores_409_y_429_muestran_salida_por_qr, push_apagado_muestra_solo_el_qr, el_numero_no_va_en_la_url, ningun_texto_dice_422_429_push_ni_token
- **Verify:** `npm --prefix web test -- --run src/features/pagar src/lib/phone.test.ts`
- **Next step:** confirmar las tres condiciones; si se cumplen, rojo de normaliza_numero_con_lada.

## HACK-088 · El dueño ve el pago de más sin asustarse y puede avisar al equipo

- **Type:** feature
- **Priority:** P2
- **Estimate:** 90 min
- **Rubric / Spec:** C4 · docs/propuestas/PROPUESTA-v6.md §T-8 (D-02, D-11)
- **Depends on:** HACK-081, HACK-083
- **Paths:** app/services/reconciliation.py, app/routers/closing.py, web/src/features/cobrar/index.tsx, web/src/features/cierre/, app/tests/test_overpayment.py
- **Freeze-Allowed:** no
- **Acceptance:** Recipe: dashboard · Hero: la tarjeta "Tu cliente pagó dos veces"., Solo arranca si HACK-081 y HACK-083 integraron antes del sábado 16:00; si no, se difiere. Es lo primero que se recorta., Lee reconciliation_* (sin editar payments.py); solo dueño y nunca en "rosa"., Texto: "Tu cliente pagó dos veces. Tu venta cuenta una sola vez ($X). El dinero de más no es tuyo y tú no lo devuelves: nosotros lo regresamos. Tú no tienes que hacer nada. Folio: … Estado: En revisión por el equipo / Ya se devolvió." Sin plazo y sin terminación del número., Con TEAM_WHATSAPP definida: botón "Avisar al equipo por WhatsApp" a https://wa.me/<número> con el folio prellenado; vacía: no hay botón y nunca hay número por defecto.
- **Tests:** test_overpayment_visible_only_to_owner, test_overpayment_hidden_for_rosa, test_whatsapp_link_only_with_team_whatsapp, test_no_default_whatsapp_number, tarjeta_muestra_el_texto_exacto, sin_team_whatsapp_no_hay_boton
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_overpayment.py app/tests/test_payments_real_payload.py && npm --prefix web test -- --run src/features/cobrar src/features/cierre`
- **Next step:** rojo de test_no_default_whatsapp_number.

## HACK-089 · Congelado, despliegue único y ensayo del domingo

- **Type:** demo
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** entrega · docs/propuestas/PROPUESTA-v6.md §E-1 y §9 (pruebas reales de Dylan)
- **Depends on:** HACK-075, HACK-082
- **Paths:** render.yaml, docs/PEY.md, docs/RIESGOS-JURADO.md
- **Freeze-Allowed:** yes
- **Test-First:** no (configuración de despliegue y documentación; el valor se comprueba con curl)
- **Acceptance:** Domingo: el PR con autoDeploy: false en render.yaml se abre a las 09:30 pase lo que pase y se fusiona a las 10:00 tras el último PR de funcionalidad (autorizado por Dylan, D-13). Cero PRs de funcionalidad después., Un solo despliegue manual (Dylan) con MAX_CHARGE_CENTS=15, PUSH_ENABLED según su prueba, PUSH_HASH_SECRET, COOKIE_SECURE=true, PEY_WEBHOOK_SECRET, PEY_API_KEY y TEAM_WHATSAPP solo si hay número; DEMO_ENDPOINTS_ENABLED y PEY_DIRECT_PAYOUT_ENABLED no se fijan., Ensayo de Fonda Rosa con dos celulares y cobros de $0.01 (cada prueba ≤ $0.15; total ≤ $10). docs/PEY.md registra cada prueba real (sí/no, evidencia); docs/RIESGOS-JURADO.md lista lo declarado (cortes, base efímera, devolución manual). PR de docs a más tardar 16:30; freeze del kit 17:59. Sin pitch.
- **Verify:** `curl -s https://negosocios.onrender.com/api/health/limits | grep -q '"max_charge_cents":15'`
- **Next step:** el domingo 09:30 abrir el PR de autoDeploy: false.
## HACK-090 · Dividir abre el cobro por referencia pública sin perder el ID interno

- **Type:** bug
- **Priority:** P1
- **Estimate:** 1 h
- **Rubric / Spec:** C1 seguridad · seguimiento de HACK-083 (#534)
- **Depends on:** HACK-083
- **Paths:** web/src/features/dividir/index.tsx, web/src/features/dividir/index.test.tsx
- **Freeze-Allowed:** no
- **Acceptance:** Tras HACK-083, web/src/features/dividir/index.tsx:84 consulta /orders/{id numérico} y en el negocio demo (rosa) recibe 404 y se queda en "Cargando cobro". Dividir debe consultar la orden por public_ref (GET /api/orders/{ref}) y seguir mandando el ID interno numérico (de los datos locales del creador) a la operación de división. Sin cambios de backend ni en las rutas split/settlement (splits.py, payout_accounts.py). Sin datos locales del creador, Dividir no se ofrece (como ya hace Cobrar).
- **Tests:** dividir carga una orden por public_ref y divide con el ID interno; sin ID interno muestra estado claro y no se queda cargando
- **Verify:** `npm --prefix web test -- --run src/features/dividir src/features/cobrar`
- **Next step:** rojo del test de carga por public_ref en dividir.

## HACK-091 · Subir PROPUESTA-v6 y DECISIONES-DYLAN a docs/propuestas (follow-up of HACK-074)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** HACK-074
- **Follow-up of:** HACK-074
- **Paths:** app/config.py, app/routers/push.py, app/tests/conftest.py, app/tests/test_push_switch.py
- **Freeze-Allowed:** no
- **Acceptance:**
  - Subir PROPUESTA-v6 y DECISIONES-DYLAN a docs/propuestas
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_push_switch.py app/tests/test_push.py`
## HACK-092 · Un cobro vencido ya no dice "Esperando tu pago" al cliente

- **Type:** bug
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** loop-app CLI-1 · ninguna orden pasa a `expired` en la base (solo `UPDATE ... 'paid'` en app/services/payments.py:106,137); `GET /api/orders/{id}` devuelve el estado guardado (app/routers/orders.py:42-51); /pagar solo mira `status` (web/src/features/pagar/index.tsx:67,116). Tras 600 s el cliente ve un QR vencido y "Esperando tu pago…".
- **Depends on:** None
- **Paths:** app/routers/orders.py, app/tests/test_public_expired.py
- **Freeze-Allowed:** no
- **Acceptance:** `get_order` recibe un reloj inyectable `now: Annotated[datetime, Depends(get_now)]` (mismo patrón que app/routers/points.py:17-19 y :58-59; definir `get_now` en orders.py, no importar de points)., En la rama PÚBLICA (orders.py:49-51), si `status == "pending"` y `expires_at` no es nulo y `expires_at <= now`, la respuesta lleva `status: "expired"`. En la rama pública solo cambia el valor de `status`; las claves y el resto de los valores quedan idénticos. No se escribe nada en la base., `pending` vigente o con `expires_at` nulo sigue `pending`; `paid` nunca cambia. Comparar fechas igual que `_eligible`/`_time` de app/services/points.py:57-63 (fecha sin zona = UTC), para no mezclar datetimes con y sin zona., La rama del dueño (orders.py:47-48) no cambia., Antes de empujar (AGENTS.md 5.1): `uak msg HACK-087,HACK-088 --kind contract "GET /api/orders público puede devolver status expired cuando pending y vencido · la forma no cambia · en rosa nadie es dueño (owner_auth.py:84-85): Cobrar de rosa verá expired; texto sugerido para 088 en cobrar/index.tsx:383-386,605: 'Ese cobro venció. Crea uno nuevo.'"`. Se empuja aunque 088 no responda, siempre que el aviso esté enviado.
- **Tests:** test_public_order_pending_past_expiry_reports_expired, test_public_order_pending_at_exact_expiry_reports_expired, test_public_order_pending_before_expiry_stays_pending, test_public_order_pending_without_expires_at_stays_pending, test_public_order_paid_after_expiry_stays_paid, test_owner_view_of_expired_pending_order_unchanged
- **Verify:** `uv run pytest -q --tb=short -x app/tests --deselect app/tests/test_owner_auth.py::test_rosa_allows_order_and_attach_but_not_point_changes`
- **Verify note:** suite completa porque el cambio afecta a todo GET público de órdenes; el test deseleccionado lo arregla HACK-096.
- **Next step:** rojo de test_public_order_pending_past_expiry_reports_expired sobreescribiendo `get_now` con `app.dependency_overrides`.
- **Corte:** no se corta.

## HACK-093 · La pantalla del sticker dice la verdad (punto muerto, sin cobro y errores del dueño)

- **Type:** bug
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** loop-app CLI-2 + ATA-5 + CLI-4 + NEG-1 (Puntos) · todo en `PublicPoint` y en la vista del dueño de web/src/features/puntos/index.tsx: en 404/410 el lead "Pide al negocio su enlace o QR actual." y un "Intentar de nuevo" que nunca funciona (:90-91); en modos profile/empty el lead "Confirma el receptor y el importe antes de pagar." (:97), el rótulo "Pagas a" (:100) y la jerga "Pide al comerciante que cree y asigne tu cobro a este punto." (:111); al guardar, cualquier error dice "Revisa tu conexión" (:177) y al cargar "No pudimos cargar los puntos." (:204), aunque `ownerErrorText` (web/src/lib/business.ts:115-120) ya da el texto correcto.
- **Depends on:** None
- **Paths:** web/src/features/puntos/index.tsx, web/src/features/puntos/estados.test.tsx, .uak-shots/HACK-093/
- **Freeze-Allowed:** no
- **Acceptance:** 404 o 410: se conserva el título actual ("Este punto ya no está activo" / "No encontramos este punto"; puntos.test.tsx:30 lo busca). Lead literal: "Este QR ya no sirve. Pide al negocio su QR actual. Si ya pagaste, revisa tu app del banco." Sin botón "Intentar de nuevo"., Error genérico ("No pudimos abrir el punto"): se conserva "Intentar de nuevo" y su lead actual., Modo `profile`: lead "Este es el negocio. Aquí no se paga." y rótulo "Negocio" en lugar de "Pagas a"., Modo `empty`: lead "Este negocio aún no te ha mandado un cobro." y texto de ayuda "Avísale al negocio que ya llegaste: te mostrará un QR para pagar." Modos `payment` y `choose` sin cambios., Al crear, asignar o revocar: si `ownerErrorText(error, businessId)` devuelve texto (no nulo) se muestra en vez de "No se guardó el cambio. Revisa tu conexión e intenta de nuevo."; si devuelve null se conserva el texto actual. Igual al cargar la lista (en vez de "No pudimos cargar los puntos.")., NO se toca la línea "Pagarías … en lugar de …" (:105; la fija puntos/coupons.test.tsx:59)., Capturas 390 y 1280 de 410, profile y empty en .uak-shots/HACK-093/ y design-critic SHIP.
- **Tests:** punto_410_no_afirma_cobro_y_sin_reintentar, punto_404_no_afirma_cobro, punto_error_de_red_conserva_intentar_de_nuevo, punto_modo_profile_no_dice_pagas_a, punto_modo_empty_explica_que_no_hay_cobro, puntos_guardar_con_401_muestra_texto_de_dueno, puntos_guardar_con_404_muestra_texto_de_demo_reiniciada, puntos_cargar_con_403_en_rosa_muestra_texto_de_ejemplo
- **Verify:** `npm --prefix web test -- --run src/features/puntos`
- **Next step:** rojo de punto_410_no_afirma_cobro_y_sin_reintentar mockeando `/api/points/<id>/resolve` con 410.
- **Corte:** a las 07:00 se quitan primero los criterios de errores del dueño, luego los de modos profile/empty; el de 404/410 no se corta.

## HACK-094 · El gasto por voz de la noche entra al Cierre de hoy

- **Type:** bug
- **Priority:** P0
- **Estimate:** 20 min
- **Rubric / Spec:** loop-app NEG-3 · web/src/features/voz/index.tsx:32 usa `new Date().toISOString().slice(0, 10)` (fecha UTC); el cierre usa fecha CDMX (app/services/expenses.py:56-57). De 18:00 a 23:59 en CDMX el gasto se guarda con fecha de mañana y no aparece en el Cierre de hoy, aunque la pantalla dice "Ver en Cierre".
- **Depends on:** None
- **Paths:** web/src/features/voz/index.tsx, web/src/features/voz/fecha.test.tsx, .uak-shots/HACK-094/
- **Freeze-Allowed:** no
- **Acceptance:** Solo cambia `today` (línea 32): copiar la función `businessToday` de web/src/features/cierre/ExpenseForm.tsx:9-10 (Intl.DateTimeFormat "en-CA", timeZone "America/Mexico_City") dentro de voz/index.tsx. No importar de cierre/ (es de HACK-088). Nada más cambia., Con reloj falso en 2026-12-06T02:00:00Z (20:00 del 5 en CDMX) la fecha por defecto es 2026-12-05; con 2026-12-05T18:00:00Z también 2026-12-05., El cuerpo enviado a `/api/expenses` lleva esa fecha., Sin cambio visual, pero el kit pide evidencia de UI: capturas 390 y 1280 de Gastos en .uak-shots/HACK-094/ y design-critic SHIP.
- **Tests:** fecha_por_defecto_es_cdmx_de_noche, fecha_por_defecto_es_cdmx_de_dia, gasto_se_envia_con_fecha_cdmx
- **Verify:** `npm --prefix web test -- --run src/features/voz`
- **Next step:** rojo de fecha_por_defecto_es_cdmx_de_noche con `vi.setSystemTime`.
- **Corte:** no se corta.

## HACK-095 · El alta explica cuándo ya se crearon muchos puestos desde la misma red

- **Type:** bug
- **Priority:** P1
- **Estimate:** 20 min
- **Rubric / Spec:** loop-app NEG-2 · el servidor limita a 5 altas por hora por IP (app/config.py:22) y responde 429, pero el formulario siempre pinta "No pudimos guardar tu puesto. Intenta de nuevo." (web/src/features/negocio/index.tsx:73-74 hace `setError(true)`; texto fijo en :130). En la demo con wifi compartida el jurado puede toparlo y cada reintento cuenta. El texto correcto ya existe en web/src/lib/business.ts:110.
- **Depends on:** None
- **Paths:** web/src/features/negocio/index.tsx, web/src/features/negocio/limite.test.tsx, .uak-shots/HACK-095/
- **Freeze-Allowed:** no
- **Acceptance:** `error` pasa de boolean a `string | null`. En el `catch`: si el error es `ApiError` (web/src/lib/api.ts:5) con status 429, el texto es el de `ownerErrorText(e, "")` ("Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar."); cualquier otro error conserva "No pudimos guardar tu puesto. Intenta de nuevo.". Se pinta `{error && <p role="alert">{error}</p>}` en :130. No se duplica la frase del 429., Los tests existentes de negocio/ siguen verdes sin editarse., Capturas 390 y 1280 del mensaje 429 en .uak-shots/HACK-095/ y design-critic SHIP.
- **Tests:** alta_con_429_muestra_texto_del_limite, alta_con_error_generico_conserva_texto_actual
- **Verify:** `npm --prefix web test -- --run src/features/negocio`
- **Next step:** rojo de alta_con_429_muestra_texto_del_limite mockeando `POST /api/businesses` con 429.
- **Corte:** es la primera tarea que se corta si a las 07:00 no está en REVIEW (se declara en el ensayo de HACK-089).

## HACK-096 · El guion del jurado cobra $0.10 y el test viejo de rosa vuelve a verde

- **Type:** bug
- **Priority:** P0
- **Estimate:** 15 min
- **Rubric / Spec:** loop-app ATA-1 + C-0 · docs/DEMO.md:7,15 y docs/SUBMISSION.md:34 mandan cobrar $1.00, pero el servidor responde 422 sobre $0.15 (app/routers/orders.py:31-34): el guion falla en el primer paso. app/tests/test_owner_auth.py:178 manda el id interno de la orden; desde HACK-083 `public_order` solo lo acepta con cookie de dueño (app/services/orders.py:66-77) y el test está rojo en main (assert :180). La UI no está rota: la lista de pendientes ya entrega `public_ref` (app/services/points.py:66-68).
- **Depends on:** None
- **Paths:** docs/DEMO.md, docs/SUBMISSION.md, app/tests/test_owner_auth.py
- **Freeze-Allowed:** yes
- **Acceptance:** docs/DEMO.md:7,15 y docs/SUBMISSION.md:34: el importe de prueba pasa de $1.00 a $0.10 y se menciona que el tope de la demo es $0.15. Se conservan los $1.00 que son evidencia histórica (docs/SUBMISSION.md:13, docs/DEMO.md:28)., test_owner_auth.py:178 pasa a `order_id = order(client, "rosa", "k2").json()["public_ref"]` (pre-autorizado por Dylan con `uak allow HACK-096 --tests`); ninguna otra línea del test cambia.
- **Tests:** test_rosa_allows_order_and_attach_but_not_point_changes (existente, debe pasar)
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py && ! grep -n 'cobro de \$1.00\|Teclear \$1.00\|por ejemplo \$1.00' docs/DEMO.md docs/SUBMISSION.md`
- **Next step:** cambiar la línea 178 y los tres textos de docs.
- **Corte:** si el allow no llega, se entrega solo la parte de docs.

## HACK-097 · Cobrar dice "Ese cobro ya venció" en vez de "No pudimos crear el cobro"

- **Type:** bug
- **Priority:** P0
- **Estimate:** 20 min
- **Rubric / Spec:** loop-app (nota a HACK-088) · con HACK-092 el estado público pasa a `expired` a los 10 min. En el demo `rosa` nadie es dueño (app/services/owner_auth.py:84-85), así que Cobrar de rosa lee la rama pública y, en la rama de HACK-088, `expired` lleva a la fase "failed" (cobrar/index.tsx:384-387) que pinta "No pudimos crear el cobro. Tu cliente no ha pagado nada." (:607). Es falso: el cobro sí se creó y venció. El texto correcto ya existe en el mismo archivo (:220 "Ese cobro ya venció. Crea uno nuevo.").
- **Depends on:** HACK-088
- **Paths:** web/src/features/cobrar/index.tsx, web/src/features/cobrar/vencido.test.tsx, .uak-shots/HACK-097/
- **Freeze-Allowed:** no
- **Acceptance:** Si la fase es "failed" y la orden tiene `status === "expired"`, el texto es "Ese cobro ya venció. Crea uno nuevo." Si la creación falló (no hay orden o `failed`), se conserva "No pudimos crear el cobro. Tu cliente no ha pagado nada.", No cambia nada más del archivo (lo que integró HACK-088 queda igual). Los tests existentes de cobrar/ siguen verdes sin editarse., Capturas 390 y 1280 del cobro vencido en .uak-shots/HACK-097/ y design-critic SHIP.
- **Tests:** cobro_vencido_dice_que_vencio, fallo_al_crear_conserva_texto_actual
- **Verify:** `npm --prefix web test -- --run src/features/cobrar`
- **Next step:** esperar a que HACK-088 esté INTEGRATED; rojo de cobro_vencido_dice_que_vencio con `GET /api/orders/<ref>` devolviendo `status: "expired"`.
- **Corte:** si HACK-088 no integra antes de las 07:00, no se hace y se declara en el ensayo ("un cobro de rosa sin pagar a los 10 min dice 'No pudimos crear el cobro'; crea uno nuevo").
## HACK-098 · Cobrar del dueño dice "Ese cobro ya venció" cuando la orden vence

- **Type:** bug
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** loop-app · E2E en vivo 2026-12-05 sobre 08b6cb7: un dueño con cookie crea un cobro, a los 11 min Cobrar sigue en "Pendiente" con el QR (evidencia /workspace/negosocios-test/run2/exp.json). app/routers/orders.py:54 devuelve la orden tal cual al dueño (y a órdenes sin public_ref); solo la rama pública (:59-61) pasa `pending` → `expired` cuando `expires_at <= now`. Por eso cobrar/index.tsx:384 nunca ve `expired` y :607 no pinta "Ese cobro ya venció. Crea uno nuevo." (HACK-097 solo funciona en la rama pública).
- **Depends on:** None
- **Paths:** app/routers/orders.py, app/tests/test_owner_expired.py, web/src/features/cobrar/index.tsx, web/src/features/cobrar/vencido-dueno.test.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** GET /api/orders/{id} con la cookie del dueño (por public_ref y por id interno) responde `status: "expired"` cuando la orden está `pending` y `expires_at` ya pasó (mismo cálculo y mismo `get_now` que la rama pública, fechas sin zona = UTC); antes de vencer sigue `pending`; `paid`, `failed` y demás estados no cambian. La respuesta del dueño conserva todos sus campos (id interno incluido). No se escribe nada en la base (solo la respuesta). La rama pública y test_public_expired.py quedan igual. Test de frontend: Cobrar con una orden de dueño que pasa a `expired` en el sondeo muestra "Ese cobro ya venció. Crea uno nuevo." y no el QR "Pendiente". Los tests existentes siguen verdes sin editarse.
- **Tests:** owner_sees_expired_after_expires_at, owner_sees_pending_before_expires_at, owner_paid_order_not_marked_expired, cobrar_dueno_muestra_vencido
- **Verify:** `uv run pytest -q --tb=short app/tests/test_owner_expired.py app/tests/test_public_expired.py app/tests/test_orders.py app/tests/test_public_ref.py app/tests/test_owner_auth.py && npm --prefix web test -- --run src/features/cobrar`
- **Next step:** rojo de owner_sees_expired_after_expires_at con TestClient, cookie de dueño y get_now sobreescrito.

## HACK-099 · El límite de altas (5/hora por IP) funciona detrás del proxy de Render

- **Type:** bug
- **Priority:** P0
- **Estimate:** 1 h
- **Rubric / Spec:** C1 seguridad · E2E en vivo 2026-12-05 sobre 08b6cb7: 8 POST /api/businesses seguidos desde la misma IP respondieron 201, ningún 429 (tope app/config.py:22 = 5). El conteo usa push_guard.client_ip (app/services/push_guard.py:32-44) con trusted_proxy_hops=1: con una sola entrada en X-Forwarded-For devuelve request.client.host, que en Render es la IP interna del balanceador (cambia entre peticiones), y con varias toma la penúltima. Con 1 proxy de confianza, la entrada que ese proxy agrega es la última (la IP del cliente). Uvicorn corre sin --proxy-headers (Dockerfile:19). Los límites por IP de push (app/routers/push.py:39) usan la misma función: hoy tampoco cuentan bien.
- **Depends on:** None
- **Paths:** app/services/push_guard.py, app/config.py, app/services/owner_auth.py, app/tests/test_client_ip_proxy.py, app/tests/test_push_guard.py
- **Freeze-Allowed:** yes
- **Acceptance:** Con trusted_proxy_hops=N, client_ip devuelve la N-ésima entrada de X-Forwarded-For contando desde la derecha (N=1 → la última), validada con ipaddress; sin cabecera, con menos de N entradas o con una entrada inválida, devuelve request.client.host. Las entradas que el cliente pone a la izquierda (falsas) nunca se usan. No se confía en CF-Connecting-IP / True-Client-IP / X-Real-IP (el cliente puede mandarlas). Seis altas desde la misma IP de cliente con balanceadores distintos (request.client.host distinto en cada una) → la sexta es 429 con el texto T429; una IP de cliente distinta sigue pudiendo dar de alta. Los límites de push por IP cuentan con la misma IP (un test). Se permite cambiar solo las aserciones de client_ip en app/tests/test_push_guard.py:303-311 a la nueva semántica (autorizado por Dylan con `uak allow HACK-099 --tests`); ningún otro test existente se edita. Documenta en el docstring de client_ip la forma de la cabecera que se espera de Render.
- **Tests:** client_ip_uses_rightmost_entry_with_one_hop, client_ip_ignores_left_forged_entries, client_ip_falls_back_to_peer_without_header, signup_sixth_from_same_client_behind_rotating_proxy_is_429, signup_other_client_still_allowed, push_ip_limit_uses_forwarded_client
- **Verify:** `uv run pytest -q --tb=short app/tests/test_client_ip_proxy.py app/tests/test_push_guard.py app/tests/test_owner_auth.py app/tests/test_push.py app/tests/test_businesses_multi.py`
- **Next step:** rojo de signup_sixth_from_same_client_behind_rotating_proxy_is_429 con TestClient(client=(ip_distinta, ...)) y X-Forwarded-For fijo.

## HACK-100 · El puesto demo `rosa` es de solo lectura y sus cobros no se filtran por id

- **Type:** bug
- **Priority:** P0
- **Estimate:** 1 h
- **Rubric / Spec:** C1 seguridad · contradice HACK-080. app/routers/profile.py:25 y app/routers/network.py:47 usan `demo_open=True`: cualquiera edita el perfil y el horario de `rosa` (PUT 200). app/services/owner_auth.py:140 `guard_order(demo_open=True)`: GET /api/orders/<id numérico>/settlement de una orden de `rosa` responde 200 a cualquiera, mientras que GET .../split responde un 404 con texto distinto al de una orden inexistente (se distingue si el id existe).
- **Depends on:** None
- **Paths:** app/routers/profile.py, app/routers/network.py, app/services/owner_auth.py, app/routers/splits.py, app/routers/payout_accounts.py, app/tests/test_rosa_readonly.py, app/tests/test_profile_rosa.py
- **Freeze-Allowed:** yes
- **Acceptance:** PUT /api/profile/rosa y PUT /api/network/rosa → 403 con T403_ROSA y nada cambia; GET públicos de rosa (perfil, red, explorar) siguen 200. GET /api/orders/{id}/settlement y GET /api/orders/{id}/split de una orden de rosa sin prueba de dueño responden exactamente igual (status y cuerpo) que un id inexistente (T404_ORDER). El demo sigue funcionando: crear cobro en rosa, Pagar por public_ref, el sondeo de Cobrar de rosa y el cierre de rosa. Si Dividir de rosa necesita split/settlement, decide con `uak decision` (clase scope) antes de cerrarlo y documenta el corte; no rompas el flujo de pago. test_profile_rosa.py:18 y :47 (PUT de rosa = 200) se cambian para sembrar la edición directo en la base o esperar 403, conservando lo que prueban (la resiembra no pisa ediciones) (autorizado por Dylan con `uak allow HACK-100 --tests`); ningún otro test existente se edita.
- **Tests:** rosa_profile_put_forbidden, rosa_network_put_forbidden, rosa_public_profile_still_readable, rosa_settlement_404_same_as_missing, rosa_split_404_same_as_missing, rosa_order_create_and_public_read_still_work
- **Verify:** `uv run pytest -q --tb=short app/tests/test_rosa_readonly.py app/tests/test_profile_rosa.py app/tests/test_owner_routes.py app/tests/test_owner_auth.py app/tests/test_splits.py app/tests/test_payout_accounts.py app/tests/test_network.py app/tests/test_profile.py`
- **Next step:** rojo de rosa_profile_put_forbidden y rosa_settlement_404_same_as_missing.
## HACK-101 · Video demo narrado en la landing (#landing/video)

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** pedido de Dylan en sesión (2026-12-15 23:5x): video demo con voz de ElevenLabs en la landing. Dylan ya entregó en el portal el enlace https://negosocios.onrender.com/#landing/video y el archivo vive en /demo/negosocios-demo.mp4: esas dos rutas no pueden cambiar. El video se produce fuera del repo (../negosocios-video/, Remotion); al repo solo entran el mp4, el póster y los subtítulos.
- **Depends on:** None
- **Paths:** web/src/features/landing/index.tsx, web/src/features/landing/video.test.tsx, web/public/demo/, docs/DEMO.md, .uak-shots/HACK-101/
- **Acceptance:** La landing tiene una sección "Mira la demo" con un `<video>` con controles, `playsInline`, `preload="metadata"` y póster, que carga `/demo/negosocios-demo.mp4`, con subtítulos en español `/demo/negosocios-demo.vtt`. Sin autoplay con sonido., `#landing/video` abre la landing y baja hasta esa sección (también si ya estás en la landing). El hero tiene un enlace "Ver el video" a `#landing/video`., El mp4 es H.264 + AAC con faststart, dura menos de 3 min y pesa menos de 25 MB; el servidor responde 206 a una petición con Range (Safari/iOS)., docs/DEMO.md dice dónde está el video y qué partes son recreación local con datos de ejemplo y cuál es el cobro real (capturas del 26 nov)., Capturas 390 y 1280 de la sección en .uak-shots/HACK-101/ y design-critic SHIP. Los tests existentes de landing siguen verdes sin editarse.
- **Tests:** landing_muestra_video_demo, hash_landing_video_baja_al_video, hero_enlaza_al_video
- **Verify:** `npm --prefix web test -- --run src/features/landing`
- **Next step:** rojo de landing_muestra_video_demo en web/src/features/landing/video.test.tsx.
