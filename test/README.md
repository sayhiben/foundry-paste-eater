# Playwright Smoke Tests

## Run one case

[Choose a check](../TESTING.md#pick-a-check) before starting Foundry. Use [Vitest](../TESTING.md#targeted) for a deterministic rule. For a browser or Foundry interaction, select the spec and case by name. Preview the selection offline if needed.

```sh
npm run test:list -- chat-drafts.spec.js -g "only the intended player"
```

That preview lists one private PDF test and executes zero cases. For a live run, confirm the [configuration](#configuration), tested bundle and **disposable QA world** first. Setup can reset sessions, change QA users and clear scene documents. Use one run per world.

```sh
npm run test:smoke -- chat-drafts.spec.js -g "only the intended player"
```

This case uses a GM and two Players. Check the actual result, including any skips. [Reuse matching results](../TESTING.md#pr-evidence) across related changes. Leave unfiltered browser runs for release candidates, periodic regression or explicit requests.

## Scope

The suite is designed to cover the browser-driven flows that can be validated against a running Foundry world:
- Canvas image paste into Tiles
- Canvas image paste into Tokens
- Selected token and tile replacement, including multi-selection updates
- Selected note icon replacement
- Canvas video paste into Tiles and Tokens
- Selected tile replacement with video media
- Mixed file-and-text paste payloads
- Contextual plain-text note creation, append, selected-tile note creation, selected-note append, and multi-placeable text application
- Focused Actor, Item, and token-config art-field routing
- Non-media URL fallback to contextual text notes
- HTML `img[src]` media URL extraction
- Hidden-mode paste with `Caps Lock`
- Chat media paste, video paste, drag/drop, and upload
- Private chat recipients, PDF Journal ownership, cancellation, mode changes during audio prompts, and draft protection in `chat-drafts.spec.js`
- Chat to canvas and back in `chat-focus.spec.js`. Playwright clicks the board and presses the paste shortcut. The test cancels the paste during capture and checks its destination without inspecting the clipboard.
- Per-client native paste modifier settings and canvas event handling in `config.spec.js`
- Chat plain-text and non-media URL fallback
- Direct media URL paste for creation and replacement
- Scene-control paste, upload, and manual-paste prompt fallbacks
- Multi-item async clipboard-read handling
- Copied-object priority handling
- Chat upload button flow
- Behavior-setting flows in `test/playwright/config.spec.js`, including empty-canvas targeting, backing-actor creation, chat display modes, canvas text mode, scene-paste prompt mode, selected-token image modes, and upload-destination persistence
- Permissions and feature-toggle flows in `test/playwright/permissions.spec.js`, including non-GM scene controls, minimum-role gates, and owned-token replacement
- Error-reporting flows in `test/playwright/error-reporting.spec.js`, including player alerts, GM relay dialogs, and verbose logfile download behavior
- Support flows in `test/playwright/support.spec.js`, including the GM-only readiness panel, support-bundle download, and uploaded-media audit rendering/export

It intentionally does not try to replace all manual QA. Browser permission prompts, real `navigator.clipboard.read()` behavior, Safari/iOS/Android specifics, remote-host CORS failures, Forge integration, and visual animation/video playback still belong in manual testing.

S3-compatible storage is covered separately by an opt-in smoke spec when you provide a live bucket and a Foundry server that is already configured for S3. The S3 smoke now tries to refresh the Foundry-side AWS session from your current AWS CLI credentials before it starts, and it can also inject a custom S3-compatible endpoint into Foundry's AWS JSON config before restart.

## Prerequisites

1. Install dependencies:
   `npm install`
2. Install the Playwright browser used by the suite:
   `npx playwright install chromium`
3. Start Foundry VTT and make sure:
   - the `foundry-paste-eater` module is enabled
   - you can log in as a GM
   - a scene is active and the canvas loads normally

## Configuration

The suite uses these environment variables:

- `FOUNDRY_URL`
  Full URL to the Foundry page you want Playwright to open. This can be a base Foundry URL or a direct join URL. Defaults to `http://127.0.0.1:30000`.
- `FOUNDRY_GM_USER`
  GM user name or ID. Defaults to `Clipboard QA 1`.
- `FOUNDRY_GM_PASSWORD`
  Password for the selected GM. Defaults to an empty string.
- `FOUNDRY_STORAGE_STATE`
  Optional Playwright storage-state JSON path for a pre-authenticated session. If omitted, Playwright global setup logs in once as the default GM user and writes a reusable storage-state file under `test/playwright/.auth/`.
- `PW_BROWSER`
  Browser name for the Playwright project. Defaults to `chromium`.
- `PW_CHROMIUM_CHANNEL`
  Set to `chrome` to run Chromium tests with installed Google Chrome. Foundry 14.371 requires Chromium 146 or later, and the locked Playwright version ships Chromium 145.
- `FOUNDRY_DATA_PATH` and `FOUNDRY_WORLD_ID`
  For a local Node.js server, set both the absolute Foundry user data directory (the parent of `Data`) and the test world's folder name. Otherwise the suite discovers a Docker container by port.
- `FOUNDRY_CLASSIC_LEVEL_PATH`
  Path to `node_modules/classic-level` under the Foundry installation for helpers that access the user store.
- `PW_HEADLESS`
  Set to `true` to force headless. Local default is headed because Foundry and PIXI are more reliable there; CI still defaults to headless. The local Playwright config now runs headless Chromium through the full `chromium` channel with software-WebGL flags so Foundry can initialize without the PIXI `getExtension` crash or the `chrome-headless-shell` 90% loading stall.
- `FOUNDRY_S3_BUCKET`
  Optional bucket name for the opt-in S3-compatible storage smoke spec in `test/playwright/s3.spec.js`.
- `FOUNDRY_S3_REFRESH`
  Optional. Defaults to `true`. Set to `false` to disable the pre-test refresh of Foundry's S3 credentials from the AWS CLI session.
- `FOUNDRY_S3_AWS_CONFIG_PATH`
  Optional explicit path to the Foundry AWS JSON config file that should be refreshed before the S3 smoke runs.
- `FOUNDRY_DOCKER_CONTAINER`
  Optional Docker container name or id for the running Foundry server. If omitted, the S3 smoke tries to auto-detect a container that exposes the current Foundry port and a bind-mounted `/data` directory.
- `FOUNDRY_S3_RESTART_COMMAND`
  Optional shell command to restart Foundry after the S3 config file is refreshed. This is useful when your Foundry server is not running in Docker.
- `FOUNDRY_S3_ENDPOINT`
  Optional custom S3-compatible endpoint or base URL to write into Foundry's AWS JSON config before the S3 smoke runs. Useful for Cloudflare R2, MinIO, and similar providers.
- `FOUNDRY_S3_FORCE_PATH_STYLE`
  Optional boolean override written into Foundry's AWS JSON config before the S3 smoke runs. Set this when your S3-compatible provider requires path-style URLs.

Examples:

For a Windows Node.js server with the QA users described below, run in PowerShell after adjusting the paths and world ID.

```powershell
$env:FOUNDRY_DATA_PATH = 'D:\Foundry\userdata'
$env:FOUNDRY_WORLD_ID = 'paste-eater-qa'
$env:FOUNDRY_CLASSIC_LEVEL_PATH = 'D:\Foundry\app\node_modules\classic-level'
$env:PW_HEADLESS = 'true'
$env:PW_CHROMIUM_CHANNEL = 'chrome'
npm.cmd run test:smoke -- smoke.canvas-media.spec.js -g "intrinsic square SVG"
```

```bash
FOUNDRY_URL=http://127.0.0.1:30000 \
FOUNDRY_GM_USER=Gamemaster \
FOUNDRY_GM_PASSWORD=secret \
npm run test:smoke -- smoke.canvas-media.spec.js -g "intrinsic square SVG"
```

```bash
env -u FOUNDRY_GM_PASSWORD \
FOUNDRY_URL=http://127.0.0.1:30000 \
FOUNDRY_GM_USER=Gamemaster \
npm run test:smoke -- smoke.canvas-media.spec.js -g "intrinsic square SVG"
```

```bash
FOUNDRY_URL=http://127.0.0.1:30000 \
FOUNDRY_STORAGE_STATE=test/.auth/gm.json \
npm run test:headed -- smoke.canvas-media.spec.js -g "intrinsic square SVG"
```

```bash
FOUNDRY_URL=http://127.0.0.1:30000 \
FOUNDRY_GM_USER=Gamemaster \
FOUNDRY_S3_BUCKET=foundry-store \
npm run test:smoke:s3
```

## Commands

- `npm run test:smoke -- <spec> -g "<name>"`
  Run matching cases. Local runs default to headed. Omitting both filters runs the whole suite.
- `npm run test:headed -- <spec> -g "<name>"`
  Run matching cases in a headed browser explicitly.
- `npm run typecheck`
  Run the JS + JSDoc contract check for the support/report surface and shared test contracts.
- `npm run verify:bundle`
  Rebuild the runtime and fail if `foundry-paste-eater.js` differs from its pre-run working copy.
- `npm run verify:release`
  Run the local release gate: lint, unit tests, typecheck, bundle parity, packaging, and smoke tests when Foundry is reachable.
- `npm run test:smoke:s3`
  Run the opt-in S3-compatible storage smoke spec. By default it refreshes the Foundry-side AWS session from `aws configure export-credentials --format process`, updates the configured Foundry AWS JSON file, and restarts the Foundry server when it can auto-detect a Dockerized `/data` mount or when you provide an explicit restart command.
- `npm test`
  Run the unit suite and coverage checks without launching Foundry.
- `npm run test:install`
  Install the default Chromium browser for Playwright.
- `npm run test:list -- <spec> -g "<name>"`
  List the selected Playwright tests without executing them or replacing the last HTML report.

## Notes

- The main single-user browser specs (`smoke.canvas-media.spec.js`, `smoke.canvas-text.spec.js`, `smoke.chat.spec.js`, `smoke.art-fields.spec.js`, `smoke.direct-urls.spec.js`, `smoke.misc.spec.js`, `config.spec.js`, and `s3.spec.js`) reuse one authenticated Foundry page per spec worker instead of logging in again for every test. That shared page is reloaded in `beforeEach` so the DOM starts clean without paying the full login cost repeatedly.
- Multi-user specs still create separate authenticated contexts per user, but they reuse cached storage state where possible instead of rejoining from scratch on every session.
- The suite uses the active scene, but `beginClipboardRun(...)` now clears all scene `Token`, `Tile`, and `Note` documents before each browser test run. Tests must create the exact scene fixtures they need instead of relying on pre-existing placeables.
- If a browser test truly needs preserved scene state, opt out deliberately with `cleanScenePlaceables: false` when calling `beginClipboardRun(...)`.
- Foundry loads the live module from `Data/modules/foundry-paste-eater` under its user data directory. Link the checkout there or sync the runtime and test fixtures after each build.
- If the local world boots without an active scene, the Playwright harness now activates an existing scene or creates a temporary one before continuing so `canvas.ready` can succeed.
- The permissions smoke spec reseeds the local QA users from Foundry's world user store before it runs. The expected local roles are `Gamemaster` and `Clipboard QA 1` as GMs, with `Clipboard QA 2` and `Clipboard QA 3` as Players.
- Local Playwright runs default to headed Chromium because Foundry's graphics stack is not reliable under headless Chromium in this environment.
- Headless Chromium defaults to the full browser and software WebGL. On Windows, `PW_CHROMIUM_CHANNEL=chrome` uses Direct3D 11 for hardware WebGL so Foundry’s persistent software-rendering warning stays clear of sheet controls.
- Keyboard paste coverage follows the browser's native `paste` event. The module's explicit `Paste Media` scene tool is the only path that still depends on `navigator.clipboard.read()`.
- Uploaded media files remain in the configured `playwright` upload subfolders. They are isolated by test run id but are not automatically deleted from disk.
- The module now supports organized upload subfolders such as `canvas/<user-id>/<YYYY-MM>/`, `chat/<user-id>/<YYYY-MM>/`, and `document-art/<user-id>/<YYYY-MM>/`. Browser tests that assert uploaded paths should account for those context prefixes when the setting is enabled.
- The module does not delete uploaded media or manage lifecycle expiration. Treat cleanup and retention as backend-admin policy, especially for S3-compatible storage.
- The readiness panel and uploaded-media audit are intentionally read-only. Browser tests for those panels should assert summaries, exports, and launch actions, not side effects on world content or storage.
- Support-bundle assertions should check for redaction of signed URLs and secret-shaped fields even when those URLs are embedded inside larger JSON-like strings.
- Player media-upload tests prepare the actual player destination as GM, including context, player ID and month when organized paths are enabled.
- The optional S3-compatible storage smoke spec deletes the uploaded S3 prefix after it verifies the object landed in the configured bucket.
- The S3-compatible storage smoke now checks browser render success as well as upload success. Your bucket needs CORS for media `GET` and `HEAD` requests or Foundry may create the tile document but fail to render the texture.
- The S3 smoke refresh only updates the Foundry-side AWS config file and restarts the Foundry server. It does not change repository files.
- The module itself does not override Foundry's server-side S3 endpoint. If you want a different base URL for a provider like R2, set it in Foundry's AWS config or provide `FOUNDRY_S3_ENDPOINT` for the smoke harness.
- The tests drive Foundry through real DOM `paste` and file-upload paths and assert against Foundry document state through `canvas.scene`, `game.messages`, and `game.journal`.
- Each test temporarily enables the module's `Verbose logging` setting and relays `Foundry Paste Eater [...]` browser-console lines into the Playwright output, which makes failures much easier to diagnose.
