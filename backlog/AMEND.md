# Amended tasks (uak plan --amend)

Append-only; the last section of an ID replaces its section in the backlog. Why: Paths can grow before review.

## HACK-015 · Producción: deploy, webhook real y smoke del producto

- **Type:** integration
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C1, C3 · `docs/PEY.md` · reglas §6.3 (ambiente productivo)
- **Depends on:** HACK-007, HACK-009, HACK-010
- **Paths:** .uak/bin/smoke-project, .uak/bin/.smoke-project.provenance, docs/DEPLOY.md, docs/evidence/
- **Freeze-Allowed:** yes
- **Acceptance:** `bash .uak/bin/uak init-smoke` arranca la app y pide `/api/health`; se commitean `smoke-project` y su provenance., `docs/DEPLOY.md`: pasos para Dylan (crear el servicio en Render desde `render.yaml`, poner `PEY_API_KEY`/`PEY_WEBHOOK_SECRET` en Render, registrar `https://<app>/api/webhooks/pey` en portal.pey.mx, poner `Live-URL` en PROJECT.md)., Un cobro real de 1 MXN en producción pasa a "Pagado" en Cobrar y en Pagar; la evidencia (captura + `webhook-id` del log de pey) queda en el PR.
- **Test-First:** no (configuración de despliegue y prueba manual con dinero real)
- **Verify:** `bash .uak/bin/smoke-project`
- **Next step:** `bash .uak/bin/uak deploy` para ver lo que falta.

## HACK-016 · Video de demo y materiales de entrega

- **Type:** demo
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1–C5 · reglas §10.1
- **Depends on:** HACK-014, HACK-015, HACK-024, HACK-026
- **Paths:** docs/SUBMISSION.md, docs/DEMO.md
- **Freeze-Allowed:** yes
- **Acceptance:** `docs/SUBMISSION.md`: descripción ≤ 500 palabras que dice explícitamente cómo usa el API de pey; instrucciones de prueba ≤ 1000 palabras; declaración de componentes previos y de terceros; integrantes., `docs/DEMO.md`: guion del video ≤ 3 min: cobro CoDi real desde el QR hasta "Pagado" por webhook, descuento de aliado al cobrar, mapa Explorar y cierre del día con recomendaciones; plan B (video grabado).
- **Test-First:** no (documentos de entrega)
- **Verify:** `test $(wc -w < docs/SUBMISSION.md) -le 1600 && grep -qi 'pey' docs/SUBMISSION.md && test -s docs/DEMO.md`
- **Next step:** `/uak-demo`.
## HACK-032 · Cobrar con centavos ($35.50)

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1, C4 · pedido de Dylan 2026-11-26
- **Depends on:** HACK-021
- **Paths:** web/src/features/cobrar/, app/services/pey.py, app/tests/test_pey_amounts.py, docs/PEY.md
- **Freeze-Allowed:** yes
- **Acceptance:** Bug: el teclado de Cobrar sólo tiene dígitos y calcula `Number(digits) * 100`, así que no se puede cobrar $35.50., El teclado agrega la tecla "." (en el hueco junto al 0 o reemplazando "C" por un botón aparte); máximo 2 decimales; un solo punto; "0.50" y ".5" válidos; importe mostrado siempre como `$35.50`., El importe se convierte a centavos sin errores de coma flotante (parsear el texto, no multiplicar floats): "19.99" → 1999, "0.1" → 10, "35.5" → 3550, **"0.01" → 1 (importe mínimo permitido: $0.01)**; importe 0 deshabilita "Cobrar". El backend ya acepta `amount_cents = 1`; pey recibe `amount: 0.01`., `HttpPeyClient` envía `amount` redondeado a 2 decimales (p. ej. `round(cents / 100, 2)` o `Decimal`), nunca `19.990000000000002`., Prueba manual en producción (Dylan): cobro real de **$0.01** pasa a "Pagado $0.01" (si el banco o pey rechazan $0.01, registrar el mínimo real en `docs/PEY.md` y mostrarlo en Cobrar).
- **Tests:** charges_one_cent_minimum, keypad_accepts_two_decimals, keypad_rejects_second_dot_and_third_decimal, converts_text_amount_to_cents_without_float_error, pey_amount_has_at_most_two_decimals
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
- **Acceptance:** Correr `/uak-design-lock` de nuevo con las skills `redesign-existing-projects`, `frontend-design` y `product-ui`: `bash .uak/bin/uak design round --screen landing --n 4` (y una ronda de Cobrar), con capturas reales; **Dylan elige** la dirección desde las capturas (`uak design pick`). No escribir la dirección en este plan., Diagnóstico de v1 que la nueva dirección debe resolver (capturas en producción 2026-11-26): títulos y montos en tipografía monoespaciada (se ve técnica y fría); bordes negros gruesos en botones, tarjetas y campos; todo morado sobre lila sin jerarquía; sin color de "dinero/éxito"; sin calidez ni contexto mexicano., Referencias de "familiar" para la ronda (inspiración, no copia de marca): apps de pago y banca que los comerciantes mexicanos ya usan (tarjetas blancas con sombra suave, tipografía sans amable, montos grandes y legibles, verde/acento para "Pagado"). La marca Negosocios conserva su nombre; nada que imite el logo o colores exactos de otra empresa., Entregables: tokens nuevos en `web/src/index.css` (color, tipografía sans de Google Fonts para texto **y** números con cifras tabulares, radios, sombras, espaciado), UI kit actualizado en `web/src/lib/ui/` (Button, Surface/Card, Stat/montos, Chip de estado, inputs sin borde negro, NavBar y barra inferior móvil), `web/DESIGN.md` v2 con la tabla de pantallas, y 3 pantallas bloqueadas (Inicio, Cobrar, Cierre) a 390 (principal) y 1280., Como las pantallas usan tokens y el kit, todas cambian sin tocar sus carpetas; verificar con capturas que Cobrar, Pagar, Cierre, Negocio, Voz y Explorar no se rompen. Contraste AA, tamaños táctiles ≥ 44 px., **Prioridad de Dylan: la experiencia de usuario es lo más importante y la mayoría usará celular.** Diseñar primero a 390×844 y después escritorio: rondas de diseño a 390 px; navegación inferior fija con íconos + texto; acción principal al alcance del pulgar (mitad inferior); una sola acción principal por pantalla; texto ≥ 16 px; montos grandes; estados de carga, vacío y error amables en lenguaje simple (sin jerga técnica)., Veredicto `VERDICT: SHIP` del subagente design-critic antes de `uak done`, con capturas a 390 y 1280.
- **Test-First:** no (dirección visual elegida por el humano desde capturas)
- **Verify:** `test -s web/DESIGN.md && ls web/public/design-lock/screens/*-1280.png && npm --prefix web test -- --run && npm --prefix web run build && bash .uak/bin/uak lint`
- **Next step:** capturas actuales de landing, cobrar y cierre como "antes", luego `uak design round`.

