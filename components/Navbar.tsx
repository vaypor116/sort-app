"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/lib/types";

interface Props { profile: Profile | null; }

export default function Navbar({ profile }: Props) {
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(250,247,242,0.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/marketplace" style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none" }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--saffron)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "white", fontWeight: 900, fontSize: 14 }}>S</span>
          </div>
          <span style={{ fontSize: 16, fontWeight: 900, color: "var(--ink)" }}>SORT</span>
        </Link>

        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <Link href="/marketplace" style={{ color: "var(--ink-mid)", fontSize: 13, textDecoration: "none", padding: "8px 14px", fontWeight: 500 }}>Marketplace</Link>
          {profile && <Link href="/dashboard" style={{ color: "var(--ink-mid)", fontSize: 13, textDecoration: "none", padding: "8px 14px", fontWeight: 500 }}>Dashboard</Link>}
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {profile ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--saffron-pale)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "var(--saffron)" }}>
                  {profile.full_name?.charAt(0).toUpperCase()}
                </div>
                <span className="font-mono" style={{ fontSize: 11, color: "var(--ink-muted)" }}>Score: {profile.sort_score}</span>
              </div>
              <button onClick={handleSignOut} style={{ background: "none", border: "1px solid var(--border)", color: "var(--ink-mid)", padding: "7px 14px", borderRadius: 100, cursor: "pointer", fontSize: 12, fontFamily: "Cabinet Grotesk" }}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" style={{ color: "var(--ink-mid)", fontSize: 13, textDecoration: "none", padding: "8px 14px" }}>Sign in</Link>
              <Link href="/auth/signup" className="btn-primary" style={{ padding: "8px 18px", fontSize: 13, textDecoration: "none" }}>Join SORT →</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
