import { SITE_URL } from "../data/site";
import { pagePaths, sitemapXml } from "../data/seo";

// ページを足すと自動で載る（動的ルートだけは載らないので、作ったらここに足す）
const files = Object.keys(import.meta.glob("./**/*.astro"));

export const GET = () =>
  new Response(sitemapXml(SITE_URL, pagePaths(files)), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
