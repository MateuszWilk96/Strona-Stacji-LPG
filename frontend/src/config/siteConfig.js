export const defaultSiteConfig = {
  brands: { station: "Twoja Stacja LPG", insurance: "Twoja Strefa Ubezpieczeń" },
  address: { street: "Podhalańska 25", postalCode: "44-335", city: "Jastrzębie-Zdrój", full: "Podhalańska 25, 44-335 Jastrzębie-Zdrój" },
  phones: { central: "663880881", station: "661880881", agent1: "663887887", agent2: "663886886" },
  emails: { station: "twoja.stacja.lpg@gmail.com", insurance: "twoja.strefa.ubezpieczen.pl@gmail.com", pakersi: "jastrzebiezdrojtwojastrefa@pakersi.pl" },
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61587924527989",
    insuranceFacebook: "https://www.facebook.com/profile.php?id=61594241783813",
    instagram: "https://www.instagram.com/twojastrefaubezpieczenjz/",
    youtube: "https://www.youtube.com/channel/UCAapbKPvsjqRdrvp2Gz-QwQ"
  },
  whatsapp: { number: "48663887887", message: "Dzień dobry, chciałbym/chciałabym zapytać o ubezpieczenie." },
  openingHours: {"mon": "08:00-17:00", "tue": "08:00-17:00", "wed": "08:00-17:00", "thu": "08:00-17:00", "fri": "08:00-17:00", "sat": "08:00-13:00", "sun": ""},
  closedOnPublicHolidays: true,
  specialDays: [],
  chat: { enabled: true },
  infoBar: {"insurance": {"enabled": true, "text": "Porównujemy oferty wielu towarzystw w jednym miejscu • Podhalańska 25, Jastrzębie-Zdrój • 📞 663 887 887 / 663 886 886", "linkUrl": "/ubezpieczenia#kalkulator", "linkLabel": "Zapytaj o ofertę"}, "station": {"enabled": false, "text": "", "linkUrl": "", "linkLabel": ""}},
  lpg: { price: 3.09, priceUpdatedAt: "2026-07-15" },
  trailer: { upTo3h: 20, day: 50 },
  delivery: { enabled: true, price: 20, phone: "661880881" },
  pakersi: { enabled: true, label: "Pakersi — strona punktu", message: "Punkt Pakersi będzie obsługiwany przez zewnętrzny podmiot.", websiteUrl: "" },
  integrations: { googleAppsScriptUrl: "" },
  privacy: { administrator: "Twoja Stacja LPG / Twoja Strefa Ubezpieczeń", contactEmail: "twoja.strefa.ubezpieczen.pl@gmail.com" }
};
export default defaultSiteConfig;
