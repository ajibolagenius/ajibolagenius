"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 8) {
      setStatus("error");
      setMessage("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setStatus("error");
      setMessage("Passwords don't match.");
      return;
    }

    setStatus("saving");
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      // Toasted rather than shown inline: this navigates immediately, so an
      // inline confirmation would unmount before it could be read.
      toast.success("Password updated");
      router.push("/admin");
    }
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6 focus:outline-none"
    >
      <div>
        <h1 className="text-[32px] font-semibold leading-[1.05] tracking-[-0.03em]">Set your password</h1>
        <p className="mt-1 text-[15px] text-muted">
          Choose a password to sign in to the admin console from now on.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="password"
          required
          minLength={8}
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="min-h-11 rounded-q border border-line bg-bg px-3 text-[16px] focus:border-muted"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Confirm password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="min-h-11 rounded-q border border-line bg-bg px-3 text-[16px] focus:border-muted"
        />
        <button
          type="submit"
          disabled={status === "saving"}
          className="min-h-11 cursor-pointer rounded-q bg-ink px-4 text-[15px] font-medium text-bg disabled:opacity-50"
        >
          {status === "saving" ? "Saving..." : "Save password"}
        </button>
        {message && <p className="text-[15px] text-accent">{message}</p>}
      </form>
    </main>
  );
}
