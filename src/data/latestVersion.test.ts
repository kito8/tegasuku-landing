import { test } from "node:test";
import assert from "node:assert/strict";
import { latestVersion } from "./latestVersion.ts";

const REPO = "kito8/tegasuku-releases";

/** fetch の代わり。最後に転送された先の URL（Response.url）だけを返す */
function fakeFetch(finalUrl: string, calls: string[] = []) {
  return async (input: string | URL | Request) => {
    calls.push(String(input));
    return { ok: true, url: finalUrl } as Response;
  };
}

test("latest の転送先 /releases/tag/vX.Y.Z からバージョンを読む", async () => {
  const calls: string[] = [];
  const v = await latestVersion(REPO, "0.5.0", fakeFetch(`https://github.com/${REPO}/releases/tag/v0.6.0`, calls));
  assert.equal(v, "0.6.0");
  assert.deepEqual(calls, [`https://github.com/${REPO}/releases/latest`]);
});

test("Release が無く転送されなければ、控えの値を使う", async () => {
  const v = await latestVersion(REPO, "0.5.0", fakeFetch(`https://github.com/${REPO}/releases`));
  assert.equal(v, "0.5.0");
});

test("タグが vX.Y.Z の形でなければ、控えの値を使う", async () => {
  const v = await latestVersion(REPO, "0.5.0", fakeFetch(`https://github.com/${REPO}/releases/tag/v0.6.0-beta.1`));
  assert.equal(v, "0.5.0");
});

test("通信に失敗しても、控えの値でビルドを続ける", async () => {
  const failing = async () => {
    throw new TypeError("fetch failed");
  };
  const v = await latestVersion(REPO, "0.5.0", failing);
  assert.equal(v, "0.5.0");
});

test("応答が失敗（404 など）なら、控えの値を使う", async () => {
  const notFound = async () => ({ ok: false, url: `https://github.com/${REPO}/releases/tag/v9.9.9` }) as Response;
  const v = await latestVersion(REPO, "0.5.0", notFound);
  assert.equal(v, "0.5.0");
});
