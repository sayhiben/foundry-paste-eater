const {readPasteRules, explainPasteRule} = require("../settings/paste-rules");
const {_clipboardCanUseChatMedia} = require("../settings/policy");
const {_clipboardGetChatAudience, _clipboardGetChatDraft} = require("../paste/chat-audience");

// Only an approved module supplies a licensed client and official attribution.
// Neither the API key nor the returned media belongs in a world setting.
function offerReactionPreview(target, link, audience) {
  const match = /^https:\/\/(?:www\.)?giphy\.com\/(?:gifs|stickers)\/(?:[\w-]+-)?([a-zA-Z0-9]{6,64})\/?$/.exec(link);
  if (!match || audience?.whisper || !["ic", "public"].includes(audience?.options?.messageMode)) return;
  const pkg = readPasteRules().giphy;
  if (!pkg || !/^[\w-]{1,80}$/.test(pkg)) return;
  const client = game.modules.get(pkg)?.api?.giphy;
  const doc = target.ownerDocument;
  const allowed = () => {
    const mod = game.modules.get(pkg);
    return mod?.active && client && mod.api?.giphy === client && client.compliant === true &&
      typeof client.getById === "function" && readPasteRules().giphy === pkg &&
      explainPasteRule("chat", "image").action !== "native" && _clipboardCanUseChatMedia() &&
      target.isConnected && _clipboardGetChatDraft(target) === link &&
      _clipboardGetChatAudience().options?.messageMode === audience.options.messageMode &&
      !doc.defaultView.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  };
  if (!allowed() || !/^[\w-]+\.(png|webp)$/.test(client.mark)) return;
  const dialog = doc.createElement("dialog");
  dialog.className = "foundry-paste-eater-chat-link";
  dialog.setAttribute("aria-label", "GIPHY reaction");
  dialog.innerHTML = '<img alt="Powered By GIPHY"><button type="button">Preview on GIPHY</button><button type="button">Dismiss</button>';
  dialog.querySelector("img").src = "modules/" + pkg + "/" + client.mark;
  const [show, dismiss] = dialog.querySelectorAll("button");
  const controller = new AbortController();
  function close() {
    controller.abort();
    target.removeEventListener("input", close);
    dialog.replaceChildren();
    dialog.remove();
  }
  target.addEventListener("input", close);
  dismiss.onclick = close;
  show.onclick = async () => {
    show.disabled = true;
    try {
      if (!allowed()) return close();
      const result = await client.getById(match[1], {signal: controller.signal});
      const url = result?.images?.fixed_height?.url;
      if (!dialog.isConnected || !allowed() || result?.id !== match[1] ||
          !/^https:\/\/(?:[\w-]+\.)*giphy\.com\/\S+$/i.test(url)) return close();
      const image = doc.createElement("img");
      image.alt = "GIPHY reaction";
      image.referrerPolicy = "no-referrer";
      image.onerror = close;
      image.src = url;
      show.replaceWith(image);
    } catch {
      close();
    }
  };
  dialog.open = true;
  doc.body.append(dialog);
  doc.defaultView.setTimeout(close, 30000);
}

module.exports = {offerReactionPreview};
