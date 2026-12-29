import {beforeEach, describe, expect, it, vi} from "vitest";
import {systemHarness} from "./import-harness.js";

const pilot = {name: "Clair", callsign: "Kite", level: 2, id: "pe1", loadout: {}, mechs: [{id: "a", name: "Dove"}],
  skills: [{id: "fast", rank: 1}], talents: [], mechSkills: [1, 1, 0, 0]};
const shared = {...pilot, itemType: "pilot", loadouts: [], originId: "original"};
const wrapped = {EXPORT_TYPE: "Save Pilot", data: shared};

describe("EX01 DI02 FILE12 • LANCER RM-4 review", () => {
  let h;
  beforeEach(() => { h = systemHarness("lancer", "lancer", ["pilot"], []); });
  it.each([pilot, shared, wrapped])("keeps the complete original export for local review", async input => {
    const raw = JSON.stringify(input);
    expect(h.module.detectCompConPilotJson(raw)).toMatchObject({callsign: "Kite", raw: input});
    h.directory();
    await h.paste(raw);
    await h.paste(new File([raw], "pilot.json", {type: "application/json"}));
    expect(h.confirm).toHaveBeenCalledTimes(2);
    expect(h.confirm.mock.calls[0][0].content).toContain("Dove");
    expect(ui.notifications.info).toHaveBeenCalledTimes(2);
    expect(h.Actor.create).not.toHaveBeenCalled();
  });
  it("rejects mixed, partial or unrelated exports and never treats a cloud code as a pilot", () => {
    for (const obj of ["code", {}, {data: pilot}, {...pilot, itemType: "npc"}, {...wrapped, EXPORT_TYPE: "Save Mech"},
      {...shared, loadouts: [1]}, {...pilot, mechSkills: [1]}, {...pilot, skills: [{}]}, {...pilot, mechs: [null]}]) {
      expect(h.module.detectCompConPilotJson(JSON.stringify(obj))).toBeNull();
    }
  });
  it("uses the writable pilot only, keeps native import private and rechecks ownership", async () => {
    const doc = {documentName: "Actor", type: "pilot", name: "Older", items: new Map(), isOwner: true, canUserModify: () => true};
    h.sheet(doc, '<section data-tab="cloud"><div class="file-import"></div></section>', "pilot", "renderLancerPilotSheet");
    game.lancer = {importActor: vi.fn(), importCC: vi.fn()};
    h.confirm.mockImplementationOnce(() => { doc.isOwner = false; return true; });
    await h.paste(JSON.stringify(wrapped));
    expect(h.confirm.mock.calls[0][0].content).toContain("Older");
    expect(game.lancer.importActor).not.toHaveBeenCalled();
    expect(game.lancer.importCC).not.toHaveBeenCalled();
    expect(ui.notifications.info).not.toHaveBeenCalled();
    expect(h.Actor.create).not.toHaveBeenCalled();
  });
});
