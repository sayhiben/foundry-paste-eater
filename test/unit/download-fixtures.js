import {readFileSync} from "node:fs";

export function downloadFixture(filename, type) {
  const data = readFileSync("test/assets/" + filename);
  return {
    ok: true,
    status: 200,
    body: {getReader: () => new Response(data).body.getReader()},
    headers: new Headers({"content-type": type}),
    blob: async () => new Blob([data], {type}),
  };
}
