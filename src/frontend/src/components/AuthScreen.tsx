import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const PENDING_USERNAME_KEY = "spinwin_pending_username";

interface Props {
  onAuthSuccess: () => void;
}

export default function AuthScreen({ onAuthSuccess }: Props) {
  const { login, loginStatus } = useInternetIdentity();
  const [username, setUsername] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const isLoggingIn = loginStatus === "logging-in";

  const handleLogin = async () => {
    await login();
    onAuthSuccess();
  };

  const handleRegister = async () => {
    if (!username.trim()) {
      toast.error("Please enter a username");
      return;
    }
    setIsRegistering(true);
    try {
      sessionStorage.setItem(PENDING_USERNAME_KEY, username.trim());
      await login();
      onAuthSuccess();
    } catch {
      sessionStorage.removeItem(PENDING_USERNAME_KEY);
      toast.error("Registration failed. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center p-4"
      style={{
        background:
          "radial-gradient(ellipse at 50% 0%, oklch(0.22 0.10 285) 0%, oklch(0.10 0.02 285) 70%)",
      }}
    >
      {/* Logo */}
      <div className="mb-8 text-center">
        <div
          className="font-display font-black text-5xl mb-1"
          style={{
            background: "linear-gradient(135deg, #FFD700, #FF69B4, #A855F7)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Spin & Win
        </div>
        <p className="text-muted-foreground text-sm font-body">
          Test your luck. Beat the wheel.
        </p>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-sm rounded-2xl p-8"
        style={{
          background: "oklch(0.16 0.03 285)",
          border: "1px solid oklch(0.28 0.06 285)",
          boxShadow: "0 8px 40px oklch(0.10 0.05 285 / 0.8)",
        }}
      >
        {/* Big Login Section */}
        <div className="space-y-4 mb-6">
          <h2
            className="font-display font-black text-3xl text-center mb-2"
            style={{
              background: "linear-gradient(135deg, #FFD700, #FF9500)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Login
          </h2>
          <div className="text-center text-sm text-muted-foreground mb-2">
            Use Internet Identity to securely sign in.
          </div>
          <Button
            data-ocid="auth.login.submit_button"
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full font-display font-black text-xl py-7 rounded-xl"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.82 0.18 85), oklch(0.75 0.20 60))",
              color: "oklch(0.12 0.02 285)",
              boxShadow: "0 4px 20px oklch(0.82 0.18 85 / 0.4)",
            }}
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 my-4">
          <div
            className="flex-1 h-px"
            style={{ background: "oklch(0.28 0.06 285)" }}
          />
          <span className="text-xs text-muted-foreground font-body">or</span>
          <div
            className="flex-1 h-px"
            style={{ background: "oklch(0.28 0.06 285)" }}
          />
        </div>

        {/* Small Register Section */}
        {!showRegister ? (
          <div className="text-center">
            <span className="text-xs text-muted-foreground font-body">
              New here?{" "}
            </span>
            <button
              type="button"
              data-ocid="auth.register.tab"
              onClick={() => setShowRegister(true)}
              className="text-xs font-bold underline underline-offset-2 cursor-pointer"
              style={{ color: "oklch(0.75 0.22 310)" }}
            >
              Register
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <h3
              className="font-display font-bold text-sm text-center"
              style={{ color: "oklch(0.75 0.22 310)" }}
            >
              Create Account
            </h3>
            <div>
              <Label
                htmlFor="username"
                className="text-foreground font-body mb-1 block text-xs"
              >
                Username
              </Label>
              <Input
                data-ocid="auth.username.input"
                id="username"
                placeholder="Your display name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-secondary border-border text-foreground text-sm py-2 h-9"
              />
            </div>
            <Button
              data-ocid="auth.register.submit_button"
              onClick={handleRegister}
              disabled={isRegistering || isLoggingIn}
              className="w-full font-display font-bold text-sm py-2 h-9 rounded-lg"
              style={{
                background: "oklch(0.75 0.22 310)",
                color: "oklch(0.12 0.02 285)",
              }}
            >
              {isRegistering ? (
                <>
                  <Loader2 className="mr-2 h-3 w-3 animate-spin" /> Creating
                  account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
            <button
              type="button"
              onClick={() => setShowRegister(false)}
              className="w-full text-xs text-muted-foreground text-center cursor-pointer hover:text-foreground transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Hidden markers */}
      <input data-ocid="auth.login.input" type="hidden" />
      <input data-ocid="auth.password.input" type="hidden" />
    </div>
  );
}
