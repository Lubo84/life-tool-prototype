import { Navigate, Route, Routes } from "react-router-dom";
import { AppProvider, useLife } from "./AppContext";
import { AppHeader, CallbackModal, DevMemberSwitch, Toast } from "./components/Chrome";
import { AdviceScreen } from "./screens/AdviceScreen";
import { CustomiseScreen } from "./screens/CustomiseScreen";
import { DetailsScreen } from "./screens/DetailsScreen";
import { RecommendationScreen } from "./screens/RecommendationScreen";
import { ReviewScreen } from "./screens/ReviewScreen";
import { StartScreen } from "./screens/StartScreen";
import { SuccessScreen } from "./screens/SuccessScreen";
import { ProfileScreen } from "./screens/ProfileScreen";

function LifeShell() {
  const { callback, toast } = useLife();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(255,208,0,0.16),transparent_34%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_48%,#eef5fb_100%)] text-hp-dark">
      <AppHeader />
      <main className="mx-auto min-h-[calc(100vh-56px)] w-full max-w-life px-4 pb-28 pt-6 sm:px-6 lg:px-0">
        <Routes>
          <Route path="/" element={<StartScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/recommendation" element={<RecommendationScreen />} />
          <Route path="/customise" element={<CustomiseScreen />} />
          <Route path="/advice" element={<AdviceScreen />} />
          <Route path="/details" element={<DetailsScreen />} />
          <Route path="/review" element={<ReviewScreen />} />
          <Route path="/success" element={<SuccessScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {callback.open ? <CallbackModal /> : null}
      {toast ? <Toast message={toast.message} /> : null}
      <DevMemberSwitch />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <LifeShell />
    </AppProvider>
  );
}
