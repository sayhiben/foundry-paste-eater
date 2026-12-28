import {onTestFinished, beforeEach, describe, expect, it, vi} from "vitest";

import {loadRuntime} from "./runtime-env.js";
import {withMockImage, withMockVideo} from "./spec-helpers.js";
import {downloadFixture} from "./download-fixtures.js";

describe("focused art field helpers", () => {
  let env;
  let api;

  beforeEach(() => {
    env = loadRuntime();
    api = env.api;
  });

  it("resolves app roots from data-appid elements", () => {
    const root = document.createElement("section");
    root.dataset.appid = "actor-app";
    root.innerHTML = '<input type="text" name="img">';
    document.body.append(root);
    globalThis.ui.windows["actor-app"] = {object: {documentName: "Actor"}};

    expect(api._clipboardGetAppFromElement(root.querySelector("input"))).toEqual({
      app: globalThis.ui.windows["actor-app"],
      appRoot: root,
    });
    expect(api._clipboardGetAppFromElement(document.createElement("div"))).toEqual({
      app: null,
      appRoot: null,
    });
  });

  it("resolves modern application roots and instances by DOM id", () => {
    const root = document.createElement("form");
    root.id = "TokenConfig-1";
    root.className = "application sheet token-config";
    root.innerHTML = '<file-picker name="texture.src"><input type="text" class="image"></file-picker>';
    document.body.append(root);

    const app = {
      id: root.id,
      object: {documentName: "Token"},
    };
    globalThis.foundry.applications.instances = new Map([[root.id, app]]);
    globalThis.ui.activeWindow = app;

    expect(api._clipboardGetAppFromElement(root.querySelector("input"))).toEqual({
      app,
      appRoot: root,
    });
  });

  it("prefers the legacy ui.windows lookup when both app registries match the same root", () => {
    const root = document.createElement("section");
    root.dataset.appid = "actor-app";
    root.innerHTML = '<input type="text" name="img">';
    document.body.append(root);

    const windowApp = {object: {documentName: "Actor"}, source: "ui.windows"};
    const instanceApp = {appId: "actor-app", object: {documentName: "Tile"}, source: "instances"};
    globalThis.ui.windows["actor-app"] = windowApp;
    globalThis.foundry.applications.instances = new Map([["other", instanceApp]]);

    expect(api._clipboardGetAppFromElement(root.querySelector("input"))).toEqual({
      app: windowApp,
      appRoot: root,
    });
  });

  it("detects supported art field names from input names, data-edit attributes, and file-picker wrappers", () => {
    const namedInput = document.createElement("input");
    namedInput.name = "img";
    expect(api._clipboardGetArtFieldName(namedInput)).toBe("img");

    const editableInput = document.createElement("input");
    editableInput.dataset.edit = "texture.src";
    expect(api._clipboardGetArtFieldName(editableInput)).toBe("texture.src");

    const picker = document.createElement("file-picker");
    picker.setAttribute("name", "prototypeToken.texture.src");
    picker.innerHTML = '<input type="text" class="image">';
    document.body.append(picker);
    expect(api._clipboardGetArtFieldName(picker.querySelector("input"))).toBe("prototypeToken.texture.src");

    const unsupportedInput = document.createElement("input");
    unsupportedInput.name = "name";
    expect(api._clipboardGetArtFieldName(unsupportedInput)).toBeNull();
  });

  it("reports allowed media kinds for supported art fields", () => {
    expect(api._clipboardGetArtFieldMediaKinds("img")).toEqual(["image"]);
    expect(api._clipboardGetArtFieldMediaKinds("texture.src")).toEqual(["image", "video"]);
  });

  it("limits supported art fields to the document types in the product contract", () => {
    expect(api._clipboardCanPopulateArtField("Actor", "img")).toBe(true);
    expect(api._clipboardCanPopulateArtField("Item", "img")).toBe(true);
    expect(api._clipboardCanPopulateArtField("Token", "texture.src")).toBe(true);
    expect(api._clipboardCanPopulateArtField("Actor", "prototypeToken.texture.src")).toBe(true);

    expect(api._clipboardCanPopulateArtField("Tile", "texture.src")).toBe(true);
    expect(api._clipboardCanPopulateArtField("Note", "texture.src")).toBe(false);
    expect(api._clipboardCanPopulateArtField("Item", "prototypeToken.texture.src")).toBe(false);
  });

  it("ignores unsupported img fields outside actor and item apps", () => {
    const root = document.createElement("section");
    root.dataset.appid = "journal-app";
    root.innerHTML = '<input type="text" name="img">';
    document.body.append(root);
    globalThis.ui.windows["journal-app"] = {object: {documentName: "JournalEntry"}};

    expect(api._clipboardGetFocusedArtFieldTarget(root.querySelector("input"))).toBeNull();
    expect(api._clipboardGetFocusedArtFieldTarget(document.createElement("div"))).toBeNull();
  });

  it("ignores a bare texture input outside a core Tile picker", () => {
    const tileRoot = document.createElement("section");
    tileRoot.dataset.appid = "tile-app";
    tileRoot.innerHTML = '<input type="text" name="texture.src">';
    document.body.append(tileRoot);
    globalThis.ui.windows["tile-app"] = {object: {documentName: "Tile"}};

    expect(api._clipboardGetFocusedArtFieldTarget(tileRoot.querySelector("input"))).toBeNull();
  });

  describe("Scene, Level and Tile pickers (SC01–SC04, SC08, FILE03, FILE07)", () => {
    function openPicker(documentName, name) {
      class Config {}
      globalThis.foundry.applications.sheets = {[`${documentName}Config`]: Config};
      const root = document.createElement("form");
      root.dataset.appid = "map";
      root.innerHTML = `<file-picker type="texture" name="${name}"><input></file-picker>`;
      document.body.append(root);
      const doc = {documentName, id: "map", isOwner: true, update: vi.fn()};
      doc.collection = new Map([[doc.id, doc]]);
      const app = Object.assign(new Config(), {document: doc, element: root});
      if (documentName === "Scene") {
        app.defaultLevel = {id: "one", isOwner: true};
        doc.levels = new Map([["one", app.defaultLevel], ["two", {id: "two", isOwner: true}]]);
      }
      globalThis.ui.windows.map = app;
      return {root, app, doc, field: root.querySelector("input"), picker: root.querySelector("file-picker")};
    }

    it.each([
      ["Scene", "background.src"], ["Scene", "fog.overlay"], ["Level", "background.src"],
      ["Level", "foreground.src"], ["Level", "fog.src"], ["Tile", "texture.src"],
    ])("stages %s %s once on its own form", async (owner, name) => {
      const {root, doc, field, picker} = openPicker(owner, name);
      const changed = vi.fn();
      root.addEventListener("change", changed);
      const type = owner === "Level" ? "video/webm" : "image/png";
      onTestFinished(owner === "Level" ? withMockVideo() : withMockImage());
      const blob = await downloadFixture(owner === "Level" ? "test-video.webm" : "test-token.png", type).blob();
      await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
      expect(field.value).toMatch(owner === "Level" ? /\.webm\?/ : /\.png\?/);
      expect(picker.value).toBe(field.value);
      expect(changed.mock.calls.map(([event]) => event.target)).toEqual([field, picker]);
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
      expect(doc.update).not.toHaveBeenCalled();
      expect(globalThis.canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
      expect(globalThis.canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    });

    it("declines unrelated, disabled, deleted or differently typed controls", () => {
      const {app, doc, field, picker} = openPicker("Level", "fog.overlay");
      expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
      picker.setAttribute("name", "fog.src");
      picker.setAttribute("type", "font");
      expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
      picker.setAttribute("type", "texture");
      field.disabled = true;
      expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
      field.disabled = false;
      globalThis.ui.windows.map = {...app};
      expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
      globalThis.ui.windows.map = app;
      doc.collection.clear();
      expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
    });

    it("rejects viewer and changed default Level before fetch or upload", async () => {
      const {app, doc, field} = openPicker("Scene", "background.src");
      Object.assign(globalThis.game.user, {isGM: false, role: 1});
      app.defaultLevel.isOwner = false;
      await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.com/map.png"}, field))
        .rejects.toThrow("no longer editable");
      expect(globalThis.fetch).not.toHaveBeenCalled();
      app.defaultLevel.isOwner = true;
      env.MockFilePicker.browse.mockImplementationOnce(async () => { app.defaultLevel = doc.levels.get("two"); });
      onTestFinished(withMockImage());
      const blob = await downloadFixture("test-token.png", "image/png").blob();
      await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).rejects.toThrow("no longer editable");
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      expect(field.value).toBe("");
    });

    it("only falls back to a compatible direct file when its host blocks the download", async () => {
      const {field} = openPicker("Tile", "texture.src");
      globalThis.CONST.VIDEO_FILE_EXTENSIONS = {webm: "video/webm"};
      for (const ext of ["mpeg", "ktx2", "basis"]) {
        await expect(api._clipboardHandleArtFieldImageInput({url: `https://example.com/map.${ext}`}, field))
          .rejects.toThrow("supported by this Foundry picker");
      }
      await expect(api._clipboardHandleArtFieldImageInput({blob: new File(["audio"], "a.wav", {type: "audio/wav"})}, field))
        .rejects.toThrow("supported by this Foundry picker");
      expect(globalThis.fetch).not.toHaveBeenCalled();
      globalThis.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      const url = "https://example.com/map.webm";
      await expect(api._clipboardHandleArtFieldImageInput({url}, field)).resolves.toBe(true);
      expect(field.value).toBe(url);
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    });
  });

  it("supports prototype token texture fields on actor sheets", () => {
    const actorRoot = document.createElement("section");
    actorRoot.dataset.appid = "actor-app";
    actorRoot.innerHTML = '<input type="text" name="prototypeToken.texture.src">';
    document.body.append(actorRoot);
    globalThis.ui.windows["actor-app"] = {object: {documentName: "Actor"}};

    expect(api._clipboardGetFocusedArtFieldTarget(actorRoot.querySelector("input"))).toMatchObject({
      fieldName: "prototypeToken.texture.src",
      documentName: "Actor",
      mediaKinds: ["image", "video"],
    });
  });

  describe("Token and prototype textures (AR05, AR06, AR07, FILE03, FILE07)", () => {
    function tokenSheet(kind) {
      class PrototypeTokenConfig {}
      globalThis.foundry.applications.sheets ??= {PrototypeTokenConfig};
      globalThis.foundry.applications.instances ??= new Map();
      const actor = {
        documentName: "Actor", isOwner: true, update: vi.fn(),
        prototypeToken: {ring: {enabled: false}, texture: {src: "original.png"}},
      };
      const token = {documentName: "Token", isOwner: true, actor, update: vi.fn()};
      const app = kind === "standalone" ? new globalThis.foundry.applications.sheets.PrototypeTokenConfig() :
        {document: kind === "actor" ? actor : token};
      app.actor = actor;
      const root = document.createElement("form");
      const prefix = ["actor", "prefixed"].includes(kind) ? "prototypeToken." : "";
      root.className = "application";
      root.id = app.id = kind;
      root.innerHTML = `
        <input type="checkbox" name="${prefix}randomImg">
        <file-picker type="imagevideo" name="${prefix}texture.src"><input></file-picker>
        <input type="checkbox" name="${prefix}ring.enabled" checked>
        <file-picker type="image" name="${prefix}ring.subject.texture"><input></file-picker>
      `;
      document.body.append(root);
      app.element = root;
      globalThis.foundry.applications.instances.set(root.id, app);
      const [random, texture, enabled, ring] = root.querySelectorAll("input");
      return {app, actor, token, texture, ring, random, enabled};
    }

    it.each(["placed", "actor", "standalone", "prefixed"])("stages an image only in the enabled %s ring", async kind => {
      const {actor, token, ring, enabled, texture} = tokenSheet(kind);
      const target = api._clipboardGetFocusedArtFieldTarget(ring);
      expect(target.mediaKinds).toEqual(["image"]);
      await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.com/ring.webm"}, target))
        .rejects.toThrow("does not support pasted video");
      expect(globalThis.fetch).not.toHaveBeenCalled();
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      enabled.checked = false;
      expect(api._clipboardGetFocusedArtFieldTarget(ring)).toBeNull();
      expect(api._clipboardPopulateArtFieldTarget(target, "stale.png")).toBe(false);
      enabled.checked = true;
      onTestFinished(withMockImage());
      const blob = await downloadFixture("test-token.png", "image/png").blob();
      await expect(api._clipboardHandleArtFieldImageInput({blob}, ring)).resolves.toBe(true);
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
      expect(ring.value).toMatch(/\.png\?/);
      expect(texture.value).toBe("");
      expect(actor.update).not.toHaveBeenCalled();
      expect(token.update).not.toHaveBeenCalled();
    });

    it("distinguishes simultaneous placed and prototype sheets and refuses wildcard substitution", async () => {
      const {app, texture, random, actor} = tokenSheet("standalone");
      const placed = tokenSheet("placed");
      const target = api._clipboardGetFocusedArtFieldTarget(texture);
      expect(target.document).toBe(actor);
      expect(target.mediaKinds).toEqual(["image", "video"]);
      expect(api._clipboardGetFocusedArtFieldTarget(placed.texture).document).toBe(placed.token);
      random.checked = true;
      await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.com/hero.png"}, texture))
        .rejects.toThrow("wildcard");
      expect(globalThis.fetch).not.toHaveBeenCalled();
      random.checked = false;
      onTestFinished(withMockVideo());
      const blob = await downloadFixture("test-video.webm", "video/webm").blob();
      await expect(api._clipboardHandleArtFieldImageInput({blob}, target)).resolves.toBe(true);
      expect(texture.value).toMatch(/\.webm\?/);
      expect(placed.texture.value).toBe("");
      expect(actor.prototypeToken.texture.src).toBe("original.png");
      app.isVisible = false;
      expect(api._clipboardGetFocusedArtFieldTarget(texture)).toBeNull();
      globalThis.foundry.applications.instances.set(app.id, {...app, isVisible: true, document: actor});
      expect(api._clipboardGetFocusedArtFieldTarget(texture)).toBeNull();
    });

    it.each(["placed", "actor", "standalone", "prefixed"])("rechecks the actual %s document rights before fetching", async kind => {
      const {actor, token, texture} = tokenSheet(kind);
      Object.assign(globalThis.game.user, {isGM: false, role: 1});
      token.isOwner = kind !== "placed";
      actor.isOwner = kind === "placed";
      await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.com/video.webm"}, texture))
        .rejects.toThrow("no longer editable");
      expect(globalThis.fetch).not.toHaveBeenCalled();
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    });

    it("rejects mismatched picker categories and stale Actor or Token identities", () => {
      const {texture, token, actor} = tokenSheet("prefixed");
      texture.parentElement.setAttribute("type", "font");
      expect(api._clipboardGetFocusedArtFieldTarget(texture)).toBeNull();
      texture.parentElement.setAttribute("type", "image");
      expect(api._clipboardGetFocusedArtFieldTarget(texture).mediaKinds).toEqual(["image"]);
      token.collection = new Map();
      expect(api._clipboardGetFocusedArtFieldTarget(texture)).toBeNull();
      delete token.collection;
      actor.collection = new Map();
      expect(api._clipboardGetFocusedArtFieldTarget(texture)).toBeNull();
      delete token.actor;
      expect(api._clipboardGetFocusedArtFieldTarget(texture)).toBeNull();
    });
  });

  it("ignores token-style file-picker wrappers inside unsupported apps", () => {
    const root = document.createElement("section");
    root.dataset.appid = "journal-app";
    root.innerHTML = '<file-picker name="texture.src"><input type="text" class="image"></file-picker>';
    document.body.append(root);
    globalThis.ui.windows["journal-app"] = {object: {documentName: "JournalEntry"}};

    expect(api._clipboardGetFocusedArtFieldTarget(root.querySelector("input"))).toBeNull();
  });

  it("updates both field values and matching previews", () => {
    const root = document.createElement("section");
    root.dataset.appid = "actor-app";
    root.innerHTML = `
      <input type="text" name="img" value="">
      <input type="text" data-edit="img" value="">
      <img data-edit="img" src="">
    `;
    document.body.append(root);
    globalThis.ui.windows["actor-app"] = {object: {documentName: "Actor"}};
    const target = api._clipboardGetFocusedArtFieldTarget(root.querySelector('input[name="img"]'));

    expect(api._clipboardPopulateArtFieldTarget(target, "folder/image.png", {url: "https://example.com/file.png"})).toBe(true);
    expect(root.querySelector('input[name="img"]').value).toBe("folder/image.png");
    expect(root.querySelector('input[data-edit="img"]').value).toBe("folder/image.png");
    expect(root.querySelector('img[data-edit="img"]').src).toContain("folder/image.png");
  });

  it("reloads video previews after updating token-style art fields", () => {
    const root = document.createElement("section");
    root.dataset.appid = "token-app";
    root.innerHTML = `
      <input type="text" name="texture.src" value="">
      <video data-edit="texture.src" src=""></video>
      <video><source data-edit="texture.src" src=""></video>
    `;
    document.body.append(root);
    globalThis.ui.windows["token-app"] = {object: {documentName: "Token"}};

    const directPreview = root.querySelector('video[data-edit="texture.src"]');
    const sourcePreview = root.querySelector('source[data-edit="texture.src"]');
    const sourceParent = sourcePreview.parentElement;
    let directPreviewLoads = 0;
    let sourceParentLoads = 0;
    directPreview.load = () => {
      directPreviewLoads += 1;
    };
    sourceParent.load = () => {
      sourceParentLoads += 1;
    };

    const target = api._clipboardGetFocusedArtFieldTarget(root.querySelector('input[name="texture.src"]'));
    expect(api._clipboardPopulateArtFieldTarget(target, "folder/clip.webm")).toBe(true);

    expect(directPreviewLoads).toBe(1);
    expect(sourceParentLoads).toBe(1);
  });

  it("supports real token-config file-picker fields from application v2 sheets", () => {
    const root = document.createElement("form");
    root.id = "TokenConfig-1";
    root.className = "application sheet token-config";
    root.innerHTML = `
      <div class="form-group">
        <file-picker name="texture.src">
          <input type="text" class="image" value="">
        </file-picker>
      </div>
      <video data-edit="texture.src" src=""></video>
    `;
    document.body.append(root);

    const app = {
      id: root.id,
      object: {documentName: "Token"},
    };
    globalThis.foundry.applications.instances = new Map([[root.id, app]]);
    globalThis.ui.activeWindow = app;

    const picker = root.querySelector("file-picker");
    const field = picker.querySelector("input");
    const preview = root.querySelector('video[data-edit="texture.src"]');
    let previewLoads = 0;
    preview.load = () => {
      previewLoads += 1;
    };

    const target = api._clipboardGetFocusedArtFieldTarget(field);
    expect(target).toMatchObject({
      app,
      appRoot: root,
      documentName: "Token",
      fieldName: "texture.src",
      field,
      picker,
    });

    expect(api._clipboardPopulateArtFieldTarget(target, "folder/clip.webm")).toBe(true);
    expect(field.value).toBe("folder/clip.webm");
    expect(picker.value).toBe("folder/clip.webm");
    expect(preview.src).toContain("folder/clip.webm");
    expect(previewLoads).toBe(1);
  });

  it("detects PDF Journal page src fields and ignores other src fields", () => {
    const root = document.createElement("form");
    root.id = "JournalEntryPageConfig-1";
    root.className = "application sheet journal-page";
    root.innerHTML = `
      <file-picker name="src">
        <input type="text" value="">
      </file-picker>
    `;
    document.body.append(root);

    const pdfPage = env.createPage({
      id: "page-pdf",
      type: "pdf",
      src: "",
    });
    pdfPage.documentName = "JournalEntryPage";
    const app = {
      id: root.id,
      object: pdfPage,
    };
    globalThis.foundry.applications.instances = new Map([[root.id, app]]);
    globalThis.ui.activeWindow = app;

    const picker = root.querySelector("file-picker");
    const field = picker.querySelector("input");
    const target = api._clipboardGetFocusedPdfFieldTarget(picker);

    expect(target).toMatchObject({
      app,
      appRoot: root,
      documentName: "JournalEntryPage",
      fieldName: "src",
      field,
      picker,
    });
    expect(api._clipboardPopulatePdfFieldTarget(target, "folder/handout.pdf")).toBe(true);
    expect(field.value).toBe("folder/handout.pdf");
    expect(picker.value).toBe("folder/handout.pdf");

    for (const type of ["text", "image", "video"]) {
      pdfPage.type = type;
      expect(api._clipboardGetFocusedPdfFieldTarget(field)).toBeNull();
    }
    pdfPage.type = "pdf";
    pdfPage.parent = {pages: new Map([[pdfPage.id, pdfPage]]), id: "journal"};
    env.journalEntries.set("journal", pdfPage.parent);
    expect(api._clipboardGetFocusedPdfFieldTarget(field)?.document).toBe(pdfPage);
    pdfPage.parent.pages.clear();
    expect(api._clipboardGetFocusedPdfFieldTarget(field)).toBeNull();
    pdfPage.parent.pages.set(pdfPage.id, pdfPage);
    env.journalEntries.clear();
    expect(api._clipboardGetFocusedPdfFieldTarget(field)).toBeNull();
  });

  it("sends input without submitting the auto-save PDF page form (JO07, FILE10)", () => {
    const root = document.createElement("form");
    root.dataset.appid = "pdf";
    root.innerHTML = '<file-picker type="text" name="src"><input></file-picker>';
    document.body.append(root);
    globalThis.ui.windows.pdf = {
      document: {documentName: "JournalEntryPage", type: "pdf"},
      options: {form: {submitOnChange: true}},
    };
    const field = root.querySelector("input");
    const events = [];
    root.addEventListener("input", event => events.push(event.type));
    root.addEventListener("change", event => events.push(event.type));
    const target = api._clipboardGetFocusedPdfFieldTarget(field);
    expect(api._clipboardPopulatePdfFieldTarget(target, "form.pdf")).toBe(true);
    expect(events).toEqual(["input"]);
    expect(field.value).toBe("form.pdf");
  });

  it("detects focused audio document fields without hijacking arbitrary path fields", () => {
    const root = document.createElement("form");
    root.id = "AmbientSoundConfig-1";
    root.className = "application sheet ambient-sound";
    root.innerHTML = `
      <file-picker name="path">
        <input type="text" value="">
      </file-picker>
      <audio data-edit="path" src=""></audio>
    `;
    document.body.append(root);

    const ambientSound = env.createPlaceableDocument("AmbientSound", {id: "sound-1", path: ""});
    const app = {
      id: root.id,
      object: ambientSound,
    };
    globalThis.foundry.applications.instances = new Map([[root.id, app]]);
    globalThis.ui.activeWindow = app;

    const picker = root.querySelector("file-picker");
    const field = picker.querySelector("input");
    const preview = root.querySelector("audio");
    let previewLoads = 0;
    preview.load = () => {
      previewLoads += 1;
    };

    const target = api._clipboardGetFocusedAudioFieldTarget(picker);
    expect(target).toMatchObject({
      app,
      appRoot: root,
      documentName: "AmbientSound",
      fieldName: "path",
      field,
      picker,
    });
    expect(api._clipboardPopulateAudioFieldTarget(target, "folder/theme.mp3")).toBe(true);
    expect(field.value).toBe("folder/theme.mp3");
    expect(picker.value).toBe("folder/theme.mp3");
    expect(preview.src).toContain("folder/theme.mp3");
    expect(previewLoads).toBe(1);

    const sourceRoot = document.createElement("form");
    sourceRoot.id = "AmbientSoundConfig-source";
    sourceRoot.className = "application sheet ambient-sound";
    sourceRoot.innerHTML = `
      <input type="text" name="path" value="">
      <audio data-edit="path"><source data-edit="path" src=""></audio>
    `;
    document.body.append(sourceRoot);
    const sourceAmbientSound = env.createPlaceableDocument("AmbientSound", {id: "sound-source", path: ""});
    globalThis.foundry.applications.instances.set(sourceRoot.id, {
      id: sourceRoot.id,
      object: sourceAmbientSound,
    });
    const sourceTarget = api._clipboardGetFocusedAudioFieldTarget(sourceRoot.querySelector("input"));
    expect(api._clipboardPopulateAudioFieldTarget(sourceTarget, "folder/source.ogg")).toBe(true);
    expect(sourceRoot.querySelector("source").src).toContain("folder/source.ogg");

    globalThis.ui.windows["actor-path"] = {object: {documentName: "Actor"}};
    const unsupportedRoot = document.createElement("section");
    unsupportedRoot.dataset.appid = "actor-path";
    unsupportedRoot.innerHTML = '<input type="text" name="path">';
    document.body.append(unsupportedRoot);
    expect(api._clipboardGetFocusedAudioFieldTarget(unsupportedRoot.querySelector("input"))).toBeNull();
  });

  it("separates track and parent identities in nested and playing rows (AU06, AU07)", () => {
    const playlist = env.createPlaylist({id: "a", sounds: [{id: "b"}]});
    env.createPlaylist({id: "b"});
    const panel = document.createElement("div");
    panel.id = "playlists";
    panel.innerHTML = '<div data-entry-id="a"><div class="sound" data-document-id="b"><span></span></div></div>' +
      '<div data-sound-uuid="Playlist.a.PlaylistSound.b"><span></span></div>';
    const [nested, playing] = panel.querySelectorAll("span");
    for (const target of [nested, playing]) {
      expect(api._clipboardGetPlaylistTargetFromElement(target)).toMatchObject({playlist, playlistSound: playlist.sounds.get("b")});
    }
    playing.parentElement.dataset.playlistId = "b";
    expect(api._clipboardGetPlaylistTargetFromElement(playing)).toBeNull();
    playlist.sounds.contents.length = 0;
    expect(api._clipboardGetPlaylistTargetFromElement(nested)).toBeNull();
  });

  it("resolves playlist targets from playlist documents and playlist UI elements", () => {
    const playlist = env.createPlaylist({id: "playlist-audio", name: "Audio"});
    const root = document.createElement("section");
    root.dataset.appid = "playlist-app";
    root.innerHTML = '<input type="text" name="path">';
    document.body.append(root);
    globalThis.ui.windows["playlist-app"] = {object: playlist};

    expect(api._clipboardGetPlaylistTargetFromElement(root.querySelector("input"))).toMatchObject({
      playlist,
      inPlaylistUi: true,
    });

    const directoryRow = document.createElement("div");
    directoryRow.id = "playlists";
    directoryRow.innerHTML = '<div data-playlist-id="playlist-audio"><span>Audio</span></div>';
    document.body.append(directoryRow);
    expect(api._clipboardGetPlaylistTargetFromElement(directoryRow.querySelector("span"))).toMatchObject({
      playlist,
      inPlaylistUi: true,
    });

    const playlistFromContents = env.createPlaylist({id: "playlist-contents", name: "Contents Playlist"});
    const savedPlaylists = globalThis.game.playlists;
    globalThis.game.playlists = {
      contents: [playlistFromContents],
    };
    const contentsRow = document.createElement("div");
    contentsRow.innerHTML = '<div data-id="playlist-contents"><span>Contents</span></div>';
    document.body.append(contentsRow);
    expect(api._clipboardGetPlaylistTargetFromElement(contentsRow.querySelector("span"))).toMatchObject({
      playlist: playlistFromContents,
      inPlaylistUi: true,
    });
    globalThis.game.playlists = savedPlaylists;

    const orphanSound = env.createPlaylistSound({
      id: "orphan-sound",
    });
    orphanSound.playlistId = "playlist-audio";
    const soundRoot = document.createElement("section");
    soundRoot.dataset.appid = "playlist-sound-app";
    soundRoot.innerHTML = '<input type="text" name="path">';
    document.body.append(soundRoot);
    globalThis.ui.windows["playlist-sound-app"] = {object: orphanSound};
    expect(api._clipboardGetPlaylistTargetFromElement(soundRoot.querySelector("input"))).toMatchObject({
      playlist,
      playlistSound: orphanSound,
      inPlaylistUi: true,
    });

    const genericPlaylistUi = document.createElement("div");
    genericPlaylistUi.id = "playlists";
    genericPlaylistUi.innerHTML = "<span>No specific playlist</span>";
    document.body.append(genericPlaylistUi);
    expect(api._clipboardGetPlaylistTargetFromElement(genericPlaylistUi.querySelector("span"))).toMatchObject({
      playlist: null,
      playlistSound: null,
      inPlaylistUi: true,
    });
  });

  it("skips jsdom's unimplemented native media reload helper", () => {
    const video = document.createElement("video");
    expect(() => api._clipboardReloadMediaPreview(video)).not.toThrow();
  });

  it("ignores preview reload errors from custom media elements", () => {
    expect(() => api._clipboardReloadMediaPreview({
      load: () => {
        throw new Error("reload failed");
      },
    })).not.toThrow();
  });

  it("returns false when there is no target or value to populate", () => {
    expect(api._clipboardPopulateArtFieldTarget(null, "value")).toBe(false);
    expect(api._clipboardPopulateArtFieldTarget({
      field: document.createElement("div"),
    }, "value")).toBe(false);
    expect(api._clipboardPopulateArtFieldTarget({
      field: document.createElement("input"),
      fieldName: "img",
      appRoot: document.createElement("section"),
      documentName: "Actor",
    }, "")).toBe(false);
  });
});
