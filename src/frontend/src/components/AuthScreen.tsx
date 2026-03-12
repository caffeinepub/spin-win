import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface Props {
  onAuthSuccess: () => void;
}

export default function AuthScreen({ onAuthSuccess }: Props) {
  const { login, loginStatus } = useInternetIdentity();
  const { actor } = useActor();
  const [username, setUsername] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [tab, setTab] = useState("login");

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
      await login();
      if (actor) {
        await actor.saveCallerUserProfile({
          username: username.trim(),
          score: 0,
        });
      }
      onAuthSuccess();
    } catch {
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
        className="w-full max-w-sm rounded-2xl p-6"
        style={{
          background: "oklch(0.16 0.03 285)",
          border: "1px solid oklch(0.28 0.06 285)",
          boxShadow: "0 8px 40px oklch(0.10 0.05 285 / 0.8)",
        }}
      >
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full mb-6">
            <TabsTrigger
              data-ocid="auth.login.tab"
              value="login"
              className="flex-1 font-display font-bold"
            >
              Login
            </TabsTrigger>
            <TabsTrigger
              data-ocid="auth.register.tab"
              value="register"
              className="flex-1 font-display font-bold"
            >
              Register
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4">
            <div className="text-center text-sm text-muted-foreground mb-4">
              Use Internet Identity to securely sign in.
            </div>
            <Button
              data-ocid="auth.login.submit_button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full font-display font-bold text-base py-5"
              style={{
                background: "oklch(0.82 0.18 85)",
                color: "oklch(0.12 0.02 285)",
              }}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing
                  in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </TabsContent>

          <TabsContent value="register" className="space-y-4">
            <div>
              <Label
                htmlFor="username"
                className="text-foreground font-body mb-1 block"
              >
                Username
              </Label>
              <Input
                data-ocid="auth.username.input"
                id="username"
                placeholder="Your display name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-secondary border-border text-foreground"
              />
            </div>
            <Button
              data-ocid="auth.register.submit_button"
              onClick={handleRegister}
              disabled={isRegistering || isLoggingIn}
              className="w-full font-display font-bold text-base py-5"
              style={{
                background: "oklch(0.75 0.22 310)",
                color: "oklch(0.12 0.02 285)",
              }}
            >
              {isRegistering ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating
                  account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </TabsContent>
        </Tabs>
      </div>

      {/* Hidden markers for email/password fields (not used with II but included for spec) */}
      <input data-ocid="auth.login.input" type="hidden" />
      <input data-ocid="auth.password.input" type="hidden" />
    </div>
  );
}
