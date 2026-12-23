"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import posthog from "posthog-js";
import { setOwnerFlag } from "@/lib/analytics";
import { toast } from "@/lib/toast";

const OWNER_EMAIL = "ajibolaakelebe@gmail.com";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<
    "idle" | "signing-in" | "sending-reset" | "reset-sent" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (email.trim().toLowerCase() !== OWNER_EMAIL) {
      setStatus("error");
      setMessage("This admin console is restricted to the site owner.");
      return;
    }

    setStatus("signing-in");
    const supabase = createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Sign-in failures stay inline only — the message renders directly under
      // the button, and a toast on the far side of the screen would be a second
      // copy of something already in the reader's eyeline.
      setStatus("error");
      setMessage(error.message);
    } else if (user) {
      if (
        process.env.NEXT_PUBLIC_POSTHOG_KEY &&
        process.env.NEXT_PUBLIC_POSTHOG_HOST
      ) {
        setOwnerFlag(true);
        posthog.identify(
          user.id,
          user.email ? { email: user.email } : undefined,
        );
      }
      toast.success("Signed in");
      router.push("/admin");
    }
  }

  async function handleForgotPassword() {
    if (email.trim().toLowerCase() !== OWNER_EMAIL) {
      setStatus("error");
      setMessage("Enter the owner email above first.");
      return;
    }

    setStatus("sending-reset");
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/admin/reset-password`,
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      setStatus("reset-sent");
      setMessage("Check your inbox for a link to set your password.");
      toast.success("Reset link sent", {
        description: "Check your inbox for a link to set your password.",
      });
    }
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6 focus:outline-none"
    >
      <div>
        <h1 className="text-[32px] font-semibold leading-[1.05] tracking-[-0.03em]">Admin sign in</h1>
        <p className="mt-1 text-[15px] text-muted">
          Restricted access. Sign in with the owner email and password.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-11 rounded-q border border-line bg-bg px-3 text-[16px] focus:border-muted"
        />
        <input
          type="password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="min-h-11 rounded-q border border-line bg-bg px-3 text-[16px] focus:border-muted"
        />
        <button
          type="submit"
          disabled={status === "signing-in"}
          className="min-h-11 cursor-pointer rounded-q bg-ink px-4 text-[15px] font-medium text-bg disabled:opacity-50"
        >
          {status === "signing-in" ? "Signing in..." : "Sign in"}
        </button>
        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={status === "sending-reset"}
          className="text-[15px] text-muted underline disabled:opacity-50"
        >
          {status === "sending-reset"
            ? "Sending..."
            : "Forgot password / first time signing in?"}
        </button>
        {message && (
          <p
            className={`text-[15px] ${status === "error" ? "text-accent" : "text-muted"}`}
          >
            {message}
          </p>
        )}
      </form>
    </main>
  );
}
