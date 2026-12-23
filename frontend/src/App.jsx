
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./layout/Layout";
import LpgPage from "./pages/LpgPage";
import InsurancePage from "./pages/InsurancePage";
import InsuranceLandingPage from "./pages/InsuranceLandingPage";
import VehicleScanPage from "../VehicleScanPage";
import VehiclePrivacyPage from "../VehiclePrivacyPage";
import RouteFavicon from "./components/RouteFavicon";
import PageViewTracker from "./components/PageViewTracker";

export default function App() {
  return (
    <BrowserRouter>
  <RouteFavicon />
  <PageViewTracker />
  <Routes>
        <Route element={<Layout />}>
          <Route index element={<LpgPage />} />
          <Route path="ubezpieczenia" element={<InsurancePage />} />
          <Route path="ubezpieczenia/:slug" element={<InsuranceLandingPage />} />
          <Route path="odczyt-pojazdu" element={<VehicleScanPage />} />
          <Route path="polityka-prywatnosci" element={<VehiclePrivacyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
