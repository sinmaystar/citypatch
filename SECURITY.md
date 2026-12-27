# Security and personal data

If you find a vulnerability, private address, identifying image, credential or unexpected upload, share the affected revision, minimal redacted steps and impact privately with the project owner. Use the private reporting option in GitHub’s Security panel when available. The supported development line is `main`. Avoid public issues and unredacted logs for sensitive findings.

## Review surfaces

- Treat contributed code and binary assets as untrusted. Inspect the patch before running scripts. Install with `npm ci --ignore-scripts`. Use an isolated environment without credentials for untrusted builds. Keep CI tokens read-only and release credentials out of contribution jobs.
- Browser input is local to each origin. Progress may contain captures, place history and photos. Use fresh browser profiles for tests. Never collect a player's real storage to make a test pass.
- Keep personal projects under `.local/`. The studio and private preview bind to loopback. Anyone with local access may still be able to view those files. Avoid tunnelling or hosting a private preview. Review model metadata, filenames, packed textures, file-manager state and embedded content before sharing anything.
- Do not execute submitted Blender scripts, drivers, macros or packages to inspect a contribution. Use the static validators first. A trusted author can reproduce their own export with automatic execution disabled in a separate process. Disabling automatic scripts is only one precaution. Treat unfamiliar files with a current isolated viewer.
- `npm run check:repo` scans specific patterns and public paths in the working tree. Also review history and artifacts. It cannot establish that an image is safe to publish or catch every credential. A disclosed secret should be revoked and rotated by its owner.
- Keep [production delivery](docs/hosting.md) restricted to a reviewed commit and approved environment. Inspect changes to build tools, dependency locks, actions, permissions, redirects and headers just as carefully as source.

中文说明 · 私人住所请放在 `.local/`。验证只使用临时浏览器和本地地址。涉及隐私或漏洞的情况请单独联系维护者，不要把个人资料放进公开问题或 CI 证据。
