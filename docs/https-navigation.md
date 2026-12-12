# Experimental HTTPS-only navigation

Launch a new browser process with `NITOREL_SURF_HTTPS_ONLY=1 nitorel-surf` to enable strict top-level navigation for the normal browsing session. HTTP GET navigations upgrade to HTTPS; other HTTP methods are blocked. HTTP-only sites (including local development servers) may stop working; quit and restart without the variable if necessary. No automatic insecure fallback. The option is intentionally opt-in pending UI and compatibility testing. The bare diagnostic mode is not covered by the normal browsing-session policy.

Chromium validates TLS certificates; the application explicitly rejects certificate errors and refuses several known insecure command-line switches in packaged builds. This is not certificate transparency, malware detection, or a guarantee against every possible startup override.

Acceptance: test plain HTTP redirects, HTTPS failures, HTTP-only intranet, non-GET navigation, OAuth popup, mixed content, and invalid certificates with a local synthetic test server. Verify the production launcher without insecure flags. Merge only after CI and review; package release requires the consolidated acceptance gate.
