/**
 * 配布リポの最新リリースのバージョンを、ビルド時に取得する。
 *
 * `https://github.com/<repo>/releases/latest` は最新リリースの `/releases/tag/vX.Y.Z` へ転送されるので、
 * 転送先の URL からバージョンを読む。GitHub の API は認証なしだと 1 時間 60 回までで、
 * Cloudflare のビルド環境は IP を共有しているため、制限の無いこちらを使う。
 *
 * 取得できなければ `fallback`（site.ts の VERSION）を返し、ビルドは止めない。
 */
export async function latestVersion(
  repo: string,
  fallback: string,
  fetchFn: (input: string, init?: RequestInit) => Promise<Response> = fetch,
): Promise<string> {
  const url = `https://github.com/${repo}/releases/latest`;
  try {
    const res = await fetchFn(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(10_000) });
    const m = res.ok ? res.url.match(/\/releases\/tag\/v(\d+\.\d+\.\d+)$/) : null;
    if (m) return m[1];
    console.warn(`[latestVersion] ${url} から最新版を読めなかったため ${fallback} を使います（${res.status} ${res.url}）`);
  } catch (e) {
    console.warn(`[latestVersion] ${url} の取得に失敗したため ${fallback} を使います:`, e);
  }
  return fallback;
}
