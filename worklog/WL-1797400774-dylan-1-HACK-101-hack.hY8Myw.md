# worklog/WL-1797400774-dylan-1-HACK-101-hack.hY8Myw.md · HACK-101

## Live summary
- Done: video Remotion 2:04 (23.1MB, H.264+AAC, faststart, -16 LUFS), poster webp, VTT 44 cues, landing section 2 columnas + enlace hero, DEMO.md; tests landing 16 OK, suite web OK, 206 local OK, Chromium 390/1280 OK
- Decision: chrome-headless-shell 158 de Remotion no carga en esta Mac: remotion.config.ts usa el headless de Playwright 1259
- Why: el root rAF nunca dispara con el binario incluido
- Failing: WebKit no instalado para la versión de Playwright; no probado
- Commands: npm --prefix web test -- --run src/features/landing; curl -H 'Range: bytes=0-1' /demo/negosocios-demo.mp4 -> 206
- Next: design-critic SHIP en 1555f08b, luego uak done HACK-101, review por otra identidad, merge, deploy manual de Dylan y curl en prod (video/mp4, 23070900, 206, /api/health/limits max_charge_cents=15)

## History
- 1797400774 | CLAIMED | dylan-1 | claim; next: rojo de landing_muestra_video_demo en web/src/features/landing/video.test.tsx. | Harness: unknown | Model: unknown
- 1797403065 | CLAIMED | dylan-1 | checkpoint; next: design-critic SHIP en 1555f08b, luego uak done HACK-101, review por otra identidad, merge, deploy manual de Dylan y curl en prod (video/mp4, 23070900, 206, /api/health/limits max_charge_cents=15) | Harness: unknown | Model: unknown
