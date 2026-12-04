# Select and verify Phaser dependency corrections

## Select by feature and symptom

- [documented] These seven independent installers target exactly `phaser@4.2.1`. Select the corrections required by the game's features and reproduced symptoms. The order below is fixed even when arguments arrive in another order; no selection is automatic. Each installer corrects its native source and both unminified bundles, `dist/phaser.esm.js` and `dist/phaser.js`.

| Order | Patch ID | Feature and symptom | Installer and composition boundary | Verification command | Remove after a reviewed upstream fix |
| --- | --- | --- | --- | --- | --- |
| 1 | `gamepad-held-input` | Gamepad controls: older unchanged timestamps leave held values and axes stale or lose release/fresh-press edges. | [phaser-gamepad-held-input-patch.mjs](../../phaser-input/scripts/assets/phaser-gamepad-held-input-patch.mjs): `Gamepad.js` timestamp guard only; independent of lifecycle ordering and cached membership. | `node --test tests/phaser-gamepad-held-input.test.mjs` | Upstream accepts old unchanged snapshots at boot, acquisition and resume, preserving native constructor seeding and exact-once release/fresh-press edges. |
| 2 | `gamepad-lifecycle` | Gamepad connection capture: a held down can precede connected/disconnected callbacks; stopped scenes retain queued lifecycle events. | [phaser-gamepad-lifecycle-patch.mjs](../../phaser-input/scripts/assets/phaser-gamepad-lifecycle-patch.mjs): `GamepadPlugin.js` FIFO lifecycle publication and shutdown queue; held timestamp correction remains separate. | `node --test tests/phaser-gamepad-lifecycle.test.mjs` | Upstream publishes usable FIFO lifecycle before controls and retires stopped queues with bounded native listeners across restarts. |
| 3 | `audio-decode` | WebAudio loading: a rejected native decode Promise escapes despite the legacy error callback completing file failure. | [phaser-audio-decode-patch.mjs](../../phaser-audio/scripts/assets/phaser-audio-decode-patch.mjs): `AudioFile.js` Promise rejection handling; visibility lifetime is separate. | `node --test tests/phaser-audio-decode.test.mjs` | Upstream handles the native decode Promise and callbacks without unhandled rejection or duplicate completion. |
| 4 | `audio-visibility` | WebAudio visibility: the delayed callback uses a destroyed manager's closed or replaced context. | [phaser-audio-visibility-patch.mjs](../../phaser-audio/scripts/assets/phaser-audio-visibility-patch.mjs): `WebAudioSoundManager.js` callback lifetime/context guard; retains the live 100ms suspend/resume path. | `node --test tests/phaser-audio-visibility.test.mjs` | Upstream admits only a live manager's current open context while retaining the live visibility behavior. |
| 5 | `dynamic-texture` | WebGL DynamicTexture creation: replacing the initial TextureSource wrapper leaves an owned texture behind. | [phaser-dynamic-texture-patch.mjs](../../phaser-rendering/scripts/assets/phaser-dynamic-texture-patch.mjs): `DynamicTexture.js` disposes that wrapper before replacement; framebuffer and sampler ownership remain separate. | `node --test tests/phaser-dynamic-texture.test.mjs` | Upstream disposes the replaced TextureSource wrapper while preserving native drawing, resizing and destruction. |
| 6 | `framebuffer-restore` | WebGL context restoration: framebuffer recreation tries to delete handles invalidated by context loss. | [phaser-framebuffer-restore-patch.mjs](../../phaser-rendering/scripts/assets/phaser-framebuffer-restore-patch.mjs): `WebGLFramebufferWrapper.js` deletion guard; still deletes valid resources recreated during restore. | `node --test tests/phaser-framebuffer-restore.test.mjs` | Upstream avoids previous-context deletion and still disposes live resources recreated during native restore. |
| 7 | `texture-units` | WebGL sampler ownership: the completeness placeholder survives reinitialization or renderer destruction. | [phaser-texture-units-patch.mjs](../../phaser-rendering/scripts/assets/phaser-texture-units-patch.mjs): `WebGLTextureUnitsWrapper.js` and `WebGLRenderer.js` own and retire the placeholder; retains it during rendering. | `node --test tests/phaser-texture-units.test.mjs` | Upstream releases live current-context placeholders on reinit/destruction, preserves sampler completeness and handles context loss. |

## Generate and commit a repo-owned patch

- [tested] [patch-phaser.mjs](../../../examples/node/patch-phaser.mjs) composes the shipped installers in fixed order as a one-time generator and verifier. `node --test tests/phaser-patch-orchestrator.test.mjs` covers single/subset/full selections, idempotence, LF/CRLF, preflight refusal, verify hashes and temp cleanup.
- [general] Target projects should commit repo-owned package-manager `.patch` files (`patch-package` for npm/yarn, `pnpm patch` / `patchedDependencies` for pnpm) instead of calling `patch-phaser.mjs` from `postinstall`. That keeps installs self-contained in CI and contributor checkouts with no runtime path into `agent-phaser`.

Generate a `.patch` once against a clean `phaser@4.2.1` install, verify it, then switch to the game directory to capture and commit the patch (keep `patch-phaser.mjs` beside its `skills/` directory while generating; copying it alone drops its imports):

```sh
node examples/node/patch-phaser.mjs /path/to/game/node_modules/phaser --patches gamepad-held-input,gamepad-lifecycle
node examples/node/patch-phaser.mjs /path/to/game/node_modules/phaser --patches gamepad-held-input,gamepad-lifecycle --verify
cd /path/to/game
npx patch-package phaser
# pnpm: run `pnpm patch phaser@4.2.1`, apply to the edit dir, then `pnpm patch-commit <edit-dir>`
```

The generator API is `patchPhaser(packageDirectory, {patches: ['gamepad-held-input'], verify: false})`; `PATCH_IDS` lists supported IDs. It returns `{patches, changed, verified}` with ordered IDs and relative changed paths. Apply returns `verified: true` after staging; verify returns `verified: false` (CLI exit 1) when recognized input is uncorrected, or empty `changed` (exit 0) when patched. Invalid/unknown input throws (exit 1).

Apply validates the manifest, stages the full composition in a temp directory, and checks idempotence. Missing selection, unknown IDs, unsupported version, unknown/ambiguous fragments, or inconsistent source/bundle states refuse before any write. One selected correction may already be applied while another is pristine; unrelated files are preserved uncertified.

Verify stages on isolated copies without publishing. Both modes recheck original SHA-256 hashes before returning and delete temp copies on success or failure. Hashes come from the supplied package; there is no patch-subset identity table.

## Integration and removal

- [general] Commit the `.patch` file (`patches/phaser+4.2.1.patch` with `"postinstall": "patch-package"`, or pnpm's `patchedDependencies`) so the package manager applies it after install and before bundler optimization; recreate any existing optimized dependency cache afterward. Individual installer entrypoints (`{changed: [...]}`) remain available for one-time generation and standalone verification.

There are no downloads, automatic choices or runtime monkey patches. Generation writes are not crash-atomic or locked against concurrent writers; pause other install/build work while generating. I/O failures can leave partial writes; hash checks catch preflight changes, not every race after it.

For a Phaser upgrade, drop the `.patch` on a clean branch, rerun each row's behavior controls (including adverse/repeat controls) against unpatched upstream bytes, and remove only corrections whose upstream behavior passes. Every installer refuses versions other than 4.2.1; a newer version alone never proves a fix. See [lifecycle hazards](../../phaser-input/references/gamepad-lifecycle-hazards.md) for browser/controller limits; Node rendering controls do not prove GPU coverage (use the rendering probes).
