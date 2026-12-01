import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/login";
import RegisterPage from "./pages/register";
import HomePage from "./pages/home";
import BuyPage from "./pages/buy";
import RentPage from "./pages/rent";
import CarDetailsPage from "./pages/details";
import CheckoutPage from "./pages/checkout";
import OfferPage from "./pages/offer";
import PurchasesPage from "./pages/purchases";
import InsurancePage from "./pages/insurance";
import ServicePage from "./pages/service";
import StaffDashboardPage from "./pages/staffDashboard";
import AdminDashboardPage from "./pages/adminDashboard";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/rent" element={<RentPage />} />
        <Route path="/buy" element={<BuyPage />} />
        <Route path="/my-purchases" element={<PurchasesPage />} />
        <Route path="/insurance" element={<InsurancePage />} />
        <Route path="/service" element={<ServicePage />} />
        <Route path="/staff-dashboard" element={<StaffDashboardPage />} />
        <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
        <Route path="/details/:id" element={<CarDetailsPage />} />
        <Route path="/checkout/:id" element={<CheckoutPage />} />
        <Route path="/offer/:id" element={<OfferPage />} />
        
         
      </Routes>
    </BrowserRouter>
  );
}

export default App;