import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Cloudflare Pages の public/_headers が全ページ（/*）に付けるセキュリティヘッダを固定する（tegasuku #157）

/** _headers の「/*」ブロックのヘッダを、名前（小文字）→値の Map で返す */
function headersForAllPages(): Map<string, string> {
  const lines = readFileSync(new URL("../public/_headers", import.meta.url), "utf8").split("\n");
  const start = lines.findIndex((l) => l.trim() === "/*");
  assert.notEqual(start, -1, "_headers に /* のブロックがない");
  const headers = new Map<string, string>();
  for (const line of lines.slice(start + 1)) {
    if (!/^\s+\S/.test(line)) break; // 字下げの無い行で次のブロックに移る
    const i = line.indexOf(":");
    headers.set(line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim());
  }
  return headers;
}

function cspDirectives(): Map<string, string> {
  const csp = headersForAllPages().get("content-security-policy");
  assert.ok(csp, "Content-Security-Policy がない");
  return new Map(
    csp.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
      const [name, ...values] = d.split(/\s+/);
      return [name, values.join(" ")] as [string, string];
    }),
  );
}

test("基本のセキュリティヘッダを全ページに付ける", () => {
  const h = headersForAllPages();
  assert.equal(h.get("x-content-type-options"), "nosniff");
  assert.equal(h.get("x-frame-options"), "DENY");
  assert.equal(h.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.match(h.get("strict-transport-security") ?? "", /max-age=31536000/);
  assert.match(h.get("permissions-policy") ?? "", /camera=\(\)/);
  assert.equal(h.get("cross-origin-opener-policy"), "same-origin");
});

test("CSP はインラインの script/style と外部の読み込みを許さない（Cloudflare Web Analytics だけ許可）", () => {
  const d = cspDirectives();
  assert.equal(d.get("default-src"), "'self'");
  assert.equal(d.get("script-src"), "'self' https://static.cloudflareinsights.com");
  assert.equal(d.get("connect-src"), "'self' https://cloudflareinsights.com");
  assert.equal(d.get("img-src"), "'self' data:");
  assert.equal(d.get("style-src"), "'self'");
  assert.equal(d.get("font-src"), "'self'");
  assert.equal(d.get("base-uri"), "'self'");
  assert.equal(d.get("object-src"), "'none'");
  assert.equal(d.get("frame-ancestors"), "'none'");
  assert.equal(d.get("form-action"), "'none'");
  for (const v of d.values()) assert.doesNotMatch(v, /unsafe-inline|unsafe-eval|\*/);
});

test("ソースにインラインの script・style・set:html を書かない（書くと CSP で動かなくなる）", () => {
  const files = readdirSync(new URL(".", import.meta.url), { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".astro"));
  assert.ok(files.length > 0);
  for (const f of files) {
    const src = readFileSync(join(fileURLToPath(new URL(".", import.meta.url)), f), "utf8");
    assert.doesNotMatch(src, /<script\b|<style\b|\sstyle\s*=|set:html/i, `${f} にインラインの script/style がある`);
  }
});
