# Security and release gate — 0.2.0-2 candidate

Installed baseline: 0.2.0-1. Do not publish intermediate packages. Review all PRs from #62 onwards, merge only after their tests and signature checks pass, then publish one signed consolidated package on the authorized Omarchy release machine.

## Existing history (observed 2026-12-12)

The original commit of #62 (6b710fc), and those of #64 (35951557), #65 (e822b7ec), #66 (1cb396fe), #67 (9b911f86), were unsigned at merge. Their merge commits are GitHub Verified; #63's original commits were Verified. A signed merge does not retroactively sign its parent. No rewriting published main history. Record the owner's explicit disposition of these exceptions before authorizing the release.

## New changes

- All new PR commits must be signed with the authorized signing identity and GitHub Verified, not just Signed-off-by. A signature alone is not proof of safe code.
- The signature workflow must be configured as a required check for main in GitHub repository rules; adding workflow YAML alone does not make it mandatory.
- Also require build and relevant regression checks. Review the merged candidate, not only isolated PR branches.
- Verify real Omarchy/Wayland browsing, logins, PDF, notebook, Marks clipping and download flows; test sandbox and permissions in the packaged runtime, invalid TLS certificate rejection and recovery after restart.
- No claim of phishing, malware detection, CT, private browsing or password management until the corresponding implementation and evidence exist.
- Verify the final version is newer than live, source checkout clean, signed release tag and final commit. Run packaging/arch/publish --dry-run before the one real publish. Verify the downloaded package and both repository indexes against the established Nitorel Release key.

## Operational separation

Git commit signing and package signing are separate trust mechanisms. Do not copy private keys to CI, add unknown trusted keys, or disable verification. Until every release gate passes, status is NO-GO.
