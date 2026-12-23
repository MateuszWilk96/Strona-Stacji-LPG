import { useEffect } from "react";

/**
 * Dane strukturalne schema.org (JSON-LD) dla Google – np. dane agencji czy FAQ.
 * Każdy blok ma własny id, więc przy zmianie podstrony jest podmieniany, a nie dublowany.
 */
export default function JsonLd({ id, data }) {
  const json = JSON.stringify(data);

  useEffect(() => {
    const elementId = `jsonld-${id}`;
    let script = document.getElementById(elementId);

    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = elementId;
      document.head.appendChild(script);
    }

    script.textContent = json;
    return () => script.remove();
  }, [id, json]);

  return null;
}

/** Dane agencji (InsuranceAgency) na podstawie ustawień strony. */
export function agencySchema(settings) {
  const social = settings.social || {};
  const phones = [settings.phones?.agent1, settings.phones?.agent2].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "InsuranceAgency",
    "@id": "https://twojastrefa.com.pl/ubezpieczenia#agencja",
    name: settings.brands?.insurance,
    url: "https://twojastrefa.com.pl/ubezpieczenia",
    email: settings.emails?.insurance,
    telephone: phones.map((phone) => `+48 ${phone.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3")}`),
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address?.street,
      postalCode: settings.address?.postalCode,
      addressLocality: settings.address?.city,
      addressCountry: "PL",
    },
    areaServed: settings.address?.city,
    sameAs: [social.insuranceFacebook, social.instagram, social.youtube].filter(Boolean),
  };
}

/** FAQ (FAQPage) z listy pytań i odpowiedzi. */
export function faqSchema(faq) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
