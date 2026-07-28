import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { AppShell } from "./components/layout/AppShell";
import { LoginPage } from "./pages/LoginPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { DirectoryPage } from "./pages/DirectoryPage";
import { OffersBoardPage } from "./pages/OffersBoardPage";
import { MemberProfilePage } from "./pages/MemberProfilePage";
import { MyVillagePage } from "./pages/MyVillagePage";
import { MembershipPage } from "./pages/MembershipPage";

function LoadingScreen(): JSX.Element {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas font-body text-ink-muted">
      Loading…
    </div>
  );
}

/**
 * The whole app has three top-level states (see AuthContext): signed out,
 * mid-onboarding, or fully signed in. Rather than guarding each route
 * individually, we pick the right route tree once here — simpler to
 * follow, and it's impossible to land on a page that doesn't match the
 * current auth state.
 */
export default function App(): JSX.Element {
  const { status } = useAuth();

  if (status === "loading") {
    return <LoadingScreen />;
  }

  if (status === "signed_out") {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  if (status === "needs_onboarding") {
    return (
      <Routes>
        <Route path="*" element={<OnboardingPage />} />
      </Routes>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/directory" element={<DirectoryPage />} />
        <Route path="/offers" element={<OffersBoardPage />} />
        <Route path="/member/:id" element={<MemberProfilePage />} />
        <Route path="/my-village" element={<MyVillagePage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="*" element={<Navigate to="/directory" replace />} />
      </Routes>
    </AppShell>
  );
}
