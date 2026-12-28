import {readFileSync} from "node:fs";

export function downloadFixture(filename, type) {
  const data = readFileSync("test/assets/" + filename);
  return {
    ok: true,
    status: 200,
    headers: new Headers({"content-type": type}),
    blob: async () => new Blob([data], {type}),
  };
}