## HACK-016 · Video de demo y materiales de entrega

- **Type:** demo
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1–C5 · reglas §10.1
- **Depends on:** HACK-014, HACK-015, HACK-024, HACK-026, HACK-034, HACK-035, HACK-036
- **Paths:** docs/SUBMISSION.md, docs/DEMO.md
- **Freeze-Allowed:** yes
- **Acceptance:** `docs/SUBMISSION.md`: descripción ≤ 500 palabras que dice explícitamente cómo usa el API de pey; instrucciones de prueba ≤ 1000 palabras; declaración de componentes previos y de terceros; integrantes., `docs/DEMO.md`: guion del video ≤ 3 min: cobro CoDi real desde el QR hasta "Pagado" por webhook, descuento de aliado al cobrar, mapa Explorar y cierre del día con recomendaciones; plan B (video grabado).
- **Test-First:** no (documentos de entrega)
- **Verify:** `test $(wc -w < docs/SUBMISSION.md) -le 1600 && grep -qi 'pey' docs/SUBMISSION.md && test -s docs/DEMO.md`
- **Next step:** `/uak-demo`.
## HACK-035 · Auditoría de UX móvil y pulido de todos los flujos

- **Type:** feature
- **Priority:** P0
- **Estimate:** 90 min
- **Rubric / Spec:** C4, C2 · pedido de Dylan 2026-11-26: la UX es lo más importante; la mayoría usará celular
- **Depends on:** HACK-033, HACK-024, HACK-026, HACK-027, HACK-031
- **Paths:** web/src/features/cobrar/, web/src/features/pagar/, web/src/features/cierre/, web/src/features/negocio/, web/src/features/voz/, web/src/features/explorar/, web/src/features/aliados/, docs/UX-AUDIT.md, web/src/lib/ui/, web/src/App.tsx, web/src/features/puntos/, web/src/test/
- **Freeze-Allowed:** yes
- **Acceptance:** Recorrer en un celular simulado (390×844, skill `webapp-testing`) cada flujo y registrar en `docs/UX-AUDIT.md` pasos/toques, problemas y arreglo: (1) cobrar $35.50 hasta ver "Pagado", (2) cliente abre `/pagar/<id>`, ve a quién paga y su comprobante, (3) cierre del día y simular promoción, (4) dictar un gasto y confirmarlo, (5) dar de alta el puesto, (6) encontrar un negocio en Explorar, (7) aplicar descuento de aliado al cobrar., Arreglos mínimos esperados: en Cobrar el importe va **arriba** del teclado y el botón Cobrar queda fijo al alcance del pulgar; cobrar toma ≤ 3 toques tras teclear el importe; "Pagado" se ve a pantalla completa con sonido/vibración; teclados nativos correctos (`inputmode="decimal"` en montos, `tel` en teléfonos); nada queda oculto bajo la barra inferior ni el teclado del celular; botones ≥ 44 px; textos en lenguaje del comerciante., Capturas antes/después a 390 de cada flujo en el PR; veredicto `VERDICT: SHIP` del design-critic. · Barra inferior móvil (decisión de Dylan 2026-11-27): 5 entradas Inicio · Cobrar (centro, destacada) · Cierre · Explorar · Más; "Más" abre Negocio, Aliados, Puntos NFC/QR y Voz; cada celda ≥ 44 px, sin texto cortado a 390 px; escritorio puede mostrar todas.
- **Tests:** cobrar_amount_is_above_keypad, cobrar_action_is_fixed_in_thumb_zone, amount_inputs_use_decimal_keyboard, no_content_hidden_behind_bottom_nav
- **Verify:** `npm --prefix web test -- --run && npm --prefix web run build && bash .uak/bin/design-lint && test -s docs/UX-AUDIT.md`
- **Next step:** recorrer el flujo 1 a 390 px con Playwright y anotar cada toque.
## HACK-053 · Cupones de alianza (backend): emitir, guardar, validar y canjear

