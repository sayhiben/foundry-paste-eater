// In 14.371 the same picker appears on four forms, with three different
// kinds of owner. Resolve from the live tab and mode, never a name suffix alone.
function turnMarkerTarget(field, picker, app, appRoot) {
  const {apps, sheets, settings} = foundry.applications;
  const fieldName = picker.getAttribute("name");
  const pickerType = picker.getAttribute("type");
  if (!app?.form || app.form !== field.form || picker.querySelector("input") !== field ||
      !["imagevideo", "image"].includes(pickerType) || app.isVisible === false || app.isEditable === false ||
      field.closest(".tab:not(.active)") || app.options?.form?.submitOnChange) return null;

  const tracker = apps?.CombatTrackerConfig;
  const overrides = settings?.menus?.PrototypeOverridesConfig;
  const mode = name => {
    const input = app.form.elements.namedItem(name);
    return input?.matches?.("select:enabled") && input.value === String(CONST.TOKEN_TURN_MARKER_MODES?.CUSTOM ?? 2);
  };
  let doc = null;
  let worldSetting;
  if (tracker && app instanceof tracker) {
    const enabled = app.form.elements.namedItem("core.combatTrackerConfig.turnMarker.enabled");
    if (fieldName !== "core.combatTrackerConfig.turnMarker.src" ||
        !enabled?.matches?.("input[type=checkbox]:enabled:checked")) return null;
    worldSetting = "combatTrackerConfig";
  } else if (overrides && app instanceof overrides) {
    const type = app.tabGroups?.main;
    const marker = picker.closest(".subtab[data-tab=marker]");
    if (!type || app.tabGroups[type] !== "marker" || marker?.dataset.group !== type ||
        marker.closest("section[data-group=main]")?.dataset.tab !== type ||
        fieldName !== type + ".turnMarker.src" || !mode(type + ".turnMarker.mode")) return null;
    worldSetting = "prototypeTokenOverrides";
  } else {
    if (fieldName !== "turnMarker.src" || !mode("turnMarker.mode") || !picker.closest(".tab[data-tab=resources]")) return null;
    if (sheets?.PrototypeTokenConfig && app instanceof sheets.PrototypeTokenConfig) doc = app.actor;
    else if (sheets?.TokenConfig && app instanceof sheets.TokenConfig) doc = app.document;
    if (!doc?.id || doc.locked || (doc.pack && doc.compendium?.locked !== false) ||
        (doc.collection?.get && !doc.isToken && doc.collection.get(doc.id) !== doc) ||
        game.user.can?.("TOKEN_CONFIGURE") === false) return null;
  }
  if (worldSetting && (!game.user.isGM || game.user.can?.("SETTINGS_MODIFY") === false)) return null;
  return {
    field, picker, fieldName, pickerType, app, appRoot, worldSetting,
    document: doc, documentName: doc?.documentName || "Setting", marker: true,
    initialValue: field.value, ownerDocument: field.ownerDocument,
    mediaKinds: pickerType === "image" ? ["image"] : ["image", "video"],
  };
}

module.exports = {turnMarkerTarget};
