import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import AuthScreen from "./components/AuthScreen";
import GameScreen from "./components/GameScreen";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

const queryClient = new QueryClient();

function AppInner() {
  const { identity, isInitializing, loginStatus } = useInternetIdentity();
  const [forceRerender, setForceRerender] = useState(0);

  // After login success, trigger re-render
  useEffect(() => {
    if (loginStatus === "success") {
      setForceRerender((n) => n + 1);
    }
  }, [loginStatus]);

  if (isInitializing) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, oklch(0.22 0.10 285) 0%, oklch(0.10 0.02 285) 70%)",
        }}
      >
        <div
          className="font-display font-black text-4xl"
          style={{
            background: "linear-gradient(135deg, #FFD700, #FF69B4, #A855F7)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Spin & Win
        </div>
      </div>
    );
  }

  const isAuthenticated = !!identity;

  return (
    <div key={forceRerender}>
      {isAuthenticated ? (
        <GameScreen />
      ) : (
        <AuthScreen onAuthSuccess={() => setForceRerender((n) => n + 1)} />
      )}
      <Toaster richColors position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
