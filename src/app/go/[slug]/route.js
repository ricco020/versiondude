import { contaboCjUrl } from "@/data/contabo-alt";

// 29/11 : redirection affiliee /go/contabo -> lien CJ (meme SID qu avant : versiondude-<slug>-<pos>-<langue>).
// Journal [go] (modele anonymflow 234a081) : seule attribution des clics servis lisible sur le VPS
// (NDD scripts/go-clics-heure.py). Slug inconnu = 404, jamais de redirection ouverte.
export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|headless|^curl\/|^wget\/|python|go-http|axios|node-fetch|okhttp|java\//i;
const clean = (v, n) => String(v || "").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, n);

export function GET(req, { params }) {
  if (params.slug !== "contabo") return new Response("Not found", { status: 404 });
  const q = req.nextUrl.searchParams;
  const loc = clean(q.get("l"), 2) || "en";
  const src = clean(q.get("src"), 80);
  const pos = clean(q.get("pos"), 20);
  const ua = req.headers.get("user-agent") || "";
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
  if (!ua || BOT.test(ua) || /prefetch|prerender/i.test(`${req.headers.get("purpose") || ""} ${req.headers.get("sec-purpose") || ""}`)) {
    console.log(`[go] robot filtre slug=contabo ua=${ua.slice(0, 80)}`);
    return new Response(null, { status: 204, headers });
  }
  console.log(
    `[go] preuve=${req.cookies.get("go_h")?.value === "1" ? 1 : 0} slug=contabo ref=${req.headers.get("referer") ? 1 : 0} src=${src || "-"} pos=${pos || "-"} loc=${loc}`,
  );
  return new Response(null, { status: 307, headers: { ...headers, Location: contaboCjUrl(loc, src, pos) } });
}
