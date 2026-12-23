import { useSettings } from "../../context/SettingsContext";

/**
 * Pasek z krótką informacją pod górnym paskiem.
 * Treść, link i włączenie ustawia się w panelu /admin → Ustawienia strony → Pasek informacyjny.
 */
export default function InfoBar({ section }) {
  const { settings } = useSettings();
  const bar = settings.infoBar?.[section];

  if (!bar || !bar.enabled || !bar.text) return null;

  const colors =
    section === "insurance"
      ? "bg-amber-300 text-emerald-950"
      : "bg-yellow-300 text-blue-950";

  const external = /^https?:\/\//i.test(bar.linkUrl || "");

  return (
    <div className={`${colors} text-sm font-semibold`} role="region" aria-label="Informacja">
      <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center">
        <span>{bar.text}</span>
        {bar.linkUrl && (
          <a
            href={bar.linkUrl}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            className="underline underline-offset-2 hover:no-underline"
          >
            {bar.linkLabel || "Więcej"}
          </a>
        )}
      </div>
    </div>
  );
}
