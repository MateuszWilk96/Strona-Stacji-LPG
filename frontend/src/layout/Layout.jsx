import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import FloatingContact from "../components/insurance/FloatingContact";
import InfoBar from "../components/layout/InfoBar";
import ChatWidget from "../components/insurance/ChatWidget";

export default function Layout() {
  const { pathname } = useLocation();
  const insurance = pathname === "/ubezpieczenia" || pathname.startsWith("/ubezpieczenia/");

  return (
    <div className="min-h-screen">
      <Header />
      <InfoBar section={insurance ? "insurance" : "station"} />
      <main><Outlet /></main>
      <Footer />
      {insurance && <FloatingContact />}
      {insurance && <ChatWidget />}
    </div>
  );
}
