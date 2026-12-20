import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ThemeProvider } from "./context/ThemeContext";
import DashboardLayout from "./components/layout/DashboardLayout";
import LoadingSpinner from "./components/common/LoadingSpinner";

import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import { AboutPage, ContactPage, PrivacyPage } from "./pages/InfoPages";
import DashboardOverview from "./pages/DashboardOverview";
import MessageScannerPage from "./pages/MessageScannerPage";
import UrlAnalyzerPage from "./pages/UrlAnalyzerPage";
import EmailScannerPage from "./pages/EmailScannerPage";
import AiAssistantPage from "./pages/AiAssistantPage";
import CommunityReportsPage from "./pages/CommunityReportsPage";
import DigitalSafetyScorePage from "./pages/DigitalSafetyScorePage";
import AwarenessQuizPage from "./pages/AwarenessQuizPage";
import ScanHistoryPage from "./pages/ScanHistoryPage";
import SettingsPage from "./pages/SettingsPage";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950 p-6">
        <LoadingSpinner label="Verifying CYBERGUARD session..." />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardOverview />} />
                <Route path="message-scanner" element={<MessageScannerPage />} />
                <Route path="url-analyzer" element={<UrlAnalyzerPage />} />
                <Route path="email-scanner" element={<EmailScannerPage />} />
                <Route path="assistant" element={<AiAssistantPage />} />
                <Route path="community" element={<CommunityReportsPage />} />
                <Route path="safety-score" element={<DigitalSafetyScorePage />} />
                <Route path="quiz" element={<AwarenessQuizPage />} />
                <Route path="history" element={<ScanHistoryPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