- **Type:** feature
- **Priority:** P1
- **Estimate:** 90 min
- **Rubric / Spec:** C2, C5 · prueba de Dylan 2026-11-28: wallet de cupones del cliente; el negocio escanea el cupón; el cupón se guarda al consumir en el negocio aliado y se aplica solo en el otro
- **Depends on:** HACK-025, HACK-038
- **Paths:** app/services/coupons.py, app/routers/coupons.py, app/tests/test_coupons.py, docs/COUPONS.md, app/services/alliances.py
- **Freeze-Allowed:** yes
- **Acceptance:** Un **cupón** es por cliente (token aleatorio de un solo uso), pertenece a una alianza y se emite en el negocio que **da** el beneficio; sólo vale en el negocio aliado (la dirección de la alianza) y vence a los 7 días., `POST /api/coupons/claim` (negocio emisor + orden pagada de ese negocio, o el punto del negocio) emite un cupón **sólo** si hay una orden pagada en ese negocio que no haya reclamado ya uno; sin orden pagada, 409 con motivo en español., `GET /api/coupons/{token}` devuelve estado (vigente, usado, vencido), negocio emisor, negocio donde vale y descuento; sin datos sensibles., `POST /api/coupons/{token}/redeem` con la orden del negocio donde vale: aplica el descuento con las mismas reglas de la alianza (un beneficio por orden, tope de usos y de presupuesto, descuento en centavos enteros) y marca el cupón **usado** de forma atómica; un segundo canje devuelve 409., El cupón no sirve en otro negocio ni después de vencer; reintentar el mismo canje con la misma orden es idempotente., **Sin doble descuento:** una orden que ya consumió un cupón no acepta otro beneficio por el endpoint de código de alianza (`quote`), y al revés; el arreglo en `app/services/alliances.py` se limita a esa regla y no cambia el resultado de un cobro con código normal sin cupón., Tablas propias (`coupons`), sin tocar `db.py` ni los esquemas existentes; documentar el contrato en `docs/COUPONS.md`., Datos de ejemplo con `demo_data: true`.
- **Tests:** claim_requires_paid_order_at_issuing_business, coupon_is_single_use, coupon_only_valid_at_partner_business, coupon_expires_after_seven_days, redeem_respects_budget_and_one_benefit_per_order, redeem_is_idempotent_for_same_order, coupon_view_never_exposes_sensitive_data
- **Verify:** `uv run pytest -q app/tests/test_coupons.py app/tests/test_alliances.py`
- **Next step:** aplicar el parche preparado en `app/services/alliances.py` y correr Verify.
## HACK-048 · App fluida: transiciones suaves entre pantallas, sin saltos ni pantallas en blanco

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C2 · prueba de Dylan 2026-11-28: "que la app se sienta muy fluida sin transiciones bruscas"
- **Depends on:** HACK-005
- **Paths:** web/src/App.tsx, web/src/index.css, web/src/lib/ui/, web/src/lib/motion/, web/src/features/pagar/index.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** Al cambiar de pantalla (menú, enlaces `#...`) hay una transición corta (150-220 ms, fundido con un pequeño desplazamiento) con la View Transitions API cuando existe y un fundido CSS como respaldo; nunca un corte seco., Con `prefers-reduced-motion` no hay movimiento: cambio inmediato o fundido sin desplazamiento., Sin saltos de diseño: los estados "Cargando…" usan un esqueleto del mismo tamaño que el contenido final; las listas y tarjetas no cambian de alto al llegar los datos (sin CLS visible)., Al cambiar de pantalla se vuelve arriba suavemente y se conserva la posición al volver atrás; la barra del menú no parpadea ni se re-monta., Botones y tarjetas tocables con respuesta táctil breve (pulsado/hover) sin animar propiedades que causen reflujo (sólo `opacity` y `transform`)., Las pantallas de estado largo (Pagado, Comprobante, Cuenta completa) entran con un fundido, no aparecen de golpe., Un solo módulo de movimiento (`web/src/lib/motion/`) con duraciones y curvas en tokens, sin animaciones sueltas por pantalla., Recipe: shell · Hero: el cambio de pantalla del menú., Captura a 390 y 1280 (con y sin reduced motion); design-critic SHIP.
- **Tests:** route_change_uses_transition_and_respects_reduced_motion, loading_states_render_skeleton_not_text, motion_tokens_are_single_source, pagado_screen_fades_in
- **Verify:** `npm --prefix web test -- --run src/lib src/App && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `route_change_uses_transition_and_respects_reduced_motion`.
## HACK-048 · App fluida: transiciones suaves entre pantallas, sin saltos ni pantallas en blanco

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C2 · prueba de Dylan 2026-11-28: "que la app se sienta muy fluida sin transiciones bruscas"
- **Depends on:** HACK-005
- **Paths:** web/src/App.tsx, web/src/index.css, web/src/lib/ui/, web/src/lib/motion/, web/src/features/pagar/index.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** Al cambiar de pantalla (menú, enlaces `#...`) hay una transición corta (150-220 ms, fundido con un pequeño desplazamiento) con la View Transitions API cuando existe y un fundido CSS como respaldo; nunca un corte seco., Con `prefers-reduced-motion` no hay movimiento: cambio inmediato o fundido sin desplazamiento., Sin saltos de diseño: el módulo de movimiento ofrece `SkeletonList` y `FadeIn` (esqueleto del mismo tamaño que el contenido final, sin CLS) y se usan en el shell y en el comprobante de Pagar. Adoptarlos en Cierre, Cobrar y Dividir se hace en HACK-056 (esos archivos son de HACK-052, enmienda humana de Dylan 2026-11-28)., Al cambiar de pantalla se vuelve arriba suavemente y se conserva la posición al volver atrás; la barra del menú no parpadea ni se re-monta., Botones y tarjetas tocables con respuesta táctil breve (pulsado/hover) sin animar propiedades que causen reflujo (sólo `opacity` y `transform`)., El comprobante de Pagar entra con un fundido (`FadeIn`), no aparece de golpe; los fundidos de "Pagado" (Cobrar) y "Cuenta completa" (Dividir) pasan a HACK-056., Un solo módulo de movimiento (`web/src/lib/motion/`) con duraciones y curvas en tokens, sin animaciones sueltas por pantalla., Recipe: shell · Hero: el cambio de pantalla del menú., Captura a 390 y 1280 (con y sin reduced motion); design-critic SHIP.
- **Tests:** route_change_uses_transition_and_respects_reduced_motion, loading_states_render_skeleton_not_text, motion_tokens_are_single_source, pagado_screen_fades_in
- **Verify:** `npm --prefix web test -- --run src/lib src/App && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** quitar de la rama lo que dependa de cierre/cobrar/dividir, correr Verify y `uak done` con la nota de la enmienda.
## HACK-057 · Gastos: "Agregar gasto" siempre visible en Cierre y la pantalla de dictado se llama "Gastos"

- **Type:** fix
- **Priority:** P1
- **Estimate:** 40 min
- **Rubric / Spec:** C5, C4 · informe QA sin contexto 2026-11-28: "Registrar un gasto se logró, pero solo por Voz"; "dejar siempre visible Agregar gasto en Cierre y renombrar Voz como Gastos por voz"
- **Depends on:** HACK-047
- **Paths:** web/src/features/cierre/, web/src/features/voz/, web/src/features/negocio/nav.test.tsx, web/src/test/nav.test.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** Cuando el formulario de gasto rechaza algo (importe vacío o en cero, categoría sin elegir), muestra un mensaje en español junto al campo, tanto en Cierre como en la pantalla de gastos por voz; nunca un rechazo mudo (hallazgo R2-2 y R2-5 del informe QA)., Hoy "Agregar gasto" sólo aparece dentro del aviso "Faltan tus gastos": en cuanto hay un gasto, ya no hay forma de agregar otro desde Cierre. Debe haber un botón **Agregar gasto** y un enlace **Dictar gasto** **siempre visibles** en la sección de gastos de Cierre, con o sin aviso., El aviso "Faltan tus gastos" se conserva y sigue llevando a las mismas acciones., La entrada del menú que hoy dice "Voz" pasa a decir **Gastos** y el título de la pantalla a **Gastos por voz**; en móvil la etiqueta cabe sin recortarse; el orden del menú no cambia., La ruta `#voz` sigue funcionando (no se rompen enlaces ni el botón "Ver en Cierre")., Las pruebas del menú que nombran "Voz" se actualizan a "Gastos" (cambio autorizado de pruebas existentes por Dylan)., Recipe: form · Hero: el importe del gasto., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** expense_form_shows_message_when_rejecting, add_expense_button_visible_even_with_expenses, dictate_expense_link_always_visible, nav_label_is_gastos_and_title_is_gastos_por_voz, voz_route_still_works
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
- **Acceptance:** Con un QR abierto hay un botón **Nuevo cobro** que vuelve al teclado, y tocar **Cobrar** en el menú también regresa al teclado (hoy no hace nada; hallazgo R2-4 del informe QA)., Cuando **Cobrar** está deshabilitado (sin importe, importe en cero o importe inválido), un texto visible debajo explica por qué ("Escribe un importe para cobrar"), en lugar de dejar el botón apagado sin motivo (hallazgo del informe QA)., Al pulsar **Cobrar** el botón se desactiva en el mismo instante y muestra **"Creando tu cobro…"** (con indicador), de modo que un segundo toque no crea otro cobro., Un doble toque o un reintento por red lenta reutiliza la misma clave de idempotencia y produce **un solo cobro**., Si falla, el botón vuelve a estar activo con el mensaje de error actual y sin perder el importe tecleado., Si ya hay un cobro pendiente del mismo importe en el mismo puesto creado en los últimos 60 s, antes de crear otro se avisa "Ya tienes un cobro de $X pendiente: ¿abrirlo o crear otro?"., Con `prefers-reduced-motion` el indicador no se anima con desplazamiento., Recipe: form · Hero: el botón Cobrar y su estado., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** new_charge_button_returns_to_keypad, cobrar_menu_item_returns_to_keypad_when_qr_open, disabled_cobrar_explains_why, cobrar_button_disables_and_shows_creating_text, double_tap_creates_single_order, failure_reenables_button_and_keeps_amount, similar_recent_pending_order_asks_before_creating_another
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
- **Acceptance:** Cuando el puesto activo es el de ejemplo, un aviso fijo y discreto dice **"Estás en el demo de Tacos de Doña Rosa"** con la acción **"Crear mi negocio"** (informe QA H7, 2026-11-28)., La portada tiene dos entradas claras y con el mismo peso: **Cobrar en mi puesto** (cobrar, ver cuánto ganaste, gastos, aliados) y **Explorar y pagar** (encontrar dónde pagar, ver menús, mis cupones, dividir la cuenta). Cada una explica en una línea qué se puede hacer y lleva a su primera pantalla (`#cobrar` o `#explorar`)., **Entrar a mi negocio:** quien ya tiene negocio lo elige en "Mis puestos"; quien no, ve **Crear mi negocio** con nombre, giro y zona. El puesto activo se muestra siempre y se puede cambiar., El menú muestra primero los grupos del rol elegido (negocio o cliente) sin ocultar el otro; el rol se recuerda en el navegador., La primera vez se ve una guía de 3 pasos para el negocio (crear cobro, mostrar QR, ver el cierre) y una de 2 pasos para el cliente (encontrar negocio, pagar), que se puede cerrar y no vuelve a salir., Sin cuentas ni registro: nada se pide fuera de lo ya existente., Recipe: landing · Hero: las dos entradas Soy negocio / Soy cliente., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** demo_banner_shows_create_my_business_action, landing_shows_business_and_client_entries, business_entry_goes_to_cobrar_and_client_entry_to_explorar, create_business_flow_from_landing, role_is_remembered_and_orders_menu_groups, first_time_guide_dismisses_and_stays_dismissed
- **Verify:** `npm --prefix web test -- --run src/features/landing src/features/negocio && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `landing_shows_business_and_client_entries`.


## HACK-063 · Ver alianzas: "Volver" real y que al tocar un aliado se seleccione ese aliado

- **Type:** fix
- **Priority:** P1
- **Estimate:** 40 min
- **Rubric / Spec:** C5, C2 · informe QA con contexto 2026-11-28 (R2-1). Corrección tras comprobar producción: Fonda El Comal NO es aliada de Rosa (Rosa tiene 2 alianzas: Tortillería La Esperanza y Jugos La Naranja; Fonda sale como "Proponer" a 111 m). Lo que sí falla: al tocar "Ver alianzas" se llega a `#explorar/rosa`, solo hay "Ocultar alianzas" y ningún Volver, y tocar un aliado no lo selecciona
- **Depends on:** HACK-051
- **Paths:** web/src/features/explorar/, web/src/features/perfil/ProfileView.tsx, web/src/features/perfil/alianzas.test.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** La red de alianzas del perfil y la vista de Explorar abierta desde ella muestran un botón **"Volver al perfil de <negocio de origen>"** visible que regresa a donde se estaba (el perfil de origen o la lista), sin perder el scroll., Tocar un aliado lo **selecciona a él** (`#explorar/<id del aliado>`): su marcador y su tarjeta de vista previa se ven, incluso si está a más de 5 km del negocio de origen (cubrir con un aliado de datos de prueba; Fonda no es aliada de Rosa en producción)., Todo aliado que aparece en la red aparece también en el mapa al seleccionarlo, a 390 y 1280., Desde el aliado se puede seguir su propia red y volver paso a paso., Recipe: map · Hero: la red de alianzas del negocio., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** alliance_network_has_visible_back_button, tapping_partner_selects_the_partner_not_the_origin, far_partner_marker_and_card_visible_after_selecting, back_returns_to_origin_profile
- **Verify:** `npm --prefix web test -- --run src/features/explorar src/features/perfil && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `tapping_partner_selects_the_partner_not_the_origin`.


## HACK-064 · Accesibilidad: todos los controles con nombre en todos los estados

- **Type:** fix
- **Priority:** P2
- **Estimate:** 60 min
- **Rubric / Spec:** C5 · informe QA con contexto 2026-11-28 (R2-6): "varios botones no tienen nombre accesible"; el estado inicial de las 12 pantallas ya está limpio (comprobado con Playwright a 390 px), así que los controles sin nombre están en otros estados. Corrección tras revisar el código: los controles que el QA llamó \"sin nombre\" sí tienen `aria-label` (Borrar, Menos partes, Más partes, Cerrar vista previa); los marcó por no tener texto visible. No adoptar \"Sumar $1/Restar $1\" para Dividir: esos botones cambian el número de partes. La tarea queda como auditoría de nombres en estados con datos y nombres más descriptivos, sólo si sobra tiempo
- **Depends on:** HACK-057, HACK-058, HACK-063
- **Paths:** web/src/lib/ui/, web/src/features/cobrar/, web/src/features/dividir/, web/src/features/puntos/, web/src/features/explorar/, web/src/features/cupones/
- **Freeze-Allowed:** yes
- **Acceptance:** Se recorren estas pantallas en sus estados con datos: Cobrar con el QR abierto, Dividir con partes y carrusel, Puntos con la lista y el formulario, Explorar con la tarjeta de vista previa y los controles del mapa, Mis cupones con un cupón y la hoja "Más" del menú., Todo botón, enlace, campo y marcador interactivo tiene nombre accesible (texto, `aria-label` o etiqueta), sin nombres genéricos como "button" o "Marker"., Una prueba automática recorre esos estados y **falla** si encuentra un control interactivo visible sin nombre., El foco con teclado es visible en todos los controles y el orden del tabulador es lógico., Sin dependencias nuevas (no `axe-core`: la verificación se escribe con consultas del propio testing-library)., Recipe: list · Hero: la lista de controles de la pantalla revisada., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** cobrar_open_qr_controls_have_names, dividir_parts_controls_have_names, puntos_list_controls_have_names, explorar_card_and_map_controls_have_names, cupones_and_more_sheet_controls_have_names
- **Verify:** `npm --prefix web test -- --run src/lib src/features/cobrar src/features/dividir src/features/puntos src/features/explorar src/features/cupones && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `cobrar_open_qr_controls_have_names`.
## HACK-059 · Inicio y roles: que quede claro si eres negocio o cliente y cómo entrar a tu propio negocio

