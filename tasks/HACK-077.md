# HACK-077
ID: HACK-077
State: CLAIMED
Owner: dylan-3
Branch: feat/hack-077
Worktree: /home/box/projects/Negosocios-main-wt/hack-077
Worklog: worklog/WL-1796450817-dylan-3-HACK-077-hack.wuPU0F.md
Priority: P0
Paths: app/routers/webhooks.py, app/services/pey_webhook.py, app/tests/test_webhook_secret.py
Depends: None
Verify: `uv run pytest -q --tb=short -x app/tests/test_webhook_secret.py app/tests/test_webhooks.py app/tests/test_pey.py app/tests/test_payments_real_payload.py`
Lease-Until: 1796453517
Updated: 1796450817
Task-Base: fe7be54a3d1b34a35e1ad8ca828362c3664fd01f
Next: rojo de test_degenerate_secret_rejects_forged_signature_401 parametrizado con "", "whsec_", " ", "whsec_!!".
PR: -
Evidence: -
Participants: author dylan-3 (unknown)
Events: 1
Checkpoints: 0
Sessions: 1
Last-Checkpoint: 0
