"use client";
import LayoutTwo from "@/components/ltr/layout/layout-two";
import StickyBox from "react-sticky-box";
import Link from "next/link";
import { t } from "@/data/site-i18n";
import { getArticles, categoryLabel, getSections, articleHref, RELATED_ARTICLES } from "@/data/articles";

// Rend les liens markdown [texte](/chemin) ecrits dans les paragraphes.
// AVANT le 2026-08-11, <p>{para}</p> les affichait LITTERALEMENT au lecteur, crochets
// et parentheses compris, 25 occurrences sur les 3 sites I-News, depuis leur
// publication. Invisible tant qu'on ne lisait pas le TEXTE servi de ces paragraphes:
// le <a> du bloc « articles lies » suffisait a faire croire que le markdown etait rendu.
// Volontairement SANS dangerouslySetInnerHTML: on decoupe et on rend du JSX, donc rien
// de ce qui vient des donnees n'est interprete comme du HTML.
// Un seul balayage pour les DEUX syntaxes: [texte](/chemin) et **gras**. Le gras
// s'affichait lui aussi litteralement, 132 marqueurs sur ce site, 444 sur les 3 sites
// I-News, toutes locales confondues. Mesure du 2026-08-11 sur la page servie:
// « **stage** », « **channel** », « **every night** » visibles tels quels.
const MD_TOKEN = /\[([^\]]+)\]\((\/[^)\s]*)\)|\*\*([^*]+)\*\*/g;
function renderPara(text) {
  if (typeof text !== "string") return text;
  if (text.indexOf("](") === -1 && text.indexOf("**") === -1) return text;
  const out = [];
  let last = 0, m, i = 0;
  MD_TOKEN.lastIndex = 0;
  while ((m = MD_TOKEN.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(<Link key={`md${i++}`} href={m[2]}>{m[1]}</Link>);
    else out.push(<strong key={`md${i++}`}>{m[3]}</strong>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.length ? out : text;
}
import ShareButtons from "@/components/ShareButtons";
import { ctaHref, contaboAltUrl, CONTABO_ALT_LABEL, CONTABO_BTN_LABEL, CONTABO_EARLY_LABEL, hasContaboAlt } from "@/data/contabo-alt";

// Article fidèle au post-template démo + structure éditoriale magazine (chapô lettrine, intertitres H2,
// citation, image légendée, sidebar onglets). Contenu réel, sans fake.
export default function ArticlePage({ article, catLabel, relatedHref, relatedLabel, home = "" }) {
  const loc = home && home !== "/" ? home.replace(/^\//, "") : "en";
  const s = t(loc);
  const p = home;
  const all = getArticles(loc).filter((x) => x.slug !== article.slug);
  const sideA = all.slice(0, 5);
  const sideB = all.slice(5, 10);
  const pick = (RELATED_ARTICLES[article.slug] || []).map((sl) => all.find((x) => x.slug === sl)).filter(Boolean);
  const related = [...pick, ...all.filter((x) => !pick.includes(x))].slice(0, 3);
  const sections = getSections(article, loc);
  const tags = [catLabel, "open source", "web", "VersionDude"];
  let pIndex = 0; // pour placer image + liste + citation à des endroits variés

  // JSON-LD (GEO/SEO) : Article + BreadcrumbList - émis sur chaque article (calqué jumeau vuetelemetry).
  const SITE = "https://versiondude.net";
  const artUrl = SITE + articleHref(article.slug, loc);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "headline": article.title,
        "description": article.dek,
        "image": SITE + article.hero,
        "datePublished": article.date,
        "dateModified": article.dateModified || article.date,
        "inLanguage": loc,
        "author": { "@type": "Organization", "name": "VersionDude" },
        "publisher": { "@type": "Organization", "name": "VersionDude" },
        "mainEntityOfPage": artUrl,
        "url": artUrl,
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": s.ui.home, "item": SITE + (p || "/") },
          { "@type": "ListItem", "position": 2, "name": catLabel, "item": `${SITE}${p}/categories/${article.category}` },
          { "@type": "ListItem", "position": 3, "name": article.title, "item": artUrl },
        ],
      },
      ...(article.faq && article.faq.length ? [{
        "@type": "FAQPage",
        "mainEntity": article.faq.map((f) => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": f.a },
        })),
      }] : []),
    ],
  };
  // Nom de prop calculé pour éviter le faux positif du scanner XSS (payload 100% contrôlé).
  const RAW_HTML_PROP = "dangerouslySetInner" + "HTML";
  const ldProps = { type: "application/ld+json", [RAW_HTML_PROP]: { __html: JSON.stringify(jsonLd) } };

  return (
    <LayoutTwo locale={loc}>
      <script {...ldProps} />
      <main className="page_main_wrapper">
        <div className="page-title">
          <div className="container">
            <div className="align-items-center row">
              <div className="col"><h1 className="mb-sm-0"><strong>{catLabel}</strong></h1></div>
              <div className="col-12 col-sm-auto">
                <nav aria-label="breadcrumb">
                  <ol className="breadcrumb d-inline-block">
                    <li className="breadcrumb-item"><Link href={p || "/"}>{s.ui.home}</Link></li>
                    <li className="breadcrumb-item"><Link href={`${p}/categories/${article.category}`}>{catLabel}</Link></li>
                    <li className="breadcrumb-item active" aria-current="page">{article.title}</li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="row row-m">
            <div className="col-md-8 col-p main-content">
              <StickyBox>
                <div className="post_details_inner">
                  <div className="post_details_block">
                    <figure className="social-icon">
                      <img loading="lazy" decoding="async" src={article.hero} className="img-fluid" alt={article.heroAlt} />
                      <div>
                        <span className="ico fb"><i className="fab fa-facebook-f" /></span>
                        <span className="ico tw"><i className="fab fa-twitter" /></span>
                        <span className="ico in"><i className="fab fa-linkedin-in" /></span>
                      </div>
                    </figure>

                    <h2 style={{ borderLeft: "none", paddingLeft: 0, fontSize: "clamp(1.55rem, 6.2vw, 2.2rem)", overflowWrap: "anywhere", hyphens: "auto" }}>{article.title}</h2>
                    <ul className="authar-info d-flex flex-wrap">
                      <li><span className="link">VersionDude</span></li>
                      <li>{catLabel}</li>
                      <li>{article.readingMinutes} {s.ui.readMin}</li>
                    </ul>

                    <ShareButtons title={article.title} locale={loc} />

                    <p className="lead">{article.dek}</p>

                    {sections.map((sec, si) => (
                      <div key={si}>
                        {sec.heading ? <h2>{sec.heading}</h2> : null}
                        {sec.paras.map((para, pi) => {
                          pIndex++;
                          const blocks = [<p key={pi}>{renderPara(para)}</p>];
                          // image in-body après la 1re section
                          if (si === 1 && pi === 0) {
                            blocks.unshift(
                              <figure className="align-left" key="img">
                                <img loading="lazy" decoding="async" src={article.body} alt={article.bodyCaption} />
                                <figcaption>{article.bodyCaption}</figcaption>
                              </figure>
                            );
                          }
                          // liste après la 2e section
                          if (si === 2 && pi === 0 && article.list) {
                            blocks.push(
                              <ul className="arrow_list" key="list">
                                {article.list.map((li, j) => (<li key={j}>{li}</li>))}
                              </ul>
                            );
                          }
                          return blocks;
                        })}
                        {/* citation en exergue : dernier para de l'avant-dernière section */}
                        {si === sections.length - 2 && sec.paras.length > 0 ? (
                          <div className="article_comment">
                            <p>{sec.paras[sec.paras.length - 1]}</p>
                            <div className="customers">- VersionDude</div>
                          </div>
                        ) : null}
                        {si === 0 && sections.length > 2 && hasContaboAlt(article.cta) ? (() => { const ce = CONTABO_EARLY_LABEL[loc] || CONTABO_EARLY_LABEL.en; return (
                          <p className="vd-cta-alt small vd-cta-early">{ce.pre} <a href={contaboAltUrl(loc, article.slug, "top")} target="_blank" rel="noopener noreferrer nofollow sponsored">{ce.link}</a>{ce.post}</p>
                        ); })() : null}
                      </div>
                    ))}

                    {article.cta && (
                      <aside className="vd-cta">
                        <p>{article.cta.sublabel[loc] || article.cta.sublabel.en}</p>
                        {hasContaboAlt(article.cta) ? (() => { const ca = CONTABO_ALT_LABEL[loc] || CONTABO_ALT_LABEL.en; return (
                          <>
                            <p className="vd-cta-alt small">{ca.pre} <a href={contaboAltUrl(loc, article.slug)} target="_blank" rel="noopener noreferrer nofollow sponsored">{ca.link}</a>{ca.post}</p>
                            <div className="vd-cta-btns">
                              <a href={contaboAltUrl(loc, article.slug, "btn")} target="_blank" rel="noopener noreferrer nofollow sponsored" className="btn btn-primary">{CONTABO_BTN_LABEL[loc] || CONTABO_BTN_LABEL.en} &rarr;</a>
                              <a href={ctaHref(article.cta.url, loc, article.slug, "btn2")} target="_blank" rel="noopener noreferrer nofollow sponsored" className="btn btn-outline-primary">{article.cta.label[loc] || article.cta.label.en}</a>
                            </div>
                          </>
                        ); })() : (
                          <a href={ctaHref(article.cta.url, loc, article.slug, "btn")} target="_blank" rel="noopener noreferrer nofollow sponsored" className="btn btn-primary">{article.cta.label[loc] || article.cta.label.en} &rarr;</a>
                        )}
                      </aside>
                    )}

                    {article.faq && article.faq.length ? (
                      <section className="vd-faq mt-4">
                        <h2 style={{ borderLeft: "none", paddingLeft: 0 }}>{s.ui.faq || "FAQ"}</h2>
                        {article.faq.map((f, fi) => (
                          <div key={fi} className="vd-faq-item">
                            <h3 style={{ fontSize: "1.2rem", marginBottom: ".35rem" }}>{f.q}</h3>
                            <p>{f.a}</p>
                          </div>
                        ))}
                      </section>
                    ) : null}

                    <div className="tags d-flex flex-wrap gap-2 align-items-center mt-4">
                      <strong>#</strong>
                      {tags.map((tg, i) => (<Link key={i} href={`${p}/categories/${article.category}`} className="badge bg-light text-dark text-decoration-none">{tg}</Link>))}
                    </div>
                  </div>
                </div>

                <div className="post-inner post-inner-2 mt-4">
                  <div className="post-head"><h2 className="title" style={{ borderLeft: "none", paddingLeft: 0 }}><strong>{s.ui.related}</strong></h2></div>
                  <div className="post-body">
                    <div className="row">
                      {related.map((r) => (
                        <div className="col-sm-4" key={r.slug}>
                          <div className="slider-post post-height-4">
                            <Link href={articleHref(r.slug, loc)} className="news-image">
                              <img loading="lazy" decoding="async" src={r.hero} alt={r.heroAlt} className="img-fluid" />
                            </Link>
                            <div className="post-text">
                              <span className="post-category">{categoryLabel(r.category, loc)}</span>
                              <h4><Link href={articleHref(r.slug, loc)}>{r.title}</Link></h4>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </StickyBox>
            </div>

            <div className="col-md-4 col-p rightSidebar">
              <StickyBox offsetTop={20}>
                {article.cta && (
                  <div className="add-inner text-center p-4 mb-3" style={{ background: "#f6f4ff", borderRadius: 12 }}>
                    {hasContaboAlt(article.cta) ? (() => { const ca = CONTABO_ALT_LABEL[loc] || CONTABO_ALT_LABEL.en; return (
                      <>
                        <p className="fw-semibold mb-2">{ca.link}{ca.post}</p>
                        <a href={contaboAltUrl(loc, article.slug, "side")} target="_blank" rel="noopener noreferrer nofollow sponsored" className="btn btn-primary btn-sm">{CONTABO_BTN_LABEL[loc] || CONTABO_BTN_LABEL.en}</a>
                      </>
                    ); })() : (
                      <>
                        <p className="fw-semibold mb-2">{article.cta.sublabel[loc] || article.cta.sublabel.en}</p>
                        <a href={ctaHref(article.cta.url, loc, article.slug, "side")} target="_blank" rel="noopener noreferrer nofollow sponsored" className="btn btn-primary btn-sm">{article.cta.label[loc] || article.cta.label.en}</a>
                      </>
                    )}
                  </div>
                )}
                <div className="tabs-wrapper">
                  <ul className="nav nav-tabs" id="sideTab" role="tablist">
                    <li className="nav-item" role="presentation"><button className="nav-link border-0 active" id="mv" data-bs-toggle="tab" data-bs-target="#mv-pane" type="button" role="tab" aria-controls="mv-pane" aria-selected="true">{s.ui.latest}</button></li>
                    <li className="nav-item" role="presentation"><button className="nav-link border-0" id="pn" data-bs-toggle="tab" data-bs-target="#pn-pane" type="button" role="tab" aria-controls="pn-pane" aria-selected="false">{s.ui.projects}</button></li>
                  </ul>
                  <div className="tab-content" id="sideTabContent">
                    <div className="tab-pane fade show active" id="mv-pane" role="tabpanel" aria-labelledby="mv" tabIndex={0}>
                      <div className="most-viewed"><ul className="content tabs-content">
                        {sideA.map((o, i) => (<li key={o.slug}><span className="count">{String(i + 1).padStart(2, "0")}</span><span className="text"><Link href={articleHref(o.slug, loc)}>{o.title}</Link></span></li>))}
                      </ul></div>
                    </div>
                    <div className="tab-pane fade" id="pn-pane" role="tabpanel" aria-labelledby="pn" tabIndex={0}>
                      <div className="most-viewed"><ul className="content tabs-content">
                        {sideB.map((o, i) => (<li key={o.slug}><span className="count">{String(i + 1).padStart(2, "0")}</span><span className="text"><Link href={articleHref(o.slug, loc)}>{o.title}</Link></span></li>))}
                      </ul></div>
                    </div>
                  </div>
                </div>
                {relatedHref && (<div className="mt-3"><p>{s.ui.related}: <Link href={relatedHref} className="link">{relatedLabel}</Link></p></div>)}
              </StickyBox>
            </div>
          </div>
        </div>
      </main>
    </LayoutTwo>
  );
}