- **Type:** feature
- **Priority:** P1
- **Estimate:** 60 min
- **Rubric / Spec:** C5, C4, C2 · informe QA sin contexto 2026-11-28: "explicar los roles y cómo entrar a tu propio negocio"; "la app abre directo en el negocio demo, no hay bienvenida y los roles de cliente y negocio comparten un solo menú"
- **Depends on:** HACK-040
- **Paths:** web/src/features/landing/, web/src/features/negocio/, web/src/lib/ui/NavBar.tsx, web/src/App.tsx
- **Freeze-Allowed:** yes
- **Acceptance:** Enmienda humana de Dylan 2026-11-28 (opción A): se amplían los Paths con `web/src/lib/ui/NavBar.tsx` y `web/src/App.tsx` para cumplir el rechazo de dylan-5. El menú aplica `groupOrder(getRole())` de `features/landing/role.ts` al orden de los grupos (el orden dentro de cada grupo y las etiquetas no cambian; las pruebas existentes del menú no se editan), y el `DemoBanner` se muestra en **todas** las pantallas cuando el puesto activo es el de ejemplo (junto a `ActiveBusiness`). `lib/ui/` lo importan otras tareas: no cambiar props ni exports, y avisar con `uak msg impact:HACK-059` antes de empujar., Cuando el puesto activo es el de ejemplo, un aviso fijo y discreto dice **"Estás en el demo de Tacos de Doña Rosa"** con la acción **"Crear mi negocio"** (informe QA H7, 2026-11-28)., La portada tiene dos entradas claras y con el mismo peso: **Cobrar en mi puesto** (cobrar, ver cuánto ganaste, gastos, aliados) y **Explorar y pagar** (encontrar dónde pagar, ver menús, mis cupones, dividir la cuenta). Cada una explica en una línea qué se puede hacer y lleva a su primera pantalla (`#cobrar` o `#explorar`)., **Entrar a mi negocio:** quien ya tiene negocio lo elige en "Mis puestos"; quien no, ve **Crear mi negocio** con nombre, giro y zona. El puesto activo se muestra siempre y se puede cambiar., El menú muestra primero los grupos del rol elegido (negocio o cliente) sin ocultar el otro; el rol se recuerda en el navegador., La primera vez se ve una guía de 3 pasos para el negocio (crear cobro, mostrar QR, ver el cierre) y una de 2 pasos para el cliente (encontrar negocio, pagar), que se puede cerrar y no vuelve a salir., Sin cuentas ni registro: nada se pide fuera de lo ya existente., Recipe: landing · Hero: las dos entradas Soy negocio / Soy cliente., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** demo_banner_shows_create_my_business_action, landing_shows_business_and_client_entries, business_entry_goes_to_cobrar_and_client_entry_to_explorar, create_business_flow_from_landing, role_is_remembered_and_orders_menu_groups, first_time_guide_dismisses_and_stays_dismissed
- **Verify:** `npm --prefix web test -- --run src/features/landing src/features/negocio && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `landing_shows_business_and_client_entries`.


## HACK-064 · Accesibilidad: todos los controles con nombre en todos los estados

- **Type:** fix
- **Priority:** P2
- **Estimate:** 60 min
- **Rubric / Spec:** C5 · informe QA con contexto 2026-11-28 (R2-6): "varios botones no tienen nombre accesible"; el estado inicial de las 12 pantallas ya está limpio (comprobado con Playwright a 390 px), así que los controles sin nombre están en otros estados. Corrección tras revisar el código: los controles que el QA llamó \"sin nombre\" sí tienen `aria-label` (Borrar, Menos partes, Más partes, Cerrar vista previa); los marcó por no tener texto visible. No adoptar \"Sumar $1/Restar $1\" para Dividir: esos botones cambian el número de partes. La tarea queda como auditoría de nombres en estados con datos y nombres más descriptivos, sólo si sobra tiempo
- **Depends on:** HACK-057, HACK-058, HACK-063
- **Paths:** web/src/lib/ui/, web/src/features/cobrar/, web/src/features/dividir/, web/src/features/puntos/, web/src/features/cupones/
- **Freeze-Allowed:** yes
- **Acceptance:** Enmienda humana de Dylan 2026-11-28: `explorar/` sale de los Paths para que HACK-067 pueda trabajar en paralelo (el botón "Cerrar vista previa" ya tiene nombre accesible)., Se recorren estas pantallas en sus estados con datos: Cobrar con el QR abierto, Dividir con partes y carrusel, Puntos con la lista y el formulario, Mis cupones con un cupón y la hoja "Más" del menú., Todo botón, enlace, campo y marcador interactivo tiene nombre accesible (texto, `aria-label` o etiqueta), sin nombres genéricos como "button" o "Marker"., Una prueba automática recorre esos estados y **falla** si encuentra un control interactivo visible sin nombre., El foco con teclado es visible en todos los controles y el orden del tabulador es lógico., Sin dependencias nuevas (no `axe-core`: la verificación se escribe con consultas del propio testing-library)., Recipe: list · Hero: la lista de controles de la pantalla revisada., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** cobrar_open_qr_controls_have_names, dividir_parts_controls_have_names, puntos_list_controls_have_names, cupones_and_more_sheet_controls_have_names
- **Verify:** `npm --prefix web test -- --run src/lib src/features/cobrar src/features/dividir src/features/puntos src/features/cupones && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `cobrar_open_qr_controls_have_names`.
## HACK-072 · Menú y rutas: celular en horizontal sin scroll, rutas desconocidas con aviso y una sola opción marcada

