# Browser login acceptance (P0)

Before packaging a release, test on Linux/Wayland (Omarchy/Hyprland), using test accounts only. Do not capture passwords, tokens, cookies or full authentication URLs in logs.

- Normal launch: verify existing sessions are retained. Launch a second normal instance; confirm it redirects to the original process.
- Keep normal Surf running; launch `NITOREL_SURF_BARE=https://x.com/i/flow/login nitorel-surf`. Verify the diagnostic window has no existing cookies, no profile database I/O/LOCK failures, and normal browsing remains functional. Open a second bare instance; verify independent sessions. Close both, relaunch normal Surf and confirm existing sessions remain.
- X: reach the username/password flow and complete login with adblock on and off, then reload and confirm session persistence in normal mode. Compare bare mode and a supported mainstream browser if it still fails; record only HTTP status, request host and sanitized error code. Check Google sign-in only if offered; respect provider browser restrictions.
- Google, ChatGPT, Claude and GitHub: manually verify login and session persistence with test accounts, noting any provider restrictions. No claim of compatibility until verified.
- Run `node --test app/scripts/test-bare-profile.mjs app/scripts/test-adblock-allowlist.mjs app/scripts/test-user-agent.mjs` with Node 24 and run the frontend build.

The X exemption is a compatibility mitigation, not proof of the reported login error's root cause. Never disable Chromium sandbox, TLS checks, or delete normal-profile LOCK files.
