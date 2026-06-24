"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { skillsList } from "@/lib/types";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState(1);
  const [userType, setUserType] = useState<"skill" | "seller" | "brand">("skill");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", skill: "", instagram: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async () => {
    setLoading(true);
    setError("");

    const { error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          phone: form.phone,
          user_type: userType,
          primary_skill: form.skill || null,
          instagram: form.instagram || null,
        },
      },
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  const typeConfig = {
    skill: { label: "Skill Provider", emoji: "🎨" },
    seller: { label: "Seller / Business", emoji: "🏪" },
    brand: { label: "Brand", emoji: "📣" },
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "var(--bg)" }}>
      <div className="fade-up" style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9, marginBottom: 32 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "var(--saffron)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "white", fontWeight: 900, fontSize: 15 }}>S</span>
          </div>
          <span style={{ fontSize: 18, fontWeight: 900, color: "var(--ink)" }}>SORT</span>
        </div>

        <div style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: 20, padding: 32, boxShadow: "0 10px 40px rgba(0,0,0,0.06)" }}>

          {step === 1 && (
            <>
              <h1 style={{ fontSize: 22, fontWeight: 900, marginBottom: 6, letterSpacing: "-0.3px" }}>Join SORT</h1>
              <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 24 }}>Which best describes you?</p>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
                {(Object.keys(typeConfig) as Array<keyof typeof typeConfig>).map(t => (
                  <button key={t} onClick={() => setUserType(t)} style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "14px 16px",
                    borderRadius: 12, cursor: "pointer", textAlign: "left",
                    border: `1.5px solid ${userType === t ? "var(--saffron)" : "var(--border)"}`,
                    background: userType === t ? "var(--saffron-pale)" : "var(--bg)",
                  }}>
                    <span style={{ fontSize: 20 }}>{typeConfig[t].emoji}</span>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{typeConfig[t].label}</span>
                  </button>
                ))}
              </div>

              <button className="btn-primary" onClick={() => setStep(2)} style={{ width: "100%", justifyContent: "center" }}>
                Continue →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button onClick={() => setStep(1)} style={{ background: "none", border: "none", color: "var(--ink-muted)", fontSize: 13, cursor: "pointer", marginBottom: 16, padding: 0 }}>← Back</button>
              <h1 style={{ fontSize: 22, fontWeight: 900, marginBottom: 6, letterSpacing: "-0.3px" }}>Create your account</h1>
              <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 24 }}>Joining as a {typeConfig[userType].label}</p>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                <input className="input-field" placeholder="Full name" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
                <input className="input-field" placeholder="Email address" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                <input className="input-field" placeholder="Phone (WhatsApp)" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                <input className="input-field" placeholder="Password (min 6 characters)" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />

                {userType === "skill" && (
                  <select className="input-field" value={form.skill} onChange={e => setForm({ ...form, skill: e.target.value })} style={{ cursor: "pointer" }}>
                    <option value="">Your primary skill</option>
                    {skillsList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                )}

                <input className="input-field" placeholder="Instagram handle (optional)" value={form.instagram} onChange={e => setForm({ ...form, instagram: e.target.value })} />
              </div>

              {error && (
                <div style={{ padding: "10px 14px", background: "var(--red-pale)", border: "1px solid rgba(192,57,43,0.2)", borderRadius: 10, color: "var(--red)", fontSize: 12, marginBottom: 16 }}>{error}</div>
              )}

              <button className="btn-primary" onClick={handleSignup} disabled={loading || !form.fullName || !form.email || form.password.length < 6} style={{ width: "100%", justifyContent: "center" }}>
                {loading ? <span className="spin" style={{ display: "inline-block" }}>⟳</span> : "Create account →"}
              </button>
            </>
          )}

          <p style={{ fontSize: 12, color: "var(--ink-muted)", textAlign: "center", marginTop: 18 }}>
            Already have an account? <Link href="/auth/login" style={{ color: "var(--saffron)", fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