- **Type:** fix
- **Priority:** P1
- **Estimate:** 50 min
- **Rubric / Spec:** C5, C4 · informe QA corrida 4 (R4-4, R4-1, R4-2, R4-5): en un celular en horizontal (~832×390) aparece el menú de escritorio de 65 px de alto con scroll horizontal (HACK-070 arregló sólo el escritorio ancho); `#gastos` y `#rutainventada` abren Cobrar en silencio; "Inicio" y "Más" se marcan a la vez; el botón central de la barra inferior no tiene nombre en Cobrar
- **Depends on:** HACK-070
- **Paths:** web/src/App.tsx, web/src/lib/ui/NavBar.tsx, web/src/index.css
- **Freeze-Allowed:** yes
- **Acceptance:** En celular en horizontal (~832×390) y en anchos de 768 a 1023 px **no hay scroll horizontal** ni un menú de escritorio de 65 px que ocupe casi la quinta parte del alto: se usa la barra inferior móvil (o el colapso a **Más**) hasta 1024 px de ancho; el escritorio de 1280 o más no cambia (lo dejó listo HACK-070)., Una ruta que no existe (`#rutainventada`) muestra una pantalla **"No encontramos esa página"** con botones a **Inicio** y **Cobrar**, y no abre Cobrar en silencio; la URL no se reescribe a otra cosa., Alias razonables llevan a su pantalla real: `#gastos` abre la de gastos (`#voz`) y la URL se corrige a la real., Con la hoja **Más** abierta solo queda marcada **Más**; al cerrarla vuelve a marcarse la pantalla actual., El botón central de la barra inferior tiene nombre accesible en todas las pantallas, también en Cobrar., Las rutas válidas (`#cobrar`, `#cierre`, `#explorar`, `#perfil/<id>`, `#pagar/<id>`, `/pagar/<id>`) no cambian de comportamiento; sin cambios de props ni exports en `lib/ui/`., Recipe: detail · Hero: el mensaje de ruta no encontrada., Captura a 390, 832×390 y 1280; design-critic SHIP.
- **Tests:** landscape_832_has_no_horizontal_scroll_and_no_tall_top_bar, unknown_route_shows_not_found_with_links, gastos_alias_opens_voz_and_fixes_url, mas_sheet_marks_only_mas, center_button_has_accessible_name_in_cobrar, valid_routes_unchanged
- **Verify:** `npm --prefix web test -- --run src/lib src/test src/App && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `unknown_route_shows_not_found_with_links`.


## HACK-073 · Cobrar en móvil: el QR sobrevive a recargar, los pendientes aparecen al instante y los botones del QR se ven

- **Type:** fix
- **Priority:** P1
- **Estimate:** 45 min
- **Rubric / Spec:** C5, C4 · informe QA corrida 4 (R4-3, R4-6, R4-7, R4-8): recargar en `#cobrar/qr` pierde el QR; tras "Nuevo cobro" los chips de pendientes no aparecen hasta volver a entrar; los botones quedan una pantalla debajo del QR en móvil; el nombre accesible de "Pedir por celular" no coincide con su texto visible
- **Depends on:** HACK-071
- **Paths:** web/src/features/cobrar/, web/src/features/dividir/
- **Freeze-Allowed:** yes
- **Acceptance:** Al pulsar **Crear cobros** en Dividir, el botón se desactiva y se ve **"Creando tus cobros…"** con el número de partes mientras se piden los QR (puede tardar más de 8 s); un segundo toque no crea otro juego de cobros (R4-10)., Al recargar con el QR abierto vuelve a verse **ese QR**: el id del cobro queda en la ruta (`#cobrar/qr/<id>`) y se pide al servidor; si el cobro ya no existe o venció, se explica y se vuelve al teclado., Tras pulsar **Nuevo cobro**, el recuadro **"Tienes N cobros pendientes"** aparece de inmediato con el cobro anterior, sin salir y volver a entrar., En móvil, **Abrir página de pago**, **Pedir por celular**, **Dividir este cobro** y **Nuevo cobro** se ven sin bajar una pantalla desde el QR (junto o encima de él), con objetivos táctiles de al menos 44 px., El nombre accesible de **Pedir por celular** empieza por su texto visible (por ejemplo "Pedir por celular al cliente")., Un cobro pagado, vencido o inexistente en la ruta no rompe la pantalla., Recipe: detail · Hero: el QR y sus acciones., Captura a 390 y 1280; design-critic SHIP.
- **Tests:** dividir_shows_creating_status_and_blocks_second_tap, reload_on_qr_route_restores_same_order, expired_order_on_qr_route_explains_and_returns_to_keypad, new_order_shows_pending_chips_immediately, qr_actions_are_visible_without_scrolling_on_mobile, push_to_phone_accessible_name_starts_with_visible_text
- **Verify:** `npm --prefix web test -- --run src/features/cobrar src/features/dividir && npm --prefix web run build && bash .uak/bin/design-lint`
- **Next step:** test rojo de `reload_on_qr_route_restores_same_order`.
## HACK-074 · El push queda apagado por defecto y la config del plan existe

