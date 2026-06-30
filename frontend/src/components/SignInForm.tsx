"use client";

import { useState } from "react";
import { signIn } from "@/lib/auth";

interface Props {
  onSignIn: (username: string, password: string) => Promise<void>;
}

export function SignInForm({ onSignIn }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = signIn(username, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSignIn(result.username, password);
    } catch {
      setError("Invalid username or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--surface)" }}>
      <div
        className="w-full max-w-sm rounded-2xl p-10"
        style={{ background: "var(--surface-strong)", boxShadow: "var(--shadow)" }}
      >
        <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--gray-text)" }}>
          Kanban Studio
        </p>
        <h1 className="font-display text-3xl font-bold mb-8" style={{ color: "var(--navy-dark)" }}>
          Sign in
        </h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label
              htmlFor="username"
              className="block text-sm font-semibold mb-1"
              style={{ color: "var(--navy-dark)" }}
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg px-4 py-2.5 text-sm outline-none"
              style={{
                border: "1.5px solid var(--stroke)",
                background: "var(--surface)",
                color: "var(--navy-dark)",
              }}
              required
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="password"
              className="block text-sm font-semibold mb-1"
              style={{ color: "var(--navy-dark)" }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg px-4 py-2.5 text-sm outline-none"
              style={{
                border: "1.5px solid var(--stroke)",
                background: "var(--surface)",
                color: "var(--navy-dark)",
              }}
              required
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm mb-4 font-medium"
              style={{ color: "#c0392b" }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ background: "var(--primary-blue)" }}
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
