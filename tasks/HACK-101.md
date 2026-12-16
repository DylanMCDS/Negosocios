# HACK-101
ID: HACK-101
State: REVIEW
Owner: dylan-1
Branch: feat/hack-101
Worktree: /Users/dylanmartinezcastillo/Documents/Repositorios/Hackathon/Negosocios-wt/hack-101
Worklog: worklog/WL-1797400774-dylan-1-HACK-101-hack.hY8Myw.md
Priority: P0
Paths: web/src/features/landing/index.tsx, web/src/features/landing/video.test.tsx, web/public/demo/, docs/DEMO.md, .uak-shots/HACK-101/
Depends: None
Verify: `npm --prefix web test -- --run src/features/landing`
Lease-Until: 1797417519
Updated: 1797403119
Task-Base: 91b4ec797d2e06048b7cbd8620ed6b2f8f8ac261
Next: Another agent reviews branch feat/hack-101 (no PR); run .uak/bin/smoke
PR: none
Evidence: npm --prefix web test -- --run src/features/landing exit 0 (16 tests); full web suite exit 0; tsc -b and oxlint clean; mp4 H.264 High + AAC LC, faststart, 123.9 s, 23070900 bytes; curl Range bytes=0-1 -> 206 locally; Chromium 390/1280: #landing/video top 99/96 px, hero link scrolls, video plays, 44 caption cues; DEMO.md section added; design-critic SHIP 1555f08 · red at 91b4ec7: AssertionError: expected null not to be null
Participants: author dylan-1 (unknown)
Events: 3
Checkpoints: 1
Sessions: 1
Last-Checkpoint: 1797403065
Task-Tip: 1555f08be52b0022fb7e890b5a1819dc8e69155c