- **Type:** bug
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-0 y §Preparación común
- **Depends on:** None
- **Paths:** app/config.py, app/routers/push.py, app/tests/conftest.py, app/tests/test_push_switch.py
- **Freeze-Allowed:** no
- **Acceptance:** `Settings` declara en este PR, con su forma final, todos los campos del plan (ninguna otra tarea edita config.py): MAX_CHARGE_CENTS=15 (`Field(15, gt=0, le=100000)`), PUSH_ENABLED=false, PUSH_HASH_SECRET (sin default: falla cerrado), PUSH_PER_NUMBER_HOUR=3, PUSH_PER_IP_HOUR=30, PUSH_GLOBAL_HOUR=60, PUSH_GLOBAL_DAY=300, PUSH_NEW_BUSINESS_DAY=10, PUSH_ROSA_HOUR=10, BUSINESS_CREATE_PER_HOUR=5, TRUSTED_PROXY_HOPS=1, COOKIE_SECURE=true, DEMO_ENDPOINTS_ENABLED=false, PEY_DIRECT_PAYOUT_ENABLED=false, TEAM_WHATSAPP=""., Con el interruptor apagado `POST /api/orders/{id}/push` responde 503 "Por ahora no se puede pedir el pago al celular. Paga con el QR desde otro celular o con tu app del banco." antes de leer la base y sin llamar a pey; con PUSH_ENABLED=true el comportamiento actual no cambia., `app/tests/conftest.py` (hoy vacío) gana un fixture autouse que fija para todos los tests: MAX_CHARGE_CENTS=100000, PUSH_ENABLED=true, PUSH_HASH_SECRET=test-secret, COOKIE_SECURE=false, DEMO_ENDPOINTS_ENABLED=true, PEY_DIRECT_PAYOUT_ENABLED=true. Ninguna tarea posterior toca conftest.py. No se edita ninguna aserción existente. (Los docs PROPUESTA-v6.md y DECISIONES-DYLAN.md los sube Dylan aparte: solo existen en su Mac.)
- **Tests:** test_push_disabled_by_default_returns_503, test_push_disabled_never_calls_pey, test_push_enabled_flag_restores_current_behavior
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_push_switch.py app/tests/test_push.py`
- **Next step:** escribir test_push_disabled_by_default_returns_503 (con monkeypatch.delenv("PUSH_ENABLED")) en rojo.
## HACK-083 · Las órdenes se comparten con una referencia aleatoria, no con números consecutivos

- **Type:** bug
- **Priority:** P1
- **Estimate:** 2 h
- **Rubric / Spec:** C1 seguridad · docs/propuestas/PROPUESTA-v6.md §HD-6
- **Depends on:** HACK-078, HACK-085, HACK-081
- **Paths:** app/services/orders.py, app/routers/orders.py, app/routers/push.py, app/routers/points.py, app/services/points.py, app/routers/reviews.py, app/schemas/__init__.py, web/src/lib/types.ts, web/src/features/pagar/index.tsx, web/src/features/cobrar/index.tsx, app/tests/test_public_ref.py, app/tests/test_orders.py, app/tests/test_splits.py, app/db.py
- **Freeze-Allowed:** no
- **Acceptance:** Cada orden tiene public_ref = secrets.token_urlsafe(16), índice único y migración idempotente para filas viejas; campo public_ref en Order (Python) y en types.ts (test_schemas exige llaves idénticas)., GET /api/orders/{ref} público con lo mínimo para pagar; el ID numérico sin cookie de dueño → 404 uniforme. push, /pagar/… y reviews usan public_ref; /pagar/<n> viejo ya no sirve; el código corto son los primeros 6 caracteres de public_ref., resolve y pending-orders no exponen IDs numéricos de orden. Compatibilidad sin editar tests: filas con public_ref NULL (solo en tests) se sirven por ID; _brief devuelve public_ref or id; Cobrar consulta con public_ref ?? id., services/points.py y schemas son del carril P: avisar con uak msg y tocar una línea cada uno., Si no integra a tiempo: se declara en el corte del sábado 18:00 (push sigue por ID con los topes) y test_public_ref.py no se crea; sin xfail ni skip., Edición condicional pre-autorizada por Dylan: test_orders.py:72 y test_splits.py:51,193-195 solo si el TestClient no conserva la cookie de dueño.
- **Tests:** test_order_has_unique_random_public_ref, test_numeric_id_without_owner_is_404, test_all_order_id_routes_reject_numeric_without_owner, test_push_by_ref_only, test_old_pagar_numeric_url_not_served, test_migration_backfills_refs, test_resolve_and_pending_orders_expose_no_numeric_id, test_reviews_probe_gives_uniform_404, test_null_public_ref_row_is_served_by_id, test_brief_falls_back_to_id
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_public_ref.py app/tests/test_orders.py app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_points.py app/tests/test_points_custom.py app/tests/test_splits.py app/tests/test_reviews.py app/tests/test_schemas.py && npm --prefix web test -- --run src/features/pagar`
- **Next step:** rojo de test_numeric_id_without_owner_is_404.

