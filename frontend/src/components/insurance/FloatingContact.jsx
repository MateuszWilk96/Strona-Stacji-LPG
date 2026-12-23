import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { SocialIcon, whatsappUrl } from "../SocialLinks";

function PhoneIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
    </svg>
  );
}

const formatPhone = (phone) => String(phone).replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");

/**
 * Pływające przyciski kontaktu na stronach ubezpieczeń:
 * telefon (rozwija listę numerów agentów) i WhatsApp.
 */
export default function FloatingContact() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);
  const wa = whatsappUrl(settings);
  const phones = [settings.phones?.agent1, settings.phones?.agent2].filter(Boolean);

  if (!wa && !phones.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 print:hidden">
      {open && phones.length > 0 && (
        <div className="flex flex-col items-end gap-2" role="menu" aria-label="Numery telefonów agentów">
          {phones.map((phone) => (
            <a
              key={phone}
              href={`tel:+48${phone}`}
              role="menuitem"
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 font-bold text-emerald-900 shadow-lg ring-1 ring-emerald-200 hover:bg-emerald-50"
            >
              <PhoneIcon className="h-4 w-4" />
              {formatPhone(phone)}
            </a>
          ))}
        </div>
      )}

      {phones.length > 0 && (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Zadzwoń do agenta – pokaż numery"
          className="flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-3 font-bold text-white shadow-lg transition hover:bg-emerald-700"
        >
          <PhoneIcon />
          <span className="hidden sm:inline">{open ? "Zamknij" : "Zadzwoń"}</span>
        </button>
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
