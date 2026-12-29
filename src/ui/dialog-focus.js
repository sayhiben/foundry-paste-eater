// DialogV2 resolves a button before the modal releases focus. Wait for the
// actual close, and never take focus back from a different control.
async function withDialogFocus(open, element = document.activeElement) {
  let closed;
  const render = (_event, dialog) => {
    closed = new Promise(resolve => dialog.addEventListener("close", resolve, {once: true}));
  };
  try {
    const result = await open(render);
    await closed;
    return result;
  } finally {
    const doc = element?.ownerDocument;
    if (element?.isConnected && doc.activeElement === doc.body && "focus" in element && typeof element.focus === "function") {
      element.focus({preventScroll: true});
    }
  }
}

module.exports = {withDialogFocus};