## HACK-096 · El guion del jurado cobra $0.10 y el test viejo de rosa vuelve a verde

- **Type:** bug
- **Priority:** P0
- **Estimate:** 15 min
- **Rubric / Spec:** loop-app ATA-1 + C-0 · docs/DEMO.md:7,15 y docs/SUBMISSION.md:34 mandan cobrar $1.00, pero el servidor responde 422 sobre $0.15 (app/routers/orders.py:31-34): el guion falla en el primer paso. app/tests/test_owner_auth.py:178 manda el id interno de la orden; desde HACK-083 `public_order` solo lo acepta con cookie de dueño (app/services/orders.py:66-77) y el test está rojo en main (assert :180). La UI no está rota: la lista de pendientes ya entrega `public_ref` (app/services/points.py:66-68).
- **Depends on:** None
- **Paths:** docs/DEMO.md, docs/SUBMISSION.md, app/tests/test_owner_auth.py
- **Freeze-Allowed:** yes
- **Acceptance:** docs/DEMO.md:7,15 y docs/SUBMISSION.md:34: el importe de prueba pasa de $1.00 a $0.10 y se menciona que el tope de la demo es $0.15. Se conservan los $1.00 que son evidencia histórica (docs/SUBMISSION.md:13, docs/DEMO.md:28)., test_owner_auth.py:178 pasa a `order_id = order(client, "rosa", "k2").json()["public_ref"]` (pre-autorizado por Dylan con `uak allow HACK-096 --tests`); ninguna otra línea del test cambia; test_rosa_allows_order_and_attach_but_not_point_changes (existente) debe pasar vía Verify.
- **Tests:** -
- **Verify:** `uv run pytest -q --tb=short -x app/tests/test_owner_auth.py && ! grep -n 'cobro de \$1.00\|Teclear \$1.00\|por ejemplo \$1.00' docs/DEMO.md docs/SUBMISSION.md`
- **Next step:** cambiar la línea 178 y los tres textos de docs.
- **Corte:** si el allow no llega, se entrega solo la parte de docs.

## HACK-099 · El límite de altas (5/hora por IP) funciona detrás del proxy de Render

- **Type:** bug
- **Priority:** P0
- **Estimate:** 1 h
- **Rubric / Spec:** C1 seguridad · E2E en vivo 2026-12-05 sobre 08b6cb7: 8 POST /api/businesses seguidos desde la misma IP respondieron 201, ningún 429 (tope app/config.py:22 = 5). El conteo usa push_guard.client_ip (app/services/push_guard.py:32-44) con trusted_proxy_hops=1: con una sola entrada en X-Forwarded-For devuelve request.client.host, que en Render es la IP interna del balanceador (cambia entre peticiones), y con varias toma la penúltima. Con 1 proxy de confianza, la entrada que ese proxy agrega es la última (la IP del cliente). Uvicorn corre sin --proxy-headers (Dockerfile:19). Los límites por IP de push (app/routers/push.py:39) usan la misma función: hoy tampoco cuentan bien.
- **Depends on:** None
- **Paths:** app/services/push_guard.py, app/config.py, app/tests/test_client_ip_proxy.py, app/tests/test_push_guard.py
- **Freeze-Allowed:** yes
- **Acceptance:** Con trusted_proxy_hops=N, client_ip devuelve la N-ésima entrada de X-Forwarded-For contando desde la derecha (N=1 → la última), validada con ipaddress; sin cabecera, con menos de N entradas o con una entrada inválida, devuelve request.client.host. Las entradas que el cliente pone a la izquierda (falsas) nunca se usan. No se confía en CF-Connecting-IP / True-Client-IP / X-Real-IP (el cliente puede mandarlas). Seis altas desde la misma IP de cliente con balanceadores distintos (request.client.host distinto en cada una) → la sexta es 429 con el texto T429; una IP de cliente distinta sigue pudiendo dar de alta. Los límites de push por IP cuentan con la misma IP (un test). Se permite cambiar solo las aserciones de client_ip en app/tests/test_push_guard.py:303-311 a la nueva semántica (autorizado por Dylan con `uak allow HACK-099 --tests`); ningún otro test existente se edita. Documenta en el docstring de client_ip la forma de la cabecera que se espera de Render.
- **Tests:** client_ip_uses_rightmost_entry_with_one_hop, client_ip_ignores_left_forged_entries, client_ip_falls_back_to_peer_without_header, signup_sixth_from_same_client_behind_rotating_proxy_is_429, signup_other_client_still_allowed, push_ip_limit_uses_forwarded_client
- **Verify:** `uv run pytest -q --tb=short app/tests/test_client_ip_proxy.py app/tests/test_push_guard.py app/tests/test_owner_auth.py app/tests/test_push.py app/tests/test_businesses_multi.py`
- **Nota de Paths:** app/services/owner_auth.py es de HACK-100; check_creation_cap ya llama a client_ip, así que el arreglo va en push_guard.py.
- **Next step:** rojo de signup_sixth_from_same_client_behind_rotating_proxy_is_429 con TestClient(client=(ip_distinta, ...)) y X-Forwarded-For fijo.

