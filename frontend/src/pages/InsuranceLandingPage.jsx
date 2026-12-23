import { Link, Navigate, useParams } from "react-router-dom";

import landings, { landingLinks } from "../data/insuranceLandings";
import { useSettings } from "../context/SettingsContext";
import InsuranceLeadForm from "../components/insurance/InsuranceLeadForm";
import PageMeta from "../components/PageMeta";
import JsonLd, { agencySchema, faqSchema } from "../components/JsonLd";
import SocialLinks, { whatsappUrl } from "../components/SocialLinks";

const SITE_URL = "https://twojastrefa.com.pl";

export default function InsuranceLandingPage() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const page = landings[slug];

  if (!page) return <Navigate to="/ubezpieczenia" replace />;

  const wa = whatsappUrl(settings);

  return (
    <div className="page-enter bg-gradient-to-b from-emerald-50 to-white text-slate-900">
      <PageMeta
        title={page.title}
        description={page.description}
        canonical={`${SITE_URL}/ubezpieczenia/${slug}`}
      />
      <JsonLd id="agency" data={agencySchema(settings)} />
      <JsonLd id="faq" data={faqSchema(page.faq)} />

      <section className="insurance-hero px-6 py-20 text-center text-white">
        <div className="container mx-auto">
          <p className="font-bold uppercase tracking-[.25em] text-amber-300">
            {settings.brands.insurance}
          </p>
          <h1 className="mt-4 text-3xl font-black md:text-5xl">{page.heading}</h1>
          <p className="mx-auto mt-5 max-w-3xl text-lg text-emerald-50">{page.lead}</p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="#zapytanie" className="rounded-full bg-amber-400 px-6 py-3 font-bold text-slate-900">
              Poproś o ofertę
            </a>
            <a
              href={`tel:+48${settings.phones.agent1}`}
              className="rounded-full border border-white/70 px-6 py-3 font-bold"
            >
              Zadzwoń: {settings.phones.agent1}
            </a>
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#25D366] px-6 py-3 font-bold text-white"
              >
                Napisz na WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="container mx-auto grid gap-8 px-6 py-14 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold text-emerald-900">Co dla Ciebie zrobimy</h2>
          <ul className="mt-5 space-y-3">
            {page.points.map((point) => (
              <li key={point} className="flex gap-3 rounded-xl bg-white p-4 shadow">
                <span aria-hidden="true" className="font-black text-emerald-700">✓</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-emerald-900">Najczęstsze pytania</h2>
          <div className="mt-5 space-y-3">
            {page.faq.map((item) => (
              <details key={item.q} className="rounded-xl bg-white p-4 shadow">
                <summary className="cursor-pointer font-bold">{item.q}</summary>
                <p className="mt-3 text-slate-700">{item.a}</p>
              </details>
            ))}
          </div>

          <p className="mt-6 text-sm text-slate-600">
            Biuro: {settings.address.full}. Wyceny są przygotowywane indywidualnie – dokładną składkę
            potwierdza agent.
          </p>
        </div>
      </section>

      <section id="zapytanie" className="container mx-auto px-6 pb-10">
        <InsuranceLeadForm source={`landing-${slug}`} />
      </section>

      <section className="container mx-auto px-6 pb-16 text-center">
        <h2 className="text-xl font-bold text-emerald-900">Zobacz też</h2>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link to="/ubezpieczenia" className="rounded-full bg-white px-5 py-2 font-semibold shadow">
            Wszystkie ubezpieczenia
          </Link>
          {landingLinks
            .filter((link) => link.slug !== slug)
            .map((link) => (
              <Link
                key={link.slug}
                to={`/ubezpieczenia/${link.slug}`}
                className="rounded-full bg-white px-5 py-2 font-semibold shadow"
              >
                {link.label}
              </Link>
            ))}
        </div>

        <SocialLinks
          className="mt-8 justify-center"
          withLabels
          linkClassName="rounded-full bg-emerald-800 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
        />
      </section>
    </div>
  );
}
