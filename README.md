# Foundry Paste Eater

Copy a portrait, select a Token, and paste to change its art. Paste a sentence on the same Token to start a Journal. Paste the portrait into chat to show it to the party.

**Foundry VTT 14** · Verified on **14.371** · [User manual](https://github.com/sayhiben/foundry-paste-eater/wiki) · [What's new in 1.6.1](CHANGELOG.md) · [Releases](https://github.com/sayhiben/foundry-paste-eater/releases) · [Report an issue](https://github.com/sayhiben/foundry-paste-eater/issues)

**Returning from chat?** Click the map or select a Token before pasting. Version 1.6.1 fixes a Firefox issue that kept sending paste to chat after that click. Your unsent draft stays intact.

Explore integrations for [nine game systems](#system-imports) and [eleven optional modules](#optional-modules). You can also [frame a portrait](#place-and-replace-artwork) before uploading or [turn a list into RollTable results](#cards-rolltables-and-settings).

![Foundry scene with the Paste Media tool highlighted, Ember Warden and Ashwing on the map, and a Cinder Pass PDF and compass image in chat](docs/screenshots/cinder-pass.png)

[Install](#install) · [Choose a target](#choose-a-target) · [Artwork](#place-and-replace-artwork) · [Notes and PDFs](#build-a-journal-as-you-play) · [Chat](#share-a-handout-in-chat) · [Sound](#add-sound) · [Fields](#fill-a-document-field) · [GM setup](#gm-setup)

## Install

1. In Foundry Setup, open **Add-on Modules → Install Module**.
2. Paste the following address into **Manifest URL** and select **Install**.

   ```text
   https://github.com/sayhiben/foundry-paste-eater/releases/latest/download/module.json
   ```

3. Launch the world. Under **Game Settings → Manage Modules**, enable **Foundry Paste Eater** and save.

**Still using 1.5.0-rc.1?** That build checks its own manifest. Uninstall it in Setup and reinstall from the stable manifest above to receive updates.

**Still on Foundry 13?** Use the [1.4.2 manifest](https://github.com/sayhiben/foundry-paste-eater/releases/download/1.4.2/module.json) and [1.4.2 guide](https://github.com/sayhiben/foundry-paste-eater/blob/1.4.2/README.md).

> [!IMPORTANT]
> **Upgrading from 1.4.1?** Update to **1.4.2 or later** before sharing files in a whisper. In 1.4.1, a file could post in the current chat mode and a new PDF Journal could be readable by all players. Review the permissions on any earlier handouts. Updating leaves existing Journals and file storage permissions unchanged.

## Choose a target

Use **Ctrl+V** on Windows or Linux and **Cmd+V** on macOS. Click the field or chat editor you want, or return focus to the canvas and point at the destination. These are the defaults.

| Where you paste | What to try | What happens |
| --- | --- | --- |
| Empty canvas, Tokens active | A portrait | Create a Token and choose whether to create a linked Actor. |
| Empty canvas, Tiles or Notes active | A map or video | Place a Tile at the pointer. |
| Selected Token or Tile | New art | Replace the texture in place. |
| Selected Note | An image | Change its map icon. |
| Canvas or selected object | A sentence or ordinary web link | Create a Journal-backed Note or append to an existing one. |
| Canvas, Token, Tile or Note | A PDF | Pin a handout or add a page to the linked Journal. |
| Canvas or Playlists | An audio clip | Place an Ambient Sound, replace its recording or add music to a Playlist. |
| Empty chat editor | An image, video, PDF or sound | Post a preview, a Journal link or an audio card. |
| Supported file field | A compatible file | Fill the field for review before saving. |

**Copied a Foundry object?** Normal canvas paste gives the active layer's copied objects priority. Use the [scene tools](#when-the-browser-cannot-read-the-clipboard) to paste a file anyway. Ordinary chat text and other editable fields keep their usual paste behavior.

**Prefer native paste?** Hold **Shift** while pasting to let Foundry or your browser handle the event. Change **Native paste modifier** to **Alt / Option** or **Disabled** on this client. The modifier applies to ordinary paste. Buttons and drops still work.

## Place and replace artwork

Still images for Tokens, Actor portraits, avatars and Combatant portraits open a framing preview. Drag or use the arrow keys to move the frame. Adjust **Zoom** or choose **Free** to change its proportions. The circle is a guide. **Apply crop** uploads just the framed pixels as a transparent-capable PNG before any configured image optimization. **Use full image** keeps the entire picture. **Cancel** stops before upload.

For a batch, check **Use full image … until reload** and finish the current paste. Select **Resume framing** to bring the preview back sooner. GMs can filter **Paste defaults** for `framing` and choose **Ask** (the default) or **Use full image** for each destination. Skipping framing preserves Token scope choices and immediate-save confirmations. Item icons, Tiles, chat, videos, animations and vector art keep their usual workflows.

To start a new document, choose the **Paste to create** clipboard icon next to the creation button in the Scene, Actor or Item directory, a folder or a writable matching pack. Paste a local image and review the name, destination and document type. A Scene also accepts video and shows its proposed dimensions. **Create Scene** keeps it inactive and out of navigation. To edit an existing document, open its row and use the sheet. Cancel the draft to skip the upload.

Use Tokens, Tiles or Notes for ordinary canvas paste. Foundry keeps control of copied objects, Region shapes and specialized tools. The explicit paste and upload buttons remain available. If a control clears your selection, a pending Tile replacement keeps its original target. Selecting a different object stops the replacement.

To put the Ember Warden on the map, switch to **Tokens**, clear the selection and paste an image. Choose **Scene token only** for a one-off encounter, or pick **System default** or a system Actor type to create a linked world Actor. New Tokens start with rotation locked.

Select the Warden and paste another portrait. If every selected Token is linked to an Actor you can update, the default **Ask each time** mode shows how many Actors and selected Tokens would change, plus additional linked Tokens here and on other scenes. If access or scope changes, start again.

![The selected Ember Warden beside the Replace Selected Token Art dialog offering Scene token only or Actor portrait plus linked token art](docs/screenshots/token-art.png)

- **Scene token only** changes the selected scene art. Token and Tile replacements preserve position and dimensions.
- **Actor portrait + linked token art** changes the Actor portrait, prototype texture and linked Tokens across scenes. Each scene checks the approved Tokens again before writing. If a Token was relinked or access changed, the paste stops and reports how many Actors and Tokens already changed. Newly linked Tokens stay untouched. If the GM requires this mode, an ineligible selection stops the image change. Video stays scene-only.

For scenery, switch to **Tiles** and paste with nothing selected. New Tiles stay inside the playable scene even near padded edges. Artwork that fits keeps its original size. Larger images and videos scale proportionally to fit within one third of the scene on each axis. Video Tiles autoplay muted and loop. Use **Caps Lock** with Ctrl+V or Cmd+V to create a hidden Token or Tile. Replacements retain their visibility.

When several layers have selections, artwork favors the active type, then the remaining types in Token, Tile, Note order. A blocked replacement does not create a new object. Note icons accept images only. A locked, inaccessible or incompatible selection stops the paste before upload. If the selection changes during a prompt, check it and paste again. For an animated GIF on a video-capable Token or Tile, choose a looping WebM, a still PNG or Cancel. If the browser cannot produce video safely, the dialog explains why and offers the still. A video replacement always stays on the scene. Chat and portraits can keep the original GIF.

### Target one Placeables row

In Foundry 14, Tab to the **Paste** button on a visible, unlocked Placeables row, press Enter and paste one local file or plain text in the box. Check the action and choose **Apply**. Token and Tile art changes stay in this Scene. A Note takes an image icon. Text and PDFs use the row’s linked Journal, creating a link if needed. New PDF Journals grant all Players Observer access. An Ambient Sound accepts a replacement recording. The selection stays unchanged.

A Drawing or animated door opens its own sheet at the fill or animation texture for a separate paste and save. Lights and Regions retain their native controls. The GM’s Scene paste tool setting, replacement permissions and native paste rules apply.

## Build a Journal as you play

Use **Add from clipboard** beside **Add Page** or a Journal category for a new page. The same clipboard icon beside a Journal directory or folder creation button starts a new entry there. Review the destination, page name and readers before creating it. Existing pages and permissions stay as they are. File access still depends on storage permissions.

If **SVG upload format** is **Ask each time**, a creation draft keeps Cancel available and asks for a PNG. To retry with the SVG, have the GM select **Keep SVG** or **Transparent PNG**, then paste again.

Paste text, a link, or one local file in the review window. Rich text becomes plain paragraphs. A web address stays a link. Images, videos and PDFs get their own page types. Audio gets a text page with an **Open audio** link. Cancel before creation to skip uploads.

**Captions** · Paste one local WebVTT, SRT or TXT file into an editable Journal video source to review and copy its transcript. This leaves the video alone. A [registered track control](docs/file-attachments.md#caption-controls) can stage timed captions for a specific clip and language. Use an actual recording for audio. Playlist files and feeds stay separate.

**Inside a text page**, paste one local PDF, audio recording or video in a paragraph to add a labeled link at the caret. The link replaces a text selection within that paragraph. Use Undo to remove it. The stored file remains. Foundry still handles images, URLs and formatted text. The same action works in standard editable ProseMirror descriptions on recognized sheets. If the editor changes during upload, check the file browser before retrying.

The GM can enable text notes independently of Token and Tile art settings. You need permission to edit the selected documents and their linked Journal pages, or to create any new Journal and Note. A locked selection or associated Note stops the entire paste before any changes.

1. Select a Token or Tile and paste a line of text, such as *Ashwing guards the forge.*
2. Keep it selected and paste another clue. Open the Note on the map to see both entries on one page.
3. Select the Note itself to append more text. Clear the selection to start a standalone Note at the pointer.

**Typing a Drawing label?** Paste plain text while editing one unlocked Drawing with scene notes enabled. Review the combined label in the text box. **Cancel** leaves your typing alone. Choose **Use label** to continue editing, then finish in Foundry to save. If the canvas editor isn't recognized, paste into the Drawing sheet's **Text** tab. Selecting or hovering over a Drawing alone won't change it.

![A Note on Ashwing opens the Ashwing Notes Journal with three separate pasted clues on one page](docs/screenshots/linked-notes.png)

**For a PDF handout**, paste the file on the canvas. On an empty map, Paste Eater creates a Journal and pins a Note. With Tokens or Tiles selected, **Attach** adds one PDF page per linked Journal and preserves the existing text page and pin. An unlinked object gets its own Journal and pin. Later text stays in that Journal. **Create separately** places one independent handout at the pointer. Cancel before upload to leave everything alone.

A selected **Note** takes priority. Each selected pin opens the new page and the Journal keeps its existing permissions. Pins sharing one Journal add a single PDF page per paste. Text appends once per distinct destination page. A read-only target blocks the group.

Appending to an existing text page leaves its pin alone. If another user relinks a pin while a new page is being created, Paste Eater keeps that change and reports how many pages it wrote. Check the Journal before retrying.

New canvas and public chat PDF Journals give players **Observer** access. Standalone handouts and ordinary public PDF cards can show a first-page thumbnail. Private cards, linked handouts and oversized previews use an icon. The PDF keeps its original bytes. Canvas text and canvas PDFs require **Canvas text paste mode → Scene notes** and the corresponding role.

Set `{"previewPages":0}` in **Attachment limits** to skip thumbnails. The [preview limits](docs/attachment-policy.md#adm06--documents-and-derivatives) include the total stored bytes for the PDF and its thumbnail. If you see **Upload incomplete**, check the destination and Journal before trying again. A file may already be there.

**Editing an existing PDF page?** Paste into its source field even when scene notes are off. You still need the minimum canvas text role, page editing rights, file browsing and upload permission. Paste Eater uploads the original PDF without a preview and stages the path. Save the page to keep it or close it to discard the field edit. Foundry can also save the form when you change another field.

## Share a handout in chat

Click the empty chat editor and paste a screenshot. You can also drop a file into chat or choose **Upload Chat Media, PDF, or Audio**. Images and videos use **Thumbnail** by default. The GM can choose **Full preview** or **Link only**. A PDF card opens its Journal page, as shown in the Cinder Pass example above.

A caption, list or paragraph with embedded file links stays editable. On the canvas the same selection follows the text note setting. A single linked image or bare asset URL still uses the media workflow.

### Drafts and whispers

With an empty editor, the chat visibility setting at the start of the action determines the audience, even if it changes during upload. With a draft, pasted URLs stay editable. Ordinary paste, drop and upload still block file posts to unfinished messages.

To share the caption and file in **one message**, type a plain caption or whisper and click the paperclip **Attach to draft**. Paste one local image, video, sound or PDF in the dialog or choose a file. Check the caption, file and audience, then choose **Send together**. Audio stays quiet. PDF cards use a Journal link and icon. Other slash commands stay in the editor. Remove or cancel to keep editing without uploading.

For a contact, calendar event, email or route, **Attach to draft** offers a **text excerpt**. The original stays on your device. Choose a field or type your own text, review it with the caption and recipients, then select **Send excerpt**. No fields are selected initially. Check names and free text yourself for personal details.

Local suggestions are limited to simple entries up to 64 KiB. Larger files within the world limits, Outlook MSG, compressed routes and unsupported encodings may require a manual excerpt. A plain text paste stays editable. A standalone QR image follows the usual image rules without scanning.

If the audience, permissions or editor changes, close the dialog and review again. A failed send leaves the draft intact. An upload or Journal can already exist if posting fails later. Check chat before resending if delivery is uncertain.

For a whisper, type `/w [Ada, Ben]` or `/whisper Ada`, then paste or drop a file or click **Upload Chat Media, PDF, or Audio**. Check the names before selecting **Send privately**. If you used the upload button, choose the file after confirming. The file goes in a separate whisper and your draft stays in the editor. This also works with `/gm`, `/players` and a resolvable `/reply`. Missing recipients, insufficient permission or closing the confirmation stop the upload.

![Send private media confirmation naming Clipboard QA 2 and offering Send privately or Cancel while preserving the draft](docs/screenshots/private-media.png)

**Chat visibility and file access are separate.** For private PDF posts, the sender owns the Journal and recipients get Observer access. GM privileges still apply. Anyone who can access the stored file or external URL may still be able to open it.

## Add sound

A WebM file’s media type takes priority over the canvas layer and competing audio links on the clipboard. Untyped WebM defaults to video outside audio targets. Paste, drop and upload correct misleading extensions for recognized image and video formats without converting the file. Unnamed recordings retain their audio format. Export unsupported recordings to WAV or MP3 first.

Paste Eater checks local file signatures and browser decoding, audio or video tracks, or PDF and MIDI structure before upload. A blank or generic file type can work with a recognized extension and matching bytes. Empty files, archives, scripts, shortcuts, templates and unsupported packages stay out of these workflows. Export the content as a supported image, video, PDF or recording and choose that file. Renaming an archive will not convert it.

Paste a clip on the canvas to place a new sound at the pointer. Choose **Ambient sound** for a non-repeating clip or **Ambient loop** for continuous ambience. Foundry's current sound palette supplies defaults when available.

**Changing a sound zone?** On the Sounds layer, select one editable Ambient Sound, paste a recording and check the name and coordinates. **Replace recording** changes only its audio path. **New sound** and **New loop** create a separate zone. With several sounds selected, only separate creation is offered. On clients without sound selection, paste into the sound sheet's **Path** field and save the form.

![Create Ambient Sound dialog with Ambient sound and Ambient loop choices](docs/screenshots/ambient-sound.png)

- **Playlists** — Paste on a Playlist header to add a track. On a track, choose **Replace recording** to keep its settings or **Add track** to add to its parent Playlist. Cancel leaves both alone. Paste on the empty directory background to create or reuse **Pasted Audio**.
- **Chat** — Choose **Audio card only** for listeners to start playback themselves or **Audio card + play once now** for an immediate cue.

> [!TIP]
> To stop a Token or audio paste, choose **Cancel**, press Escape or close the prompt. Nothing uploads or changes until you confirm.

## Fill a document field

Click inside a supported file path and paste a compatible file or direct link. The focused field takes priority over the scene selection, including in detached Foundry windows. Search boxes, inactive fields and unrelated controls keep native paste. A remembered pointer does not select a Playlist track. Check the value, then save the form. A file may already have uploaded even if you close the form without saving.

| Document | Focused field | Accepts |
| --- | --- | --- |
| Actor, Item, Active Effect or Macro | Editable portrait or icon (`img`) | Image |
| User, Combatant, Combatant Group or Adventure exporter | Avatar, portrait or cover in an editable image picker | Image |
| Placed Token or standalone prototype Token configuration | `texture.src` | Image or video |
| Token or prototype **Resources**, or the active Actor type in prototype overrides | Custom turn marker (`turnMarker.src`) | Image or video |
| Combat Tracker configuration | Enabled world turn marker | Image or video |
| Note, Drawing or animated door sheet or palette | Custom icon, fill texture or door animation texture | Image |
| Placed or prototype Token with its ring enabled | `ring.subject.texture` or `prototypeToken.ring.subject.texture` | Image |
| Compatible Actor or Token sheet | `prototypeToken.texture.src` | Image or video |
| Scene configuration | Background (`background.src`) or fog overlay (`fog.overlay`) | Image or video |
| Level configuration | `background.src`, `foreground.src` or `fog.src` | Image or video |
| Existing Tile configuration | `texture.src` on the Appearance tab | Image or video |
| Journal image page or a document-bound ProseMirror Insert Image dialog | Image source (`src`) | Image, including the original GIF |
| Journal video page | Video source (`src`) | Playable video |
| Journal PDF page | `src` | PDF |
| Ambient Sound or Playlist Sound | `path` | Audio |
| Chat Message, if a sheet exposes it | `sound` | Audio |

**The sheet matters.** In Token configuration, open **Appearance** and paste into the texture or enabled ring subject. Turn off wildcard images first if you want a single prototype texture. Saving a prototype edit leaves the Actor portrait and placed Tokens alone. On a compatible Foundry V2 sheet such as Universal Tabletop System 1.2.1, Tab to the portrait and paste. Clicking still opens the file chooser. On a sheet that saves immediately, confirm **Replace image** before upload. A synthetic Actor keeps the change local. On other sheets, save the form to keep the new artwork. In a Journal text editor, Foundry handles inline image paste. To set the alt text and size first, choose **Insert Image**, paste into its source field and click **Insert** when ready.

Journal image and video sources require a compatible file or downloadable direct link. Save the page to apply the staged path. A YouTube link with its start time stays editable in the video field for Foundry to handle.

Choose **Custom** for a Note icon or enable a door animation before pasting. Save the sheet to keep the change. For selected Drawings, use **Focus fill for paste** on the palette and paste an image. In selection mode, review the count before staging, then use **Apply** when ready. In creation mode, **Save default** changes the palette immediately for future objects.

For a turn marker, choose **Custom** and paste into the marker source. Save the sheet to keep it. The GM can edit the enabled Combat Tracker marker or set a different custom source on each Actor type tab. Inherited markers, ordinary Token artwork and combat controls stay separate.

In Foundry 14, Scene configuration shows the viewed Level for the open Scene and the initial Level otherwise. Open a specific Level to edit its own artwork. Use the texture picker in the configuration sheet, even if a different Tile is selected. For Scene or Level imagery, use an exported still when you need a static background. Paste a self-contained 2D BASIS or KTX2 file into a Scene, Level or Tile texture picker only when Foundry offers the format and the client can decode it. Use PNG for a Token, portrait or unsupported client.

### Cards, RollTables and settings

Stock Card faces, backs and covers display images only. In a Card configuration, focus the **Back** source or the exact numbered face source. Save the Card to keep the change. Focus a deck cover or an editable RollTable image to stage a cover. A result row targets only that result. Its description and document reference remain separate.

On a RollTable in edit mode, save other changes first. Choose **Paste new text results**, paste lines or one CSV or TSV column, check the skipped blanks and ranges, then choose **Append results**. This adds up to 200 plain results after the highest existing range. The formula stays unchanged. Increase its range yourself if the new results should be reachable.

A GM with configuration permission can paste an image into the in-world World background or a verified OTF, TTF, WOFF or WOFF2 into the file source in Fonts. A settings picker must declare a matching file category and be writable in its own scope. Save with Foundry’s normal controls. Pasting never applies a font or reloads the world.

## Paste a document reference

Use the clipboard button beside a Scene's Journal or Playlist selector, a Note's Journal selector, or a User's character selector. Paste one UUID or Foundry document link into the box. For pages and tracks, select the parent first. A relative page link such as `.JournalEntryPage.<id>` uses the selected Journal. Check the selection, then save the form. Escape dismisses the box.

For a document-type RollTable result, or a Region behavior that takes a destination, Active Effect or Macro, paste into the empty document tag input. The referenced document must be readable. Paste Eater stages the reference without running a Macro, importing a pack entry, playing audio or triggering a behavior. Chat, rich text, code, formulas and the hotbar keep native paste.

For new material, a GM can use the paperclip beside the Scene page or sound selector. Choose **Attach handout** for text or a PDF, or **Attach recording** for a local audio file on an inactive Scene. Select a parent first to use its existing permissions. An empty pair creates a new Journal or Playlist with the same name as the page or track and no default access. Creating the named page or stopped track is immediate. Saving the Scene keeps the link. Closing the sheet leaves the created document available for reuse.

## Review a document export

From an editable world Item, Actor, Journal, Macro, RollTable, Playlist or Cards directory entry, choose **Import Data** in Foundry 14. In the extra box, paste JSON or one UTF-8 JSON file up to 2 MiB. Use a world export of the same type and subtype from the current Foundry build and system version. Other exports still have Foundry’s native chooser.

Review the replacement name, JSON and any scripts. Check **Use this file** to stage it, then use Foundry’s **Import** to replace the existing document. Cancel leaves the document unchanged. Pasting never runs a Macro, installs a package or opens a compendium.

## Paste into the File Picker

In a writable Foundry 14 File Picker, open the destination folder. Click inside the file list or tab to it, then paste a file. Choose one if several fit. Paste Eater uploads to that folder and selects the result. **Select File** and your form's **Save** stay separate. Search, path text, folder choosers and read-only sources keep their usual behavior.

Use a matching picker for images, video, recordings or PDFs. Typed pickers also support UTF-8 TXT, Markdown, CSV, TSV, JSON and simple XML, browser-decodable fonts, standalone GLB or OBJ, and supported 2D compressed textures. Models with sidecars need a different workflow. Paste Eater never imports a document from these files or follows a local path copied as text.

## When the browser cannot read the clipboard

Look for two buttons on the **Tokens**, **Tiles** and **Sounds** toolbars. They accept images, video, PDFs and audio, skip plain text and bypass Foundry's copied-object buffer.

- **Paste Media, PDF, or Audio** opens this prompt in **Auto** mode and tries one direct read. If access fails, use the Paste menu, long-press Paste where available, or press Ctrl+V / Cmd+V in the box. A manual paste supersedes the pending read.
- **Upload Media, PDF, or Audio** opens a file picker. Use it when a browser or desktop file manager only copies a filename. Paste Eater never opens a local path or file-manager shortcut from text.

![Manual paste box with keyboard instructions, an upload fallback and a Cancel button](docs/screenshots/paste-prompt.png)

Direct clipboard access can require HTTPS or localhost and browser permission. The GM can set **Scene Paste Media prompt mode** to **Always show prompt** for manual paste or **Never show prompt** for direct reads only. In **Auto** and **Never show prompt**, leaving the window or waiting ten seconds stops the read. The paste box hides while Foundry asks how to use a file. Canceling the choice brings the box back for another paste. If the pointer is unavailable, scene tools can use the center of the canvas.

<details>
<summary>File formats, direct links and clipboard limits</summary>

- **Images** include PNG, JPEG, WebP, GIF, SVG, APNG, AVIF, BMP and TIFF where the browser and picker support them. TIF uses the TIFF extension. Export ICO as PNG first.
- **SVG** works for self-contained paths, shapes and gradients up to 2 MiB, 8,192 pixels on either side and 24 million pixels total. Include a valid viewBox or explicit dimensions. For text, filters, external images, scripts, compressed SVGZ or EPS, export a PNG first. A remote SVG must be downloadable for inspection.
- **Video** includes WebM, MP4, M4V and OGV with decodable tracks. Convert MPEG/MPG and unsupported codecs before importing.
- **Audio** includes MP3, OGG, WAV, AAC, FLAC, M4A, MIDI, Opus and audio WebM.
- **Documents** include PDF files, direct PDF links and plain text for canvas notes.

Foundry, the browser and the clipboard source determine what can actually be decoded. If several pasted files fit the target, choose one by name and type or cancel before upload. Chat drops use the same choice. One compatible file goes straight to the usual workflow. A browser image with alternate formats counts once. Some browsers expose only the first file. To pick a specific file in that case, use the upload button.

GIPHY and Tenor links stay editable, including search, sticker and CDN links copied with an image. A GIF file you supply separately still follows the normal upload rules. Only an [approved GIPHY integration](docs/link-attachments.md#reaction-previews) can offer an on-demand preview in empty public chat.

Social posts and private channels stay links, even on approved hosts. Paste Eater keeps a Reddit comment or gallery URL intact and skips companion thumbnails, embedded players and outbound stories. It recognizes common federated post paths. Use native paste for other sites when in doubt.

Hosted video, music and podcast pages stay editable, including timestamps and playlists. Paste a supported video link directly into the Journal video source for Foundry to handle. Paste Eater skips feeds, streaming manifests, known viewer pages and map templates. To import a recording, use a local file or a direct file URL you have permission to use.

For phone photos and layered artwork, see [local still previews and export choices](docs/photo-import.md).

### Attachment limits

A GM can set **Attachment limits** in Configure Settings. Enter a JSON object with the limits you want to change. For example, `{"files":4,"source":16777216,"output":262144}` accepts at most four files, allows up to 16 MiB per input and stores at most 256 KiB per output. The module checks the actual output after any supported conversion. To shrink still images before upload, review the [avatar, portrait and icon examples](docs/attachment-policy.md#adm03--automatic-avatar-and-portrait-optimization). For example, the avatar rule fits a 4,000 × 3,000 photo into 512 × 384 pixels at 256 KiB or less. Only the verified result uploads. If the image cannot fit, the existing art stays in place. Add required credit before removing original metadata.

For maps and labeled handouts, a GM can set [legibility and sprite rules](docs/attachment-policy.md#adm04--maps-and-legibility). Use a minimum number of pixels per square only for a known Scene grid. Enlargement is off by default. A pixel-art rule can permit exact 2× color blocks while preserving Tile placement.

Use `{}` for the [default limits and units](docs/attachment-policy.md#adm02--input-output-and-work-budgets). These checks apply to Paste Eater uploads on each client. They don't measure other uploads or enforce server quotas.

**Audio, video and animation limits** accepts [track limits](docs/attachment-policy.md#adm05--animation-clips-and-audio) by field and format. Review the [trusted host guide](docs/trusted-uploads.md) before enabling required storage checks, reservations or **Attach a download**. These features need a separate host installation. Standard Paste Eater settings alone cannot restrict access to a stored file.

### Public link checks

Ordinary page links follow text handling. In **Public chat web links**, GMs can opt into **Ask before checking** or **Check approved hosts** for an empty public editor. List exact HTTPS hostnames in **Approved public link hosts**. A successful check posts a compatible image or video. A page stays editable. When a permitted page provides metadata, choose **Include source card** to keep one text snapshot or remove it before sending. Only sending the unchanged public message publishes the card. Recipients do not fetch the site.

Paste Eater skips requests for private messages, drafts, recognized shares, invites, signed links and local destinations. It accepts direct public HTTPS files and same-origin Foundry static assets, rejects redirects and omits credentials and referrers. Use a local file if the address needs sign-in or redirects. Public link checks read up to 8 MiB, inline data up to 16 MiB and direct transfers up to 64 MiB, with a 30-second transfer timeout.

Direct downloads are checked before upload, including the structure of PDF and MIDI files. A login page at a file URL, partial response or failed upload stops the import without creating a text Note. An image copied from a page stays an image request even when its address has no extension.

If a chat import fails, the original link returns to the unchanged editor. If you started typing or moved focus, use **Show original URL** to recover it without replacing your draft. Upload and posting failures still show an error. If the host blocks the browser, a compatible art field, PDF page or sound may reference the remote URL directly. For reliable canvas artwork, save the file locally and upload it.

</details>

## GM setup

Open **Uploads → Review upload rules** to compare a draft with the current world policy. Use **Preview examples** for editable starting points, or **Add rule** to change one target. A Player chat exception can coexist with a broader image limit. Review the [rule fields and precedence](docs/attachment-policy.md) before saving. Existing worlds keep their upload behavior until you save. These checks cover Paste Eater uploads only.

In **Paste defaults → Review rules**, search for a target such as *Empty canvas*. Set **audio** to **Ambient loop** to skip the question for new sounds. Selected sound replacement still asks. Target defaults apply to every supported kind unless a media row overrides them. **Reset** removes the row's override. **Use native paste** leaves the gesture to Foundry or the browser. Ordinary canvas links follow the text rule. If a download turns out to be a type set to native, the module stops before uploading and keeps a chat link editable. **Standard routing** keeps the existing behavior.

**Preview recommended** shows the changes before saving. It prefers scene-only Token images, quiet chat audio cards and non-looping new sounds. Until saved, existing world choices and prompts continue to apply. Permissions, native editing, draft and recipient checks, the client bypass and explicit commands keep their own rules.

Open **Game Settings → Configure Settings → Module Settings → Foundry Paste Eater**.

| Goal | What to check |
| --- | --- |
| Let players upload | The three minimum roles for canvas media, canvas text and chat media start at **Player**. In **Configure Permissions**, review **Use File Browser** and **Upload Files** for the intended roles. Users still need the relevant document rights. |
| Control where files go | **Upload destination** defaults to `pasted_images` in User Data. You can choose The Forge or a bucket configured in Foundry's S3 settings. Check write access and create the base folder if needed. |
| Organize uploads | **Upload path organization** defaults to context, user and month, for example `pasted_images/chat/<user-id>/<YYYY-MM>/`. Other contexts include `canvas`, `document-art`, `pdf` and `audio`. Choose a flat layout to keep files together. |
| Choose how SVG artwork is stored | **SVG upload format** defaults to **Keep SVG**. Choose **Transparent PNG** for a local copy at the same size, **Ask each time** to choose or cancel, or **Disable SVG paste**. Only the chosen format is uploaded. |
| Limit scene changes | Set **Default empty-canvas paste target** to **Active layer**, **Tile** or **Token**. Control creation, replacement, backing Actors, rotation lock and non-GM access to scene tools separately. |
| Review an existing world | **Apply recommended defaults** previews changes to world behavior before confirmation. It leaves the upload destination and client preferences alone. |

### System imports

For a new Actor, use Tab to focus **Create Actor** in the directory and paste a supported statblock or export. You can also paste plain text on an empty map. Review the proposed changes before creating anything. Some systems open their own importer for the final step.

The [game system guide](docs/system-imports.md) covers D&D 5e, Pathfinder 2e, Call of Cthulhu 7e, Advanced Roleplaying System, Savage Worlds, Shadowdark, Daggerheart, Shadowrun 2e and Swords & Wizardry. Check your system’s supported formats and permissions there. For example, PF2e Rule Element JSON belongs on an editable Item’s **Rules** tab. Shadowdark 4.1.3 asks you to paste Shadowdarklings JSON text again in its character importer.

On D&D 5e and PF2e, enable **Convert pasted rules text** on your client to insert interactive English rules in a supported editor. D&D conditions and GM Journal awards have separate opt-ins. Existing markup, code and rich HTML retain their normal behavior.

### Optional modules

Enable the packages you use in **Manage Modules**. When several actions match, choose one in **Paste As…** or cancel before uploading.

- **Token Magic FX** applies a recognized JSON filter preset to editable selected objects. Code and Macro editors still own their text. Paste Eater never executes a pasted script.
- **Mass Edit** offers a counted texture batch for multiple editable Tokens and Tiles. Use **Undo batch** to restore paths that still match the batch. On an actorless Token, Foundry can display a placeholder even while the stored texture changes. The native Preset Browser owns preset exports.
- **Universal Battlemap Importer** stages DD2VTT, DF2VTT or UVTT files from canvas paste or board drop. Check every file and the Scene name, then submit in the native importer. One form can represent several levels.
- **Item Piles** requires a compatible system companion and a connected GM. Create a container at the pointer or select one to change its closed, opened or empty image.
- **Monk’s Enhanced Journal** appends ordered slideshow images, updates supported page artwork and inserts an image at the caret in a supported editable page. Confirm which page is active before pasting.
- **Sequencer** adds one-shot video effects at the pointer and one-shot sound for everyone to **Paste As…**. Select editable Tokens to attach a persistent effect to each with one upload. Use WebM or MP4 for motion. Sequencer 4.3.2 can load an animated WebP as a still, so Paste Eater checks playback before uploading. Choose the regular canvas action to create or replace a document instead.
- **Monk’s Active Tile Triggers** adds a file or a Play Sound action to one editable, configured trigger Tile. Close its sheet before changing saved actions. The sound plays when triggered, for everyone at full volume without looping. In a supported action editor, paste into its file picker to stage a path. Save the form to keep it. Closing the editor leaves the uploaded file in storage.
- **Tidy 5e Sheets** supports image paste on an editable Actor or Item sheet. Use **Paste Image from Clipboard** or focus the sheet away from text editors and press Ctrl+V or Cmd+V. Confirm the immediate change to that document. Biography and Description keep normal editing.
- **Tokenizer** offers **Open in Tokenizer** on an eligible Actor sheet or with one editable Token selected. Choose the action to upload the input and open the editor. Closing it leaves that file in storage and keeps the old art. Saving a linked Actor changes only the enabled portrait and prototype outputs. An unlinked Token uses its own synthetic Actor and placed texture. While Tokenizer is open it handles its own paste.
- **Quick Insert** keeps a paste in the search box even when a Token is selected behind it. Close search and focus the map to resume canvas paste. Quick Insert controls which new Actors and Journals appear in each user's search results.
- **Tagger** adds `paste-eater` to new Tokens, Tiles, Drawings, Ambient Sounds and Ambient Lights returned by a paste when you can edit them. Replacing existing art or audio leaves tags unchanged. A GM can edit **Auto-tag pasted placeables (Tagger)** in Paste Eater settings. For example, `prep-{type}, {date}` adds `prep-tile` and the UTC date to a new Tile. Clear the field to turn tagging off.

### Troubleshooting

- **Quick Insert fails to start on Universal Tabletop.** With Quick Insert 3.8.0 and Universal Tabletop 1.2.1, turn off **Add default filters for subtypes** in Quick Insert and reload. See the [compatibility checks](docs/attachment-verification.md#phase-2-integration-checks).
- **A player can paste text but cannot upload.** Open **Readiness & Support**. Check file permissions, the active storage destination and write access. The panel reports configuration without uploading a test file.
- **Paste changes an unexpected object.** Check the focused field, active layer, selection and copied Foundry objects. Clear the selection to place something new. To open the new PDF directly from an existing pin, select the Note before pasting.
- **You need to trace an upload.** Open **Uploaded Media Audit** as GM. Compare visible references and recent uploads on this client. Choose a root, artifact, sharing and minimum age, then click **Refresh**. Repeated file labels identify the same path within one report. Check incomplete uploads before retrying. [Host totals and retention review](docs/attachment-policy.md#adm09--reporting-and-retention) need separate evidence. The audit never deletes files.
- **You need help reproducing a problem.** Download a support bundle from **Readiness & Support**. Enable client **Verbose logging** only while troubleshooting. Review reports for world names, paths and private details before sharing them.

<details>
<summary>Read-only diagnostics for GM macros</summary>

Access `game.modules.get("foundry-paste-eater").api` and call `getReadinessReport()`, `collectSupportBundle()` or `collectMediaAuditReport()`. Each call checks GM access. Audit paths now use report-local file labels. Support log entries omit verbose details.

</details>

## Add a system or module target

After Foundry is ready, a package can [register an exact control](docs/target-api.md) on an editable sheet. Only a single local file of a declared type is eligible. Paste Eater leaves ordinary text and native editor handling alone. If multiple packages claim the same field, a GM can choose a handler for future pastes.

Active modules can also [register an integration](docs/target-api.md#register-an-integration) to yield a paste, offer a canvas or sheet action, or process newly created documents. In 1.6.0, a module can [restrict its registration](docs/target-api.md#timing-and-scope) to one or more game systems.

See the [combination checks](TESTING.md#module-and-system-combinations) and [client results](docs/attachment-verification.md) for tested versions and limitations.

## Contributing and credits

The [paste target inventory](docs/paste-targets.md) compares Foundry, current module support and proposed behavior. The [clipboard platform guide](docs/clipboard-platforms.md) covers input formats, OS differences and browser checks. Browse the [attachment index](docs/attachments.md) for proposed link previews, file handling and GM controls. The [browser checklist](https://github.com/sayhiben/foundry-paste-eater/issues/20) tracks real-device testing.

[Suggest a feature](https://github.com/sayhiben/foundry-paste-eater/issues/new?template=enhancement.md) · [Contributing](CONTRIBUTING.md) · [Choose a test depth](TESTING.md#pick-a-check) · [Browser test setup](test/README.md) · [Changelog](CHANGELOG.md)

This fork builds on JeansenVaars' [foundryvtt-clipboard-image](https://github.com/saif-ellafi/foundryvtt-clipboard-image). Thanks to @theripper93 for design guidance, @vttom for Forge support and the Foundry VTT Discord community for testing and reports. Screenshots show Foundry VTT 14.371 in a demonstration world.

[MIT License](LICENSE.md)