## HACK-099 · El límite de altas (5/hora por IP) funciona detrás del proxy de Render

- **Type:** bug
- **Priority:** P0
- **Estimate:** 1 h
- **Rubric / Spec:** C1 seguridad · E2E en vivo 2026-12-05 sobre 08b6cb7: 8 POST /api/businesses seguidos desde la misma IP respondieron 201, ningún 429 (tope app/config.py:22 = 5). Forma real de la cabecera en Render (Cloudflare delante, medido públicamente: github.com/arcjet/arcjet-js/issues/5411 y rohitpaulk.com/articles/render-rails-remote-ip): `X-Forwarded-For: <cliente>, <borde Cloudflare 172.70.x/104.x, cambia>, <proxy interno 10.x, cambia>`, y request.client.host es otra 10.x. Render no limpia lo que mande el cliente: lo antepone (`2.2.2.2, <cliente>, <cf>, <10.x>`). push_guard.client_ip (app/services/push_guard.py:32-44) con trusted_proxy_hops=1 toma forwarded[-2] = el borde de Cloudflare, que rota: por eso nunca llega al tope. Con trusted_proxy_hops=2 la semántica actual toma forwarded[-3] = el cliente, y lo antepuesto por el cliente se ignora.
- **Depends on:** None
- **Paths:** app/services/push_guard.py, app/config.py, Dockerfile, app/tests/test_client_ip_proxy.py, app/tests/test_push_guard.py
- **Freeze-Allowed:** yes
- **Acceptance:** La semántica de client_ip NO cambia (forwarded[-1 - hops], fallback a request.client.host); los tests existentes de test_push_guard.py quedan como en main, sin editarse. Producción usa 2 saltos de confianza: `ENV TRUSTED_PROXY_HOPS=2` en el Dockerfile (antes del CMD); el default de app/config.py sigue en 1 para no romper tests ni local. No se confía en CF-Connecting-IP / True-Client-IP / X-Real-IP. El docstring de client_ip documenta la forma de la cabecera de Render y por qué son 2 saltos. Tests nuevos con la forma real (`cliente, 172.70.x rotando, 10.x rotando` y request.client.host rotando) y trusted_proxy_hops=2: seis altas del mismo cliente → la sexta es 429 con T429; otro cliente sigue pudiendo; una entrada falsa antepuesta por el cliente no cambia el contador; los límites de push por IP cuentan por el mismo cliente; un test lee el Dockerfile y exige TRUSTED_PROXY_HOPS=2.
- **Tests:** render_shape_resolves_client_with_two_hops, render_shape_ignores_left_forged_entries, signup_sixth_from_same_client_behind_render_is_429, signup_other_client_still_allowed, push_ip_limit_counts_render_client, dockerfile_sets_two_trusted_hops
- **Verify:** `uv run pytest -q --tb=short app/tests/test_client_ip_proxy.py app/tests/test_push_guard.py app/tests/test_owner_auth.py app/tests/test_push.py app/tests/test_businesses_multi.py`
- **Next step:** revertir el cambio de semántica de client_ip y del helper de test_push_guard.py a como están en main; Dockerfile + tests nuevos.
## HACK-100 · El puesto demo `rosa` es de solo lectura y sus cobros no se filtran por id

- **Type:** bug
- **Priority:** P0
- **Estimate:** 1 h
- **Rubric / Spec:** C1 seguridad · contradice HACK-080. app/routers/profile.py:25 y app/routers/network.py:47 usan `demo_open=True`: cualquiera edita el perfil y el horario de `rosa` (PUT 200). app/services/owner_auth.py:140 `guard_order(demo_open=True)`: GET /api/orders/<id numérico>/settlement de una orden de `rosa` responde 200 a cualquiera, mientras que GET .../split responde un 404 con texto distinto al de una orden inexistente (se distingue si el id existe).
- **Depends on:** None
- **Paths:** app/routers/profile.py, app/routers/network.py, app/services/owner_auth.py, app/routers/splits.py, app/routers/payout_accounts.py, app/tests/test_rosa_readonly.py, app/tests/test_profile_rosa.py, app/tests/test_network.py
- **Freeze-Allowed:** yes
- **Acceptance:** PUT /api/profile/rosa y PUT /api/network/rosa → 403 con T403_ROSA y nada cambia; GET públicos de rosa (perfil, red, explorar) siguen 200. GET /api/orders/{id}/settlement y GET /api/orders/{id}/split de una orden de rosa sin prueba de dueño responden exactamente igual (status y cuerpo) que un id inexistente (T404_ORDER). El demo sigue funcionando: crear cobro en rosa, Pagar por public_ref, el sondeo de Cobrar de rosa y el cierre de rosa. Si Dividir de rosa necesita split/settlement, decide con `uak decision` (clase scope) antes de cerrarlo y documenta el corte; no rompas el flujo de pago. test_profile_rosa.py:18 y :47 (PUT de rosa = 200) se cambian para sembrar la edición directo en la base o esperar 403, conservando lo que prueban (la resiembra no pisa ediciones) (autorizado por Dylan con `uak allow HACK-100 --tests`); También test_network.py:118 (PUT a rosa) pasa a rows[1], un demo no-rosa (autorizado por Dylan); ningún otro test existente se edita.
- **Tests:** rosa_profile_put_forbidden, rosa_network_put_forbidden, rosa_public_profile_still_readable, rosa_settlement_404_same_as_missing, rosa_split_404_same_as_missing, rosa_order_create_and_public_read_still_work
- **Verify:** `uv run pytest -q --tb=short app/tests/test_rosa_readonly.py app/tests/test_profile_rosa.py app/tests/test_owner_routes.py app/tests/test_owner_auth.py app/tests/test_splits.py app/tests/test_payout_accounts.py app/tests/test_network.py app/tests/test_profile.py`
- **Next step:** rojo de rosa_profile_put_forbidden y rosa_settlement_404_same_as_missing.
