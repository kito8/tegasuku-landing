import { SITE_URL } from "../data/site";
import { robotsTxt } from "../data/seo";

export const GET = () =>
  new Response(robotsTxt(SITE_URL), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
