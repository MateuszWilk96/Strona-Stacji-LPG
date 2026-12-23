
import { useState } from "react";

import companies from "../data/insuranceCompanies";
import { useSettings } from "../context/SettingsContext";

import InsuranceCalculator from "../components/insurance/InsuranceCalculator";
import InsuranceLeadForm from "../components/insurance/InsuranceLeadForm";
import OcPromotion from "../components/OcPromotion";
import InsuranceVideos from "../components/insurance/InsuranceVideos";
import PageMeta from "../components/PageMeta";
import SocialLinks, { whatsappUrl } from "../components/SocialLinks";
import { Link } from "react-router-dom";
import { landingLinks } from "../data/insuranceLandings";

export default function InsurancePage() {
  const { settings } = useSettings();

  const [request, setRequest] = useState({
    vehicleData: null,
    estimates: null,
  });

  return (
    <div className="page-enter bg-gradient-to-b from-emerald-50 to-white text-slate-900">
      <PageMeta
        title="Twoja Strefa Ubezpieczeń – multiagencja ubezpieczeniowa Jastrzębie-Zdrój"
        description="Multiagencja ubezpieczeniowa w Jastrzębiu-Zdroju: OC i AC, dom, życie, firma, rolne, podróże. Porównujemy oferty wielu towarzystw. Podhalańska 25, tel. 663 887 887."
        canonical="https://twojastrefa.com.pl/ubezpieczenia"
      />
      {/* Nagłówek strony */}
      <section className="insurance-hero px-6 py-24 text-center text-white">
        <div className="container mx-auto">
          <p className="font-bold uppercase tracking-[.25em] text-amber-300">
            Multiagencja ubezpieczeniowa
          </p>

          <h1 className="mt-4 text-4xl font-black md:text-6xl">
            {settings.brands.insurance}
          </h1>

          <p className="mx-auto mt-5 max-w-3xl text-lg text-emerald-50">
            Porównujemy rozwiązania wielu towarzystw.
            Ubezpieczenia komunikacyjne, domu, życia,
            firmy, rolne oraz assistance.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href="#kalkulator"
              className="rounded-full bg-amber-400 px-6 py-3 font-bold text-slate-900"
            >
              Sprawdź orientacyjną cenę
            </a>

            <a
              href={`tel:+48${settings.phones.agent1}`}
              className="rounded-full border border-white/70 px-6 py-3 font-bold"
            >
              Zadzwoń do agenta
            </a>

            {whatsappUrl(settings) && (
              <a
                href={whatsappUrl(settings)}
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

      {/* Oferta ubezpieczeń */}
      <section
        id="oferta"
        className="container mx-auto px-6 py-16"
      >
        <h2 className="text-center text-3xl font-bold text-emerald-900">
          Zakres ubezpieczeń
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "OC i AC",
            "Dom i mieszkanie",
            "Życie i zdrowie",
            "Firma",
            "Rolne",
            "Assistance",
            "Podróżne",
            "NNW",
          ].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-emerald-100 bg-white p-6 text-center font-bold shadow"
            >
              {item}
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {landingLinks.map((link) => (
            <Link
              key={link.slug}
              to={`/ubezpieczenia/${link.slug}`}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2 font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              {link.label} – więcej informacji
            </Link>
          ))}
        </div>

        <h2 className="mt-16 text-center text-3xl font-bold text-emerald-900">
          Współpracujemy z
        </h2>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {companies.map((company) => (
            <span
              key={company}
              className="rounded-full bg-white px-5 py-3 font-semibold shadow"
            >
              {company}
            </span>
          ))}
        </div>
      </section>

      {/* Filmy o ubezpieczeniach */}
      <InsuranceVideos />

      {/* Promocja LPG + ubezpieczenia */}
      <OcPromotion />

      {/* Kalkulator i formularz */}
      <section
        id="kalkulator"
        className="container mx-auto px-6 pb-16"
      >
        <InsuranceCalculator
          onRequest={(vehicleData, estimates) =>
            setRequest({ vehicleData, estimates })
          }
        />

        <InsuranceLeadForm
          vehicleData={request.vehicleData}
          estimates={request.estimates}
        />

        {/* Kontakt */}
        <div
          id="kontakt"
          className="mt-12 grid gap-6 rounded-3xl bg-emerald-900 p-8 text-white md:grid-cols-2"
        >
          <div>
            <h2 className="text-3xl font-bold">
              Kontakt z agentami
            </h2>

            <p className="mt-4">
              Agent 1:{" "}
              <a
                href={`tel:+48${settings.phones.agent1}`}
                className="font-bold"
              >
                {settings.phones.agent1}
              </a>
            </p>

            <p>
              Agent 2:{" "}
              <a
                href={`tel:+48${settings.phones.agent2}`}
                className="font-bold"
              >
                {settings.phones.agent2}
              </a>
            </p>

            <p className="mt-3 break-words">
              <a href={`mailto:${settings.emails.insurance}`}>
                {settings.emails.insurance}
              </a>
            </p>

            {whatsappUrl(settings) && (
              <p className="mt-3">
                WhatsApp:{" "}
                <a href={whatsappUrl(settings)} target="_blank" rel="noreferrer" className="font-bold">
                  {settings.phones.agent1}
                </a>
              </p>
            )}

            <SocialLinks
              className="mt-5"
              withLabels
              linkClassName="rounded-full bg-white/10 px-4 py-2 font-semibold hover:bg-white/20"
            />
          </div>

          <div>
            <h3 className="text-xl font-bold">
              Adres biura
            </h3>

            <p className="mt-4">
              {settings.address.full}
            </p>

            <p className="mt-4 text-emerald-100">
              Wyceny orientacyjne na stronie nie są ofertą
              handlową. Dokładna składka zależy od danych
              taryfikacyjnych i zostanie potwierdzona
              przez agenta.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
