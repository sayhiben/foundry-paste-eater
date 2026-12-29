# Phone photos and layered artwork

Focus the Actor portrait field or another supported image field, then paste the file. In chat, finish the draft first. On the canvas, check the selection and active layer before pasting. Your normal [target and permission checks](paste-targets.md) still apply.

When **Review still image** appears, check the orientation, transparency and color. **Use still** continues with a locally generated PNG. **Cancel** leaves the target unchanged. If a framing prompt follows, it works on the still. Upload rules can further resize, convert or reject the image before storage.

| Input | What to expect |
| --- | --- |
| A photo with a matching video or camera original | When the files share a basename, Paste Eater prefers the supplied JPEG, PNG, WebP or AVIF still. Review the still before using it. The paired movie stays out of the upload. For unrelated assets, paste separately. |
| JPEG with EXIF or a motion payload | The browser decodes the display orientation once. The new PNG leaves out the original metadata, including location, and appended video. Check the preview for changes to HDR highlights. |
| PNG or WebP with recognized metadata | The preview uses a single frame. Accept only if a still is what you wanted. |
| HEIC or HEIF | A bounded still image needs a compatible decoder in your browser. If the browser cannot read it safely, export a still locally. |
| Photoshop PSD | The local reader accepts a saved 8-bit RGB composite, uncompressed or PackBits, with optional merged transparency. It leaves out layers and masks. Check the preview against the visible artwork in your editor. |
| RAW, JPEG XL or an unsupported file | Export a PNG or SDR JPEG locally. Renaming the original does not convert it. |

## If a photo cannot be used

Open the original in Photos or your art editor. Choose a single still, flatten visible layers, remove location information and check the orientation. For transparent artwork, export a PNG. For an HDR photo, check the SDR appearance before exporting. Reduce the dimensions or file size if you reach a world limit. Paste the exported file into the same field.

Conversion happens on your device. Paste Eater never sends the source to a conversion service. A device or browser can supply a converted image before Paste Eater receives it. Check [client verification](attachment-verification.md) for the tested inputs and remaining device checks for [#57](https://github.com/sayhiben/foundry-paste-eater/issues/57).
