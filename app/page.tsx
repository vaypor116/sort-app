import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile = null;
  if (user) {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    profile = data;
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar profile={profile} />

      <section style={{ padding: "100px 28px", textAlign: "center" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div className="fade-up" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--saffron-pale)", border: "1px solid rgba(232,130,12,0.2)", borderRadius: 100, padding: "6px 16px", marginBottom: 32 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--saffron)" }} />
            <span className="font-mono" style={{ fontSize: 11, color: "var(--saffron)" }}>The real marketplace is live</span>
          </div>

          <h1 className="fade-up" style={{ fontSize: "clamp(40px, 6vw, 68px)", fontWeight: 900, lineHeight: 1.0, letterSpacing: "-3px", marginBottom: 24 }}>
            The world accepts<br />more than money.
          </h1>

          <p className="fade-up" style={{ fontSize: 17, color: "var(--ink-mid)", lineHeight: 1.7, maxWidth: 460, margin: "0 auto 40px" }}>
            Trade your skill for what you need. Browse real offers, apply with your real profile, build your real SORT Score.
          </p>

          <div className="fade-up" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/marketplace" className="btn-primary" style={{ padding: "14px 32px", fontSize: 15, textDecoration: "none" }}>
              Browse the marketplace →
            </Link>
            {!profile && (
              <Link href="/auth/signup" className="btn-outline" style={{ padding: "13px 28px", fontSize: 15, textDecoration: "none" }}>
                Create your account
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
