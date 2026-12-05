# HACK-078
ID: HACK-078
State: CLAIMED
Owner: dylan-3
Branch: feat/hack-078
Worktree: /home/box/projects/Negosocios-main-wt/hack-078
Worklog: worklog/WL-1796451725-dylan-3-HACK-078-hack.H4ER0b.md
Priority: P0
Paths: app/routers/push.py, app/services/push_guard.py, app/services/payments.py, app/services/orders.py, app/db.py, app/tests/test_push_guard.py, app/tests/test_push.py
Depends: HACK-074
Verify: `uv run pytest -q --tb=short -x app/tests/test_push_guard.py app/tests/test_push.py app/tests/test_push_switch.py app/tests/test_orders.py`
Lease-Until: 1796455432
Updated: 1796452732
Task-Base: 173fbf036310e62b6973c9725fae8b9d8fe61899
Next: Apply option: Exclusividad del push por 360 s; IP solo cuenta reservas aceptadas; saneamiento QR se aplica al concepto enviado al proveedor
PR: -
Evidence: -
Thread-Read: 464
