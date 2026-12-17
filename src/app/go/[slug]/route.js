import { contaboCjUrl } from "@/data/contabo-alt";

// 29/11 : redirection affiliee /go/contabo -> lien CJ (meme SID qu avant : versiondude-<slug>-<pos>-<langue>).
// Journal [go] (modele anonymflow 234a081) : seule attribution des clics servis lisible sur le VPS
// (NDD scripts/go-clics-heure.py). Slug inconnu = 404, jamais de redirection ouverte.
export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|headless|^curl\/|^wget\/|python|go-http|axios|node-fetch|okhttp|java\//i;
const clean = (v, n) => String(v || "").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, n);

// 29/11 : /go/proton (offres Proton 38 Pass et 7 Mail seulement, liste blanche) : les CTA Proton sortaient en direct
// avec aff_sub=versiondude seul, donc ni clic visible sur le VPS ni vente Proton rattachable a une page.
// Meme lien qu avant (aff_sub2=bf2026) + aff_sub3=<slug>-<pos>-<langue>.
const PROTON_OFFERS = new Set(["38", "7"]);
function protonUrl(offer, src, pos, loc) {
  const sub3 = [src || "na", pos || "btn", loc].join("-").slice(0, 100);
  // 17/12 : compte Proton desactive, sortie vers NordVPN (CJ), sid = sous-id.
  return `https://www.tkqlhce.com/click-101772413-13382109?sid=${encodeURIComponent(sub3)}`;
}

export function GET(req, { params }) {
  if (params.slug !== "contabo" && params.slug !== "proton") return new Response("Not found", { status: 404 });
  const offer = clean(req.nextUrl.searchParams.get("o"), 4);
  if (params.slug === "proton" && !PROTON_OFFERS.has(offer)) return new Response("Not found", { status: 404 });
  const slugLog = params.slug === "proton" ? `proton-${offer}` : "contabo";
  const q = req.nextUrl.searchParams;
  const loc = clean(q.get("l"), 2) || "en";
  const src = clean(q.get("src"), 80);
  const pos = clean(q.get("pos"), 20);
  const ua = req.headers.get("user-agent") || "";
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
  if (!ua || BOT.test(ua) || /prefetch|prerender/i.test(`${req.headers.get("purpose") || ""} ${req.headers.get("sec-purpose") || ""}`)) {
    console.log(`[go] robot filtre slug=${slugLog} ua=${ua.slice(0, 80)}`);
    return new Response(null, { status: 204, headers });
  }
  const target = params.slug === "proton" ? protonUrl(offer, src, pos, loc) : contaboCjUrl(loc, src, pos);
  // 12/12 : sans src ni referer, aucun lien du site n a pu produire ce clic (429 hits le 09/12, 5 langues a egalite,
  // robot hreflang non filtre par l UA) : pas de 307 vers CJ (clic invalide sur le compte affilie), page a bouton.
  if (!src && !req.headers.get("referer")) {
    console.log(`[go] sans-src slug=${slugLog} loc=${loc}`);
    const html = `<!doctype html><html lang="${loc}"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>versiondude</title></head><body style="font-family:Georgia,serif;max-width:32rem;margin:4rem auto;padding:0 1rem"><p>Affiliate link (versiondude earns a commission, the price is the same for you).</p><p><a rel="sponsored nofollow" href="${target.replace(/&/g, "&amp;")}" style="display:inline-block;padding:.7rem 1.2rem;background:#111;color:#fff;text-decoration:none;border-radius:6px">Continue</a></p></body></html>`;
    return new Response(html, { status: 200, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
  }
  console.log(
    `[go] preuve=${req.cookies.get("go_h")?.value === "1" ? 1 : 0} slug=${slugLog} ref=${req.headers.get("referer") ? 1 : 0} src=${src || "-"} pos=${pos || "-"} loc=${loc}`,
  );
  return new Response(null, { status: 307, headers: { ...headers, Location: target } });
}
