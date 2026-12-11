# Phase 0 — Linux acceptance gate

## Automated checks

Run in an existing checkout with Node >=22.18, Yarn 1.22.22 and the frozen-lockfile workspace dependencies already installed. The command does not install, launch or publish the app.

```bash
bash scripts/omarchy/qa.sh --regression
bash scripts/omarchy/qa.sh --full
```

The first mode runs shell syntax, installer rollback, performance diagnostics and every desktop regression suite. The second additionally runs the workspace build, main-process TypeScript check, Svelte check and desktop lint without autofix. A failing command stops the gate with its exit status. The reported commit and working tree must accompany evidence; use a clean checkout for release acceptance.

## Runtime acceptance — not covered by the script

Use a dedicated synthetic test profile and an actual Omarchy/Hyprland desktop. Do not use real user data or modify the existing profile. Record OS, kernel, Electron version, commit, launch flags, display protocol and test results.

| Gate | Acceptance |
| --- | --- |
| Startup and shutdown | Launch/relaunch; no duplicate backend, no unexpected dialogs or orphaned owned backend |
| Wayland | Window focus, minimize/restore, keyboard, IME, audio playback and tab switching work; compare XWayland only if diagnosing a reproducible failure |
| Browser | Navigate, create/close tabs, split view, session restore, PDF and normal authentication popups |
| Permissions | Camera/microphone, location and clipboard: allow, deny, remember, revoke, combined and individual media |
| Capture | Signed-out flow and synthetic signed-in Marks/Dump capture; blocked hidden-bridge redirects/popups |
| Backend | Functional request and controlled child failure/recovery; inspect diagnostics |
| Resources | Follow PERFORMANCE.md; record measured CPU/PSS and coverage for each workload |
| Release | Verify packaged install/upgrade and launch, preserve user data; no publishing until acceptance |

Each runtime gate is NOT RUN until there is actual evidence. A successful automated run does not imply runtime acceptance. Record failures and repeat the relevant regression tests after repairs; keep Ardia untouched. No new CI or paid services are required.
