import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { GhostGuideProvider } from "@/components/GhostGuide";
import CookieConsent from "@/components/CookieConsent";
import CivieChat from "@/components/CivieChat";
import ConfettiWelcome from "@/components/ConfettiWelcome";
import GhostGuide from "@/components/GhostGuide";
import ProtectedRoute from "@/components/ProtectedRoute";
import Landing from "./pages/Landing.tsx";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import Pricing from "./pages/Pricing.tsx";
import CivicDashboard from "./pages/CivicDashboard.tsx";
import NotFound from "./pages/NotFound.tsx";
import FAQ from "./pages/FAQ.tsx";
import Contact from "./pages/Contact.tsx";
import Privacy from "./pages/Privacy.tsx";
import Terms from "./pages/Terms.tsx";
import Sponsors from "./pages/Sponsors.tsx";
import SponsorForm from "./pages/SponsorForm.tsx";
import ProfileEditor from "./pages/ProfileEditor.tsx";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider>
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <GhostGuideProvider>
                <ConfettiWelcome />
                <GhostGuide />
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/dashboard" element={<Index />} />
                  <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/civic-level" element={<CivicDashboard />} />
                  <Route path="/faq" element={<FAQ />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/sponsors" element={<Sponsors />} />
                  <Route path="/sponsor-form" element={<ProtectedRoute><SponsorForm /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><ProfileEditor /></ProtectedRoute>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <CivieChat />
                <CookieConsent />
              </GhostGuideProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </LanguageProvider>
  </ThemeProvider>
);

export default App;
