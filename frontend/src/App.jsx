import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import { WalletProvider } from "./context/WalletContext";
import { WalletModal } from "./components/WalletModal";
import { LandingPage } from "./pages/LandingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { SubmitContributionPage } from "./pages/SubmitContributionPage";
import { ContributionsPage } from "./pages/ContributionsPage";
import { ContributionDetailPage } from "./pages/ContributionDetailPage";
import { VerifyPage } from "./pages/VerifyPage";
import { TeamPage } from "./pages/TeamPage";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <WalletProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/contributions/new" element={<SubmitContributionPage />} />
            <Route path="/contributions" element={<ContributionsPage />} />
            <Route path="/contributions/:id" element={<ContributionDetailPage />} />
            <Route path="/verify" element={<VerifyPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <WalletModal />
        </WalletProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
