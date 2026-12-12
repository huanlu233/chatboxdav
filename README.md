# ChatboxDAV

ChatboxDAV is an independent Android distribution of [Chatbox](https://github.com/chatboxai/chatbox), with manually selected WebDAV conversation backups. It is not an official Chatbox release. Both the upstream license and attribution are retained under GPL-3.0.

## Features

- Configure WebDAV in Settings; save selected conversations manually with an editable project name.
- List remote projects and import only explicitly selected projects. An empty selection never means import everything.
- Native Android HTTP transport supports 123pan redirect downloads without leaking credentials to a CDN.
- Android update checks and the About update link use **huanlu233/chatboxdav Releases**, not Chatbox's update service. APK installation remains an explicit Android user action.

## Upstream is not patched

`upstream.json` pins the official release and exact commit. A pristine checkout is materialized under `.build/upstream`. No upstream tracked source file is rewritten or committed into this repository.

- `webdav-module/`: HTTP client, redirect/security logic, Capacitor plugin, isolated tests.
- `integration/renderer/`: WebDAV dialogs, settings, selective backup/import and distribution update checker.
- `integration/plugin.mjs`: eight fail-closed, in-memory build hooks that call the extension from Settings, the conversation menu, backup delivery, both update entry points and mobile LM Studio transport. They do not replace upstream backup algorithms.
- `scripts/verify-upstream.mjs`: refuses any changed upstream tracked file or mismatched commit.
- `scripts/guard-release-patch.mjs`: restricts published source patches to WebDAV integration files and prevents changes to Chatbox upstream code.

This is release-pin integration, **not a Git merge that rewrites Chatbox core**. If an upstream API or hook is incompatible, the release stops for WebDAV adapter maintenance.

## Automatic releases

The `Upstream sync and Android release` workflow checks every six hours, on manual dispatch, and on relevant pushes to `main`. It processes stable upstream versions in ascending order, ignores drafts/prereleases, runs WebDAV, backup and upstream unit tests plus TypeScript checks, builds Android, verifies the unchanged upstream tree, and signs on a separate clean runner. Only a passing build is published. Version names and Android version codes increase together. Failures create a GitHub issue instead of shipping an unchecked APK. Scheduled workflows may need re-enabling after GitHub disables an inactive repository's schedules.

Build or publication failures open a release-blocker issue or update the existing report with the failed run. Only a successful publication closes the bot's blocker; cancelled runs and checks with no release leave it open. If the source pin reached main but its release was not published, a scheduled check retries that version before advancing upstream. The workflow does not call an AI service or modify code to repair failures; WebDAV fixes are made and reviewed as ordinary source changes.

Persistent signing secrets:

```text
ANDROID_KEYSTORE_BASE64
ANDROID_KEY_ALIAS
ANDROID_KEYSTORE_PASSWORD
ANDROID_KEY_PASSWORD
```

`scripts/configure-signing.ps1` creates a private release key inside `.local/signing` and sends it to GitHub's encrypted repository secrets through an already authenticated `gh`. It never writes a global Git or CLI setting. Keep a secure backup of this key before deleting the project folder: future APK updates must use the same certificate. Do not commit or share `.local`. The old 1.0.1 test-signed APK uses a different certificate; export your conversations before uninstalling it to install this production-signed distribution.

## Local build

Use the exact Node version in `.nvmrc`, pnpm 10.33.0, JDK 21 and Android SDK platform/build-tools 35. With nvm, run `nvm install` and `nvm use` from this directory. On Windows the existing portable environment can be dot-sourced before building. Check `node --version` against `.nvmrc`. CI restores that Node directory for each build and publish command, even if another action changes PATH. Update `.nvmrc` deliberately when changing the build toolchain.

```sh
node scripts/prepare.mjs
node scripts/check.mjs
node scripts/build.mjs
# Set SIGNING_KEYSTORE, SIGNING_ALIAS, SIGNING_STORE_PASSWORD, SIGNING_KEY_PASSWORD
node scripts/sign.mjs
```

Set `PNPM_CLI` to an absolute portable `pnpm.cjs` path when pnpm is not on PATH. All generated upstream files and build outputs are ignored. The Android package ID remains `xyz.chatboxapp.ce.webdav`. Android compatibility follows the upstream Capacitor configuration; the current WebDAV native module declares minimum API 23 (Android 6.0), target SDK 35 and compile SDK 35. The build checks these values and stops if a future upstream change makes the WebDAV module internally inconsistent. This is not a claim that every historical Android release is supported. Release assets include the APK, checksums, exact build manifest, distribution source and pristine upstream source. No WebDAV account, password, user conversation, local download or private key is part of the repository or APK.

## Verification scope

Tests cover selected-conversation export, renamed projects, selected-project import, partial import errors, cancellation, redirect credential stripping and distribution version comparison. Automated tests and successful compilation are not a substitute for physical Android device testing.
