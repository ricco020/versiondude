"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { t, LOCALES } from "@/data/site-i18n";
import { slugFor, enSlugOf } from "@/data/articles";
import { contaboAltUrl } from "@/data/contabo-alt";

// 12/12 : lien permanent en en-tete vers l offre qui vend (Contabo, seul programme a ventes CJ du reseau), lien affilie declare.
const VPS_LABEL = { en: "Cloud VPS (affiliate)", fr: "Cloud VPS (affilié)", es: "Cloud VPS (afiliado)", de: "Cloud VPS (Affiliate)", it: "Cloud VPS (affiliato)", pt: "Cloud VPS (afiliado)" };

export default function SiteHeader({ locale = "en" }) {
  const s = t(locale);
  const p = locale === "en" ? "" : `/${locale}`;
  const pathname = usePathname() || "/";
  // base path without any locale prefix
  let base = pathname;
  for (const l of LOCALES) { if (l !== "en" && (base === `/${l}` || base.startsWith(`/${l}/`))) { base = base.slice(l.length + 1) || "/"; break; } }
  // Les slugs d'articles sont localisés → traduire le slug vers la locale cible, sinon 404.
  const artMatch = base.match(/^\/articles\/(.+)$/);
  const enArtSlug = artMatch ? enSlugOf(decodeURIComponent(artMatch[1]), locale) : null;
  const localeHref = (l) => {
    if (enArtSlug) {
      const pre = l === "en" ? "" : `/${l}`;
      return `${pre}/articles/${slugFor(enArtSlug, l)}`;
    }
    return l === "en" ? (base || "/") : `/${l}${base === "/" ? "" : base}`;
  };
  const nav = [
    { href: `${p}/`, text: s.nav.home },
    { href: `${p}/projects`, text: s.nav.projects },
    { href: `${p}/semver-compare`, text: s.nav.tools },
    { href: `${p}/about`, text: s.nav.about },
    { href: `${p}/contact`, text: s.nav.contact },
    { href: `${p}/faq`, text: s.nav.faq },
  ];
  return (
    <header className="site-header border-bottom bg-white">
      <nav className="custom-navbar navbar navbar-expand-lg sticky-top bg-white">
        <div className="container">
          <Link className="navbar-brand vd-logo" href={`${p}/`} aria-label="VersionDude">
            <span className="vd-logo-mark">&lt;/&gt;</span>
            <span className="vd-logo-text"><span className="vd-logo-v">Version</span><span className="vd-logo-d">Dude</span></span>
          </Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#vdNav" aria-controls="vdNav" aria-expanded="false" aria-label="Menu">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="vdNav">
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center">
              {nav.map((n) => (
                <li className="nav-item" key={n.href}>
                  <Link className="nav-link px-3 fw-semibold" href={n.href}>{n.text}</Link>
                </li>
              ))}
              <li className="nav-item">
                <a className="nav-link px-3 fw-semibold text-danger" href={contaboAltUrl(locale, "header", "nav")} rel="sponsored nofollow noopener">{VPS_LABEL[locale] || VPS_LABEL.en}</a>
              </li>
              <li className="nav-item ms-lg-3 d-flex gap-2">
                {LOCALES.map((l) => (
                  <a key={l} href={localeHref(l)}
                    onClick={(e) => { e.preventDefault(); document.cookie = `wlocale=${l};path=/;max-age=31536000`; window.location.assign(localeHref(l)); }}
                    className={`small text-uppercase fw-bold text-decoration-none ${l === locale ? "text-danger" : "text-muted"}`}>{l}</a>
                ))}
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
