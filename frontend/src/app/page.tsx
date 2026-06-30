"use client";

import { useState } from "react";
import { KanbanBoard } from "@/components/KanbanBoard";
import { SignInForm } from "@/components/SignInForm";
import type { AuthState } from "@/lib/auth";
import { signOut } from "@/lib/auth";
import { login } from "@/lib/api";

export default function Home() {
  const [auth, setAuth] = useState<AuthState>({ status: "signed-out" });

  async function handleSignIn(username: string, password: string): Promise<void> {
    const { user_id } = await login(username, password);
    setAuth({ status: "signed-in", username, userId: user_id });
  }

  if (auth.status === "signed-out") {
    return <SignInForm onSignIn={handleSignIn} />;
  }

  return (
    <div>
      <div
        className="flex items-center justify-end px-6 py-2 gap-3"
        style={{ background: "var(--surface-strong)", borderBottom: "1px solid var(--stroke)" }}
      >
        <span className="text-sm" style={{ color: "var(--gray-text)" }}>
          {auth.username}
        </span>
        <button
          onClick={() => setAuth(signOut())}
          className="text-sm font-semibold px-4 py-1.5 rounded-lg transition-opacity hover:opacity-80"
          style={{ color: "var(--primary-blue)", border: "1.5px solid var(--primary-blue)" }}
        >
          Log out
        </button>
      </div>
      <KanbanBoard userId={auth.userId} />
    </div>
  );
}
