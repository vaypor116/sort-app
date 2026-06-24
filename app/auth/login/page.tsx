"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "var(--bg)" }}>
      <div className="fade-up" style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9, marginBottom: 32 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "var(--saffron)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "white", fontWeight: 900, fontSize: 15 }}>S</span>
          </div>
          <span style={{ fontSize: 18, fontWeight: 900, color: "var(--ink)" }}>SORT</span>
        </div>

        <div style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: 20, padding: 32, boxShadow: "0 10px 40px rgba(0,0,0,0.06)" }}>
          <h1 style={{ fontSize: 22, fontWeight: 900, marginBottom: 6, letterSpacing: "-0.3px" }}>Welcome back</h1>
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 24 }}>Sign in to your SORT account</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
            <input className="input-field" placeholder="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
            <input className="input-field" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          </div>

          {error && (
            <div style={{ padding: "10px 14px", background: "var(--red-pale)", border: "1px solid rgba(192,57,43,0.2)", borderRadius: 10, color: "var(--red)", fontSize: 12, marginBottom: 16 }}>{error}</div>
          )}

          <button className="btn-primary" onClick={handleLogin} disabled={loading || !email || !password} style={{ width: "100%", justifyContent: "center" }}>
            {loading ? <span className="spin" style={{ display: "inline-block" }}>⟳</span> : "Sign in →"}
          </button>

          <p style={{ fontSize: 12, color: "var(--ink-muted)", textAlign: "center", marginTop: 18 }}>
            New to SORT? <Link href="/auth/signup" style={{ color: "var(--saffron)", fontWeight: 600 }}>Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
