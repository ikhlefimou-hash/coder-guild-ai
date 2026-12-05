import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { I18nProvider } from "@/lib/i18n";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import Settings from "@/pages/Settings.tsx";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import ForgotPassword from "./pages/ForgotPassword.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import NewService from "./pages/NewService.tsx";
import ServiceDetail from "./pages/ServiceDetail.tsx";
import Services from "./pages/Services.tsx";
import Groups from "./pages/Groups.tsx";
import GroupDetail from "./pages/GroupDetail.tsx";
import Profile from "./pages/Profile.tsx";
import PublicProfile from "./pages/PublicProfile.tsx";
import AiChat from "./pages/AiChat.tsx";
import Teachers from "./pages/Teachers.tsx";
import CodeLab from "./pages/CodeLab.tsx";
import Lessons from "./pages/Lessons.tsx";
import Ideas from "./pages/Ideas.tsx";
import Messages from "./pages/Messages.tsx";
import NotFound from "./pages/NotFound.tsx";
import OAuthConsent from "./pages/OAuthConsent";
import GitHubReturn from "./pages/GitHubReturn";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" storageKey="theme" enableSystem disableTransitionOnChange>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <I18nProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
            <Route path="/oauth/github/return" element={<ProtectedRoute><GitHubReturn /></ProtectedRoute>} />
            <Route path="/home" element={<Index />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Unified dashboard with sidebar */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="ai" element={<AiChat />} />
              <Route path="groups" element={<Groups />} />
              <Route path="groups/:id" element={<GroupDetail />} />
              <Route path="lab" element={<CodeLab />} />
              <Route path="lessons" element={<Lessons />} />
              <Route path="ideas" element={<Ideas />} />
              <Route path="projects" element={<Services />} />
              <Route path="projects/new" element={<NewService />} />
              <Route path="projects/:id" element={<ServiceDetail />} />
              <Route path="teachers" element={<Teachers />} />
              <Route path="programmers" element={<Navigate to="/dashboard/teachers" replace />} />
              <Route path="messages" element={<Messages />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Legacy / standalone protected pages (kept for compatibility) */}
            <Route
              path="/services/new"
              element={<ProtectedRoute><Navigate to="/dashboard/projects/new" replace /></ProtectedRoute>}
            />
            <Route path="/services/:id" element={<Navigate to="/dashboard/projects" replace />} />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Profile />} />
            </Route>
            <Route
              path="/users/:id"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<PublicProfile />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
      </I18nProvider>
    </TooltipProvider>
  </QueryClientProvider>
  </ThemeProvider>
);

export default App;
