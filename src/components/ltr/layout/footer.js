import Link from "next/link";
import { t } from "@/data/site-i18n";

/* Les deux outils gratuits : semver-range-checker n avait aucun lien depuis l accueil (inconnu de Google au 17/11/2026). */
const TOOL_LABELS = {
  en: ["Semver version comparator", "npm semver range checker"],
  fr: ["Comparateur de versions semver", "Vérificateur de plages semver npm"],
  es: ["Comparador de versiones semver", "Comprobador de rangos semver de npm"],
  de: ["Semver-Versionsvergleich", "npm-Semver-Bereichsprüfer"],
  it: ["Confronto di versioni semver", "Verificatore di intervalli semver npm"],
  pt: ["Comparador de versões semver", "Verificador de intervalos semver npm"],
};
/* Lien vers les mentions legales (LCEN art. 6-III). */
const LEGAL_LABEL = { en: "Legal notice", fr: "Mentions légales", de: "Impressum", es: "Aviso legal", it: "Note legali", pt: "Aviso legal" };

export default function Footer({ locale = "en" }) {
  const s = t(locale);
  const p = locale === "en" ? "" : `/${locale}`;
  return (
    <footer className="bg-dark text-white pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-4">
            <h3 className="text-white">VersionDude</h3>
            <p className="text-white-50">{s.footer.tagline}</p>
          </div>
          <div className="col-md-4 col-6 mb-4">
            <h5 className="text-white mb-3">{s.ui.projects}</h5>
            <ul className="list-unstyled">
              <li><Link href={`${p}/projects/html5-parser`} className="text-white-50">HTML5 Parser</Link></li>
              <li><Link href={`${p}/projects/validator-nu`} className="text-white-50">Validator.nu</Link></li>
              <li><Link href={`${p}/projects/railfrog`} className="text-white-50">Railfrog</Link></li>
              <li><Link href={`${p}/projects/pellet`} className="text-white-50">Pellet</Link></li>
              <li><Link href={`${p}/projects/bersirc`} className="text-white-50">Bersirc</Link></li>
            </ul>
          </div>
          <div className="col-md-4 col-6 mb-4">
            <h5 className="text-white mb-3">{s.nav.articles}</h5>
            <ul className="list-unstyled">
              <li><Link href={`${p}/about`} className="text-white-50">{s.nav.about}</Link></li>
              <li><Link href={`${p}/contact`} className="text-white-50">{s.nav.contact}</Link></li>
              <li><Link href={`${p}/legal`} className="text-white-50">{LEGAL_LABEL[locale] || LEGAL_LABEL.en}</Link></li>
              <li><Link href={`${p}/faq`} className="text-white-50">{s.nav.faq}</Link></li>
              <li><Link href={`${p}/semver-compare`} className="text-white-50">{(TOOL_LABELS[locale] || TOOL_LABELS.en)[0]}</Link></li>
              <li><Link href={`${p}/semver-range-checker`} className="text-white-50">{(TOOL_LABELS[locale] || TOOL_LABELS.en)[1]}</Link></li>
              <li><Link href={`${p}/projects`} className="text-white-50">{s.ui.allProjects}</Link></li>
              <li><a href={`https://wg.vpnsmith.com/?ref=vd-footer-${locale}&utm_source=versiondude&utm_medium=footer`} target="_blank" rel="noopener noreferrer" className="text-white-50">WG Manager</a></li>
            </ul>
          </div>
        </div>
        <hr className="border-secondary" />
        <p className="text-white-50 mb-0 small">© {s.footer.rights}</p>
      </div>
    </footer>
  );
}
