import { test } from "node:test";
import assert from "node:assert/strict";
import { pagePaths, robotsTxt, sitemapXml } from "./seo.ts";

test("pagePaths: ページのファイル名を公開パスに直し、404 と動的ルートは除く", () => {
  assert.deepEqual(
    pagePaths(["./index.astro", "./404.astro", "./news/index.astro", "./about.astro", "./news/[id].astro"]),
    ["/", "/about/", "/news/"],
  );
});

test("sitemapXml: 絶対 URL を並べる", () => {
  const xml = sitemapXml("https://example.com", ["/", "/about/"]);
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]), [
    "https://example.com/",
    "https://example.com/about/",
  ]);
});

test("robotsTxt: 全体を許可し、サイトマップの場所を示す", () => {
  assert.equal(
    robotsTxt("https://example.com"),
    "User-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap.xml\n",
  );
});

test("sitemapXml: URL の & を XML 用にエスケープする", () => {
  const xml = sitemapXml("https://example.com", ["/terms&conditions/"]);
  assert.match(xml, /<loc>https:\/\/example\.com\/terms&amp;conditions\/<\/loc>/);
});
