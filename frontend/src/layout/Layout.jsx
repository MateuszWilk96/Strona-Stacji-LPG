import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import FloatingContact from "../components/insurance/FloatingContact";

export default function Layout() {
  const { pathname } = useLocation();
  const insurance = pathname === "/ubezpieczenia" || pathname.startsWith("/ubezpieczenia/");

  return (
    <div className="min-h-screen">
      <Header />
      <main><Outlet /></main>
      <Footer />
      {insurance && <FloatingContact />}
    </div>
  );
}
