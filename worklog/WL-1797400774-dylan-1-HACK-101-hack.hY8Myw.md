# worklog/WL-1797400774-dylan-1-HACK-101-hack.hY8Myw.md · HACK-101

## Live summary
- Done: npm --prefix web test -- --run src/features/landing exit 0 (16 tests); full web suite exit 0; tsc -b and oxlint clean; mp4 H.264 High + AAC LC, faststart, 123.9 s, 23070900 bytes; curl Range bytes=0-1 -> 206 locally; Chromium 390/1280: #landing/video top 99/96 px, hero link scrolls, video plays, 44 caption cues; DEMO.md section added; design-critic SHIP 1555f08 · red at 91b4ec7: AssertionError: expected null not to be null
- Decision: chrome-headless-shell 158 de Remotion no carga en esta Mac: remotion.config.ts usa el headless de Playwright 1259
- Why: el root rAF nunca dispara con el binario incluido
- Failing: WebKit no instalado para la versión de Playwright; no probado
- Commands: npm --prefix web test -- --run src/features/landing; curl -H 'Range: bytes=0-1' /demo/negosocios-demo.mp4 -> 206
- Next: Integrated in main: c52ec7b028fd9a136e111103c7d53ee37098f6e2 (recorded by dylan)

## History
- 1797400774 | CLAIMED | dylan-1 | claim; next: rojo de landing_muestra_video_demo en web/src/features/landing/video.test.tsx. | Harness: unknown | Model: unknown
- 1797403065 | CLAIMED | dylan-1 | checkpoint; next: design-critic SHIP en 1555f08b, luego uak done HACK-101, review por otra identidad, merge, deploy manual de Dylan y curl en prod (video/mp4, 23070900, 206, /api/health/limits max_charge_cents=15) | Harness: unknown | Model: unknown
- 1797403119 | REVIEW | dylan-1 | done; PR none; evidence: npm --prefix web test -- --run src/features/landing exit 0 (16 tests); full web suite exit 0; tsc -b and oxlint clean; mp4 H.264 High + AAC LC, faststart, 123.9 s, 23070900 bytes; curl Range bytes=0-1 -> 206 locally; Chromium 390/1280: #landing/video top 99/96 px, hero link scrolls, video plays, 44 caption cues; DEMO.md section added; design-critic SHIP 1555f08 · red at 91b4ec7: AssertionError: expected null not to be null; reviewer: - | Harness: unknown | Model: unknown
- 1797661354 | INTEGRATED | dylan | integrate; recorded by dylan; PR none; merged c52ec7b028fd9a136e111103c7d53ee37098f6e2; proof ancestry | Harness: claude-code | Model: claude-opus-5-5
