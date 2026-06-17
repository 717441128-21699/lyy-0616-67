import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import Home from "@/pages/Home";
import ExhibitionList from "@/pages/ExhibitionList";
import ExhibitionDetail from "@/pages/ExhibitionDetail";
import TicketPurchase from "@/pages/TicketPurchase";
import MyTickets from "@/pages/MyTickets";
import TicketDetail from "@/pages/TicketDetail";
import VirtualTour from "@/pages/VirtualTour";
import DigitalGuide from "@/pages/DigitalGuide";
import SurveyPage from "@/pages/SurveyPage";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminLayout from "@/pages/admin/AdminLayout";
import Dashboard from "@/pages/admin/Dashboard";
import ExhibitionManage from "@/pages/admin/ExhibitionManage";
import ExhibitManage from "@/pages/admin/ExhibitManage";
import TicketConfig from "@/pages/admin/TicketConfig";
import VerificationPage from "@/pages/admin/VerificationPage";
import StatisticsPage from "@/pages/admin/StatisticsPage";
import SurveyManage from "@/pages/admin/SurveyManage";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const user = (() => {
    try {
      const raw = localStorage.getItem("adminUser");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

function AdminRoutes() {
  return (
    <ProtectedRoute>
      <AdminLayout>
        <Routes>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="exhibitions" element={<ExhibitionManage />} />
          <Route path="exhibits" element={<ExhibitManage />} />
          <Route path="tickets" element={<TicketConfig />} />
          <Route path="verification" element={<VerificationPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="surveys" element={<SurveyManage />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </AdminLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/exhibitions" element={<ExhibitionList />} />
        <Route path="/exhibition/:id" element={<ExhibitionDetail />} />
        <Route path="/ticket-purchase/:id" element={<TicketPurchase />} />
        <Route path="/my-tickets" element={<MyTickets />} />
        <Route path="/ticket/:id" element={<TicketDetail />} />
        <Route path="/virtual-tour/:id" element={<VirtualTour />} />
        <Route path="/digital-guide/:id/:exhibitId" element={<DigitalGuide />} />
        <Route path="/survey/:id" element={<SurveyPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
