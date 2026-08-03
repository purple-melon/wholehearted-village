import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import { Button } from "../components/ui/Button";
import { TextInput } from "../components/ui/TextInput";

type Mode = "log_in" | "sign_up";

/** Combined login / "join the Village" screen. Sign-up here is step 0 of onboarding (PRD 5.1). */
export function LoginPage(): JSX.Element {
  const { logIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>("sign_up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === "sign_up") {
        await signUp(email, password);
      } else {
        await logIn(email, password);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8">
        <h1 className="mb-1 flex items-baseline gap-2 font-heading text-2xl text-ink">
          WholeHearted Village
          <span className="font-body text-base font-light lowercase text-ink-muted">directory + exchange</span>
        </h1>
        <p className="mb-6 text-sm text-ink-muted">
          {mode === "sign_up"
            ? "Giving Trust a place to live."
            : "Welcome back to the Village."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextInput
            label="Password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="text-sm text-red-700">{error}</p>}

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {mode === "sign_up" ? "Create my account" : "Log in"}
          </Button>
        </form>

        <button
          onClick={() => {
            setMode(mode === "sign_up" ? "log_in" : "sign_up");
            setError(null);
          }}
          className="mt-4 w-full text-center text-sm text-ink-muted hover:text-ink"
        >
          {mode === "sign_up" ? "Already a member? Log in" : "New here? Create an account"}
        </button>
      </div>
    </div>
  );
}
