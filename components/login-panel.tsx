"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoginPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("demo@auctionxi.local");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(nextMode = mode) {
    setError("");
    setLoading(true);

    const response = await fetch(`/api/auth/${nextMode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        ...(nextMode === "register" ? { name } : {})
      })
    });

    const payload = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(payload.error || "Authentication failed.");
      return;
    }

    router.push("/scout");
    router.refresh();
  }

  async function demoLogin() {
    setEmail("demo@auctionxi.local");
    setPassword("demo1234");
    setError("");
    setLoading(true);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "demo@auctionxi.local", password: "demo1234" })
    });
    setLoading(false);

    if (!response.ok) {
      setError("Seed the database first, then use the demo login.");
      return;
    }

    router.push("/scout");
    router.refresh();
  }

  return (
    <section className="glass-panel rounded-lg p-5 md:p-7">
      <div className="flex rounded-md border border-white/10 bg-white/5 p-1">
        <button
          className={`h-11 flex-1 rounded-md text-sm font-black ${mode === "login" ? "bg-white text-auction-navy" : "text-white/58"}`}
          onClick={() => setMode("login")}
          type="button"
        >
          Login
        </button>
        <button
          className={`h-11 flex-1 rounded-md text-sm font-black ${mode === "register" ? "bg-white text-auction-navy" : "text-white/58"}`}
          onClick={() => setMode("register")}
          type="button"
        >
          Register
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        {mode === "register" && (
          <label className="grid gap-2 text-sm font-bold text-white/72">
            Name
            <input
              className="h-12 rounded-md border border-white/10 bg-white/7 px-4 text-white outline-none"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        )}
        <label className="grid gap-2 text-sm font-bold text-white/72">
          Email
          <input
            className="h-12 rounded-md border border-white/10 bg-white/7 px-4 text-white outline-none"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
          />
        </label>
        <label className="grid gap-2 text-sm font-bold text-white/72">
          Password
          <input
            className="h-12 rounded-md border border-white/10 bg-white/7 px-4 text-white outline-none"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
          />
        </label>
      </div>

      {error && <p className="mt-4 rounded-md border border-auction-danger/30 bg-auction-danger/10 p-3 text-sm text-auction-danger">{error}</p>}

      <div className="mt-6 grid gap-3">
        <Button variant="bid" className="w-full" disabled={loading} onClick={() => submit()}>
          {mode === "login" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {mode === "login" ? "Enter auction room" : "Create account"}
        </Button>
        <Button variant="gold" className="w-full" disabled={loading} onClick={demoLogin}>
          <Zap className="h-4 w-4" />
          Continue as demo user
        </Button>
      </div>
    </section>
  );
}
