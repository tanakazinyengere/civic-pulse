import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { GhostGuideProvider } from "@/components/GhostGuide";
import CookieConsent from "@/components/CookieConsent";
import CivieChat from "@/components/CivieChat";
import GhostGuide from "@/components/GhostGuide";
import ProtectedRoute from "@/components/ProtectedRoute";
import SplashScreen from "@/components/SplashScreen";
import OnboardingSlides from "@/components/OnboardingSlides";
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
import PartnerApply from "./pages/PartnerApply.tsx";
import AmbassadorApply from "./pages/AmbassadorApply.tsx";
import Organisations from "./pages/Organisations.tsx";
import OrganisationNew from "./pages/OrganisationNew.tsx";
import OrganisationProfile from "./pages/OrganisationProfile.tsx";
import Campaigns from "./pages/Campaigns.tsx";
import CampaignDetail from "./pages/CampaignDetail.tsx";
import Events from "./pages/Events.tsx";
import EventDetail from "./pages/EventDetail.tsx";
import OfficerApply from "./pages/OfficerApply.tsx";
import OfficerInsights from "./pages/OfficerInsights.tsx";
import OfficerWorkspace from "./pages/OfficerWorkspace.tsx";
import DownloadPage from "./pages/DownloadPage.tsx";

const queryClient = new QueryClient();

const ONBOARDING_KEY = "civicpulse_onboarding_done";
const SPLASH_KEY = "civicpulse_splash_seen";

type BootPhase = "splash" | "onboarding" | "ready";

const getInitialPhase = (): BootPhase => {
  if (typeof window === "undefined") return "ready";
  const onboardingDone = localStorage.getItem(ONBOARDING_KEY) === "true";
  const splashSeen = sessionStorage.getItem(SPLASH_KEY) === "true";
  if (!onboardingDone) return "splash";
  return splashSeen ? "ready" : "splash";
};

const FirstLaunchGate = ({ children }: { children: React.ReactNode }) => {
  const [phase, setPhase] = useState<BootPhase>(getInitialPhase);

  useEffect(() => {
    if (phase !== "splash") return;
    const timer = setTimeout(() => {
      sessionStorage.setItem(SPLASH_KEY, "true");
      const onboardingDone = localStorage.getItem(ONBOARDING_KEY) === "true";
      setPhase(onboardingDone ? "ready" : "onboarding");
    }, 1750);
    return () => clearTimeout(timer);
  }, [phase]);

  const finishOnboarding = () => {
    localStorage.setItem(ONBOARDING_KEY, "true");
    sessionStorage.setItem(SPLASH_KEY, "true");
    setPhase("ready");
  };

  return (
    <>
      <AnimatePresence>
        {phase === "splash" && <SplashScreen key="splash" />}
        {phase === "onboarding" && <OnboardingSlides key="onboarding" onDone={finishOnboarding} />}
      </AnimatePresence>
      {phase === "ready" && children}
    </>
  );
};

const ChatGate = () => {
  const { pathname } = useLocation();
  // Civie belongs on Home and the Help centre, not on every screen.
  if (pathname !== '/dashboard' && pathname !== '/faq') return null;
  return <CivieChat />;
};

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
                <FirstLaunchGate>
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
                    <Route path="/partners/apply" element={<PartnerApply />} />
                    <Route path="/ambassadors" element={<AmbassadorApply />} />
                    <Route path="/organisations" element={<Organisations />} />
                    <Route path="/organisations/new" element={<OrganisationNew />} />
                    <Route path="/organisations/:handle" element={<OrganisationProfile />} />
                    <Route path="/campaigns" element={<Campaigns />} />
                    <Route path="/campaigns/:id" element={<CampaignDetail />} />
                    <Route path="/events" element={<Events />} />
                    <Route path="/events/:id" element={<EventDetail />} />
                    <Route path="/officers" element={<OfficerWorkspace />} />
                    <Route path="/officers/insights" element={<OfficerInsights />} />
                    <Route path="/officers/apply" element={<OfficerApply />} />
                    <Route path="/download" element={<DownloadPage />} />
                    <Route path="/profile" element={<ProtectedRoute><ProfileEditor /></ProtectedRoute>} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                  <ChatGate />
                  <CookieConsent />
                </FirstLaunchGate>
              </GhostGuideProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </LanguageProvider>
  </ThemeProvider>
);

export default App;
