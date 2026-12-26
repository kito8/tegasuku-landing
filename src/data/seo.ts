/** 検索エンジン向けの sitemap.xml / robots.txt の中身を組み立てる。 */

/**
 * src/pages からの相対パス（./index.astro など）を公開パスに直す。
 * 検索結果に出さない 404 と、パスが決まらない動的ルート（[id] など）は除く。
 */
export function pagePaths(files: string[]): string[] {
  return files
    .filter((f) => f !== "./404.astro" && !f.includes("["))
    .map((f) => f.replace(/^\./, "").replace(/\.astro$/, "/").replace(/\/index\/$/, "/"))
    .sort();
}

export function sitemapXml(siteUrl: string, paths: string[]): string {
  const urls = paths.map((p) => `  <url><loc>${new URL(p, siteUrl).href}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function robotsTxt(siteUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", siteUrl).href}\n`;
}
