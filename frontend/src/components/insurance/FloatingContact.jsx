import { useSettings } from "../../context/SettingsContext";
import { SocialIcon, whatsappUrl } from "../SocialLinks";

/**
 * Pływające przyciski kontaktu (WhatsApp i telefon) widoczne na stronach ubezpieczeń.
 */
export default function FloatingContact() {
  const { settings } = useSettings();
  const wa = whatsappUrl(settings);
  const phone = settings.phones?.agent1;

  if (!wa && !phone) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 print:hidden">
      {phone && (
        <a
          href={`tel:+48${phone}`}
          aria-label={`Zadzwoń do agenta: ${phone}`}
          className="flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-3 font-bold text-white shadow-lg transition hover:bg-emerald-700"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
          </svg>
          <span className="hidden sm:inline">Zadzwoń</span>
        </a>
      )}

      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          aria-label="Napisz do nas na WhatsApp"
          className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-bold text-white shadow-lg transition hover:brightness-95"
        >
          <SocialIcon name="whatsapp" className="h-6 w-6" />
          <span className="hidden sm:inline">Napisz na WhatsApp</span>
        </a>
      )}
    </div>
  );
}
