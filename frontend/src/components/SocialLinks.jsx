import { useSettings } from "../context/SettingsContext";

const ICONS = {
  facebook: (
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" />
  ),
  instagram: (
    <path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 7.5c-.1-1.5-.4-2.8-1.5-3.9S17 2.1 15.5 2C14 2 10 2 8.5 2 7 2.1 5.7 2.4 4.6 3.5S3.1 6 3 7.5C3 9 3 13 3 14.5c.1 1.5.4 2.8 1.5 3.9S7 19.9 8.5 20c1.5.1 5.5.1 7 0 1.5-.1 2.8-.4 3.9-1.5s1.4-2.4 1.5-3.9c.1-1.5.1-5.5 0-7zm-2 9.2a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4A3 3 0 0 1 5 16.7c-.5-1.2-.4-4-.4-5.2s-.1-4.1.4-5.2A3 3 0 0 1 6.7 4.6c1.2-.5 4-.4 5.3-.4s4.1-.1 5.3.4A3 3 0 0 1 19 6.3c.5 1.2.4 4 .4 5.2s.1 4-.4 5.2z" />
  ),
  youtube: (
    <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
  ),
  whatsapp: (
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2z" />
  ),
};

export function SocialIcon({ name, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {ICONS[name]}
    </svg>
  );
}

export function whatsappUrl(settings) {
  const number = String(settings?.whatsapp?.number || "").replace(/\D/g, "");
  if (!number) return "";
  const text = settings?.whatsapp?.message ? `?text=${encodeURIComponent(settings.whatsapp.message)}` : "";
  return `https://wa.me/${number}${text}`;
}

/**
 * Linki do profili agencji ubezpieczeniowej (Facebook, Instagram, YouTube, opcjonalnie WhatsApp).
 * Puste adresy z ustawień są pomijane.
 */
export default function SocialLinks({ className = "", linkClassName = "", withWhatsapp = false, withLabels = false }) {
  const { settings } = useSettings();
  const social = settings.social || {};

  const links = [
    withWhatsapp && { name: "whatsapp", label: "WhatsApp", url: whatsappUrl(settings) },
    { name: "facebook", label: "Facebook", url: social.insuranceFacebook },
    { name: "instagram", label: "Instagram", url: social.instagram },
    { name: "youtube", label: "YouTube", url: social.youtube },
  ].filter((link) => link && link.url);

  if (!links.length) return null;

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {links.map((link) => (
        <a
          key={link.name}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${link.label} – ${settings.brands.insurance}`}
          title={link.label}
          className={`inline-flex items-center gap-2 ${linkClassName}`}
        >
          <SocialIcon name={link.name} />
          {withLabels && <span>{link.label}</span>}
        </a>
      ))}
    </div>
  );
}
