import { RELEASE_READY, SITE_URL } from "../data/site";
import { pagePaths, sitemapXml } from "../data/seo";

// ページを足すと自動で載る（動的ルートだけは載らないので、作ったらここに足す）
const files = Object.keys(import.meta.glob("./**/*.astro"));
// 公開前は BaseLayout が全ページを noindex にするので、サイトマップにも載せない
const paths = RELEASE_READY ? pagePaths(files) : [];

export const GET = () =>
  new Response(sitemapXml(SITE_URL, paths), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
