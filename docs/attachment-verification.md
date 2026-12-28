# Attachment client verification

[Living checklist on GitHub](https://github.com/sayhiben/foundry-paste-eater/issues/20) · [Attachment cases](attachments.md) · [Target IDs](paste-targets.md) · [Client and input guide](clipboard-platforms.md)

**Baseline on 28 December 2026.** Windows host, Foundry VTT 14.371, Universal Tabletop 1.2.1, GM account, local build of Paste Eater 1.4.2. Record newer results alongside their versions. Count a native check only for the exact producer, gesture, target, role and device tested. Keep failures and blocked cases visible. A blank platform history means pending.

## Review follow-up on 28 December 2026 (UTC)

**Detached PDF sheet · WI02, WI03, JO07 · [#19](https://github.com/sayhiben/foundry-paste-eater/issues/19).** On Windows, headless Chrome for Testing 159.0.8154.6 ran Foundry 14.371 with Universal Tabletop 1.2.1, a GM and User Data. The bundle was `3188224` (SHA-256 prefix `5a7f950e49ab`). In the first probe the second window was still loading during the move. Waiting for its document before moving the sheet fixed the probe.

Eight automated checks passed on a real, unsaved PDF sheet. Playwright sent Ctrl+V in the workspace, after detaching, beside a nonmodal dialog, after moving to a second detached window, after reattaching and after detaching again. Chromium's Paste editing command also worked in a detached window. Each of these seven actions delivered one trusted `text/plain` event, one blocked local PDF request and one staged URL change. Ctrl+V in the adjacent title field stayed native with no request. Foundry opened and closed three detached windows. No uploads, persisted document changes or page errors occurred. These actions used the isolated browser clipboard.

**Windows clipboard in a detached PDF sheet · WI03, JO07 · [#19](https://github.com/sayhiben/foundry-paste-eater/issues/19).** Three checks passed in Chrome 159.0.8154.113 on Foundry 14.371 with Universal Tabletop 1.2.1, a GM and User Data. The runtime at `17876d3` matched the bundle above. Windows supplied a different local PDF URL for each paste. The probe compared the original `text/plain` data with the expected URL without replacing it.

- Playwright sent Ctrl+V to the detached sheet’s **File Path**. A separate desktop action chose **Paste** from the detached Chrome window’s title-bar menu. Each delivered one trusted paste event, one blocked local request and one input/change pair that staged the exact URL. Only the shortcut produced a Ctrl+V keydown.
- Ctrl+V in the adjacent page title inserted the text normally with no request. Closing the unsaved sheet left no detached windows, uploads, saved changes or page errors. The Windows clipboard returned to its initial empty state.

The first key counter stopped at the Control key. A desktop shortcut attempt also failed to reach the field. The final run counted all keydowns and used Playwright for the shortcuts. Keyboard and menu input were automated. Physical keystrokes remain unverified.

**Browser menu with a substituted payload.** In Windows Chrome 159.0.8154.113, choosing **Find and edit → Paste** on the focused PDF path in the main window delivered one trusted paste event with no Ctrl+V keydown. The probe substituted a local `text/plain` PDF URL during capture to leave the system clipboard private. One request and one input/change pair staged that URL. There were no uploads, document count changes or page errors. The detached Edge window offered no context menu. This earlier check covered only the main window with substituted data.

**Region shapes · CA02 · [#21](https://github.com/sayhiben/foundry-paste-eater/issues/21).** Nine live checks passed as GM on Foundry 14.371 with Universal Tabletop 1.2.1, User Data and Windows headless Chrome 159. Playwright sent keyboard events using `5db0840` (bundle SHA-256 prefix `6f5144271a85`). The browser's isolated clipboard held an unrelated PNG throughout. Foundry handled the shortcuts before any DOM paste event.

On both gridless and square-grid scenes, Ctrl+C followed by Ctrl+V, Ctrl+Shift+V or Ctrl+Alt+V added one shape. Ctrl+X followed by Ctrl+V moved one shape. Ctrl+Z restored the original geometry in all eight sequences. Plain and Alt paste snapped on the square grid, while Shift bypassed snapping. With no controlled Region, nothing changed. No extra Regions, non-Region count changes, uploads or page errors were observed. This checks Foundry's native operations with automated input. Physical shortcuts remain unverified.

## 1.4.2 release verification

On 28 December 2026 (UTC), the full Playwright suite ran on Windows Chrome 159.0.8154.113 with Foundry 14.371 and Universal Tabletop 1.2.1. **104 passed, four macOS Finder cases skipped, zero failures.** The 11 Chrome cases below overlap this run. Paste events used programmatic inputs. Native keyboard, menu and touch verification remains pending.

- **CH02–CH04, URL11 and FILE10.** A GM confirmed a separate PDF whisper. The intended player could read the card and Journal. A second player could see neither. Cancellation preserved the draft without an upload. A self-only audio card kept its audience across a mode change.
- **WI09.** Shift and Alt each left the canvas event untouched when configured. With the shortcut disabled, the same Shift test created a note.
- **Storage.** The S3 check verified the upload, PNG metadata and rendered Tile. The test prefix was empty after cleanup.

## Client matrix

| Platform and client | Live Foundry with programmatic inputs | Isolated browser probe | Actual OS clipboard |
| --- | --- | --- | --- |
| Windows Chrome 159.0.8154.113 | 11/11 | Completed | Pending |
| Windows Edge 159.0.4402.78 | 11/11 | Completed | Pending |
| Windows Firefox, Playwright 146.0.1 | 11/11 | Completed with constructor workaround | Pending in regular Firefox |
| Windows Safari | No current release | Inapplicable | Inapplicable |
| macOS Chrome | Pending | Pending | Pending |
| macOS Firefox | Pending | Pending | Pending |
| macOS Safari | Pending | Pending | Pending |
| macOS Edge | Pending | Pending | Pending |
| Android Chrome | Pending | Windows simulation below | Pending |
| Android Firefox, Edge, Samsung Internet | Pending per client | Pending | Pending per client |
| iPhone Safari | Pending | Windows simulation below | Pending |
| iPad Safari | Pending | Windows simulation below | Pending for touch and keyboard |
| iOS Chrome, Edge, Firefox | Pending per client | Pending | Pending per client |
| Linux Chrome and Firefox | Pending | Pending | Pending per client on X11 and Wayland |
| Foundry desktop app | Pending | Inapplicable | Pending per OS and app build |

[Foundry's requirements](https://foundryvtt.com/article/requirements/) set the host baseline. Treat mobile and Safari as exploratory and document any blocker before the paste step. [Apple no longer supplies current Safari for Windows](https://support.apple.com/en-us/102665). A [Playwright browser build](https://playwright.dev/docs/browsers) or [device descriptor](https://playwright.dev/docs/emulation) on Windows cannot establish Safari, Android, iOS, OS permission or native clipboard behavior.

## What ran

The same 11 targeted cases ran on each of three desktop clients. **33 passed** in the live test world. The tests supplied programmatic paste events, drag data or file selections. None read personal clipboard contents. This is a focused sample of existing behavior.

- Chat image, PDF, audio and video cards, file drop and upload button.
- Ordinary URL as editable text, animated direct URL alongside a rasterized clipboard copy, and a blocked media URL left editable.
- Direct URL in an unfinished draft and canceling a private PDF without a write.

A separate Pixel 7 profile on **Windows Chrome 159** reached the live world at 412 × 839 after dismissing Foundry's size warning. A synthetic article link backed by intercepted HTML stayed in the composer and produced no new message. An unhandled synthetic sentence did not cause browser text insertion. Native insertion requires a real gesture. The bundled Chromium 145 profile had version and size warnings covering Join. **Windows WebKit 26.0** stopped at Join with a missing `BiquadFilterNode` on desktop, iPhone 15 and iPad (7th generation) profiles. These runs give no evidence for touch Paste or for actual Safari.

### Reproduce the live sample

Use a disposable world with the [project test configuration](../test/README.md#configuration). Set `PW_BROWSER=chromium` with `PW_CHROMIUM_CHANNEL=chrome` or `msedge`, then `PW_BROWSER=firefox` for the third pass. Use the normal test login and run one client at a time.

```sh
node node_modules/@playwright/test/cli.js test smoke.chat.spec.js smoke.direct-urls.spec.js chat-drafts.spec.js --workers=1 --grep "posts chat media on image|posts chat PDFs|posts chat audio cards|posts chat media on video|leaves a non-media URL|accepts dropped chat media|uses the chat upload button|prefers an animated media url over a rasterized pasted blob in chat|leaves the original url text in chat|a direct media URL in an unfinished draft|canceling a private PDF"
```

### Isolated recognition and size experiments

Run any available subset of these profiles with the checkout dependencies and matching browser binaries. The [probe](../scripts/probe-attachments.js) bundles the clipboard and URL helpers into an isolated page with stubbed Foundry imports. HTTP responses are local fixtures. It makes no provider requests or uploads. Output is one JSON object per profile.

```sh
node scripts/probe-attachments.js chrome msedge firefox webkit android-emulated iphone-emulated ipad-emulated
```

- **FILE02–FILE09, FILE14.** Dummy files tested recognition only. HEIC and KTX2 were visual candidates even without proof of decoding. A WebM named `voice.webm` with type `audio/webm` matched both visual and audio extractors. With an empty type, WebM matched visual only. An M3U8 manifest labeled `audio/x-mpegurl` matched audio. This demonstrates ambiguous classification, without establishing two posts or playable content. PDF matched its own extractor. CSV and generic binary matched none of these three. See [#6](https://github.com/sayhiben/foundry-paste-eater/issues/6), [#38](https://github.com/sayhiben/foundry-paste-eater/issues/38) and [#59](https://github.com/sayhiben/foundry-paste-eater/issues/59).
- **FILE18.** The Firefox synthetic ClipboardEvent constructor retained 0 of 10 supplied files. The harness supplied the same DataTransfer as a property before inspecting the extractors. The other profiles retained all 10. No conclusion about real Firefox paste follows from the constructor.
- **URL02, URL10.** An extensionless PNG decoded. An article with no file suffix and a 404 were rejected by the image helper. HTML served at `misleading.png` was returned as `image/png` and failed decoding. Validate the bytes before any upload or document mutation. See [#3](https://github.com/sayhiben/foundry-paste-eater/issues/3).
- **ADM03.** A generated noisy 1,800 × 1,620 PNG with a transparent corner was resized once to 512 × 461 using high-quality canvas smoothing and [WebP encoding](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) at 0.86. Each output decoded as WebP and stayed below the proposed 256 KiB file budget. A sample of the corner remained transparent. This isolated experiment does not measure portrait detail, camera orientation, peak memory, animated frames, or storage enforcement. Automatic resizing is proposed in [#45](https://github.com/sayhiben/foundry-paste-eater/issues/45).

| Windows browser or profile | PNG bytes | WebP bytes |
| --- | ---: | ---: |
| Chrome 159 | 10,004,954 | 102,152 |
| Edge 159 | 10,004,954 | 102,152 |
| Playwright Firefox 146 | 10,096,127 | 154,838 |
| WebKit 26.0 | 10,069,889 | 168,120 |
| Pixel 7 emulation, Chromium 145 | 10,004,954 | 103,362 |
| iPhone 15 emulation, WebKit 26.0 | 10,069,889 | 168,120 |
| iPad emulation, WebKit 26.0 | 10,069,889 | 168,120 |

## How to add real evidence

Use harmless fixtures with no credentials or private URLs. Start with one source and one destination. A result for one row can stand on its own. Complete a client's checklist after covering the applicable gesture, source, target and permission paths below. Mark unavailable paths with a reason.

1. **Delivery.** Compare Ctrl+V or Cmd+V, browser Edit or context menu, touch long-press Paste, paste box and explicit picker. Include the native bypass modifier, denied or unavailable [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API), delayed permission, focus change and canceled upload. Compare paste with drop on desktop. Check for a single action without repeated prompts.
2. **Producer.** Try a screenshot, browser Copy Image, Copy Link, rich selection with Unicode, right-to-left text and emoji, Finder or Explorer files, a phone photo, a PDF, MP3 and WebM. Include multiple files, duplicate HTML and text representations, an empty MIME, filename-only data and an unsupported binary. Record which formats were actually delivered.
3. **Destination.** Try empty chat, a draft, a whisper, a Journal editor, art field, map, file picker and an incompatible neighbor. Check native handling with the module disabled where practical. Repeat as a permitted player and a denied player. Confirm focus, audience, undo, fallback, duplicate count and that declined input never lands on the canvas.
4. **Limits.** Use the [policy scenarios](attachment-policy.md) for raw, decoded and stored sizes. For transformations verify the actual stored bytes, decoded dimensions, orientation, readability, alpha and metadata. Compare a large portrait with a detailed map and an impossible budget. Check both client behavior and the host's independent response.
5. **Report.** Add a dated result here or on [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20) and link the affected issue. Use `pass`, `fail`, `blocked` or `pending`. Exclude clipboard contents, names, cookies, storage keys, private URLs and raw logs.

```text
Date / OS and build / browser and version / physical, emulated or synthetic
Foundry / system / module or commit / role / other relevant modules
Source ID / producer / gesture / permission state / MIME and sizes
Target ID / focused control / audience / expected result
Observed result / uploads / messages / document changes / fallback
Status / reason or gap / related issue
```
