"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Offer, Application, Profile } from "@/lib/types";

interface Props {
  profile: Profile;
  myOffers: Offer[];
  myApplications: Application[];
}

const statusColors: Record<string, { bg: string; color: string }> = {
  pending: { bg: "#FDF0E3", color: "#C96D08" },
  accepted: { bg: "#F2FBD6", color: "#7A9A1E" },
  rejected: { bg: "#FDECEA", color: "#C0392B" },
  completed: { bg: "rgba(0,0,0,0.06)", color: "var(--ink-mid)" },
};

export default function DashboardClient({ profile, myOffers, myApplications }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [tab, setTab] = useState<"offers" | "applications">(profile.user_type === "skill" ? "applications" : "offers");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const updateApplicationStatus = async (appId: string, status: "accepted" | "rejected" | "completed") => {
    setLoadingId(appId);
    await supabase.from("applications").update({ status }).eq("id", appId);

    // If marking completed, also bump the applicant's sort score and completed count
    if (status === "completed") {
      const app = myOffers.flatMap(o => o.applications || []).find(a => a.id === appId);
      if (app) {
        const { data: applicantProfile } = await supabase.from("profiles").select("sort_score, exchanges_completed").eq("id", app.applicant_id).single();
        if (applicantProfile) {
          await supabase.from("profiles").update({
            sort_score: Math.min(100, applicantProfile.sort_score + 8),
            exchanges_completed: applicantProfile.exchanges_completed + 1,
          }).eq("id", app.applicant_id);
        }
      }
    }

    setLoadingId(null);
    router.refresh();
  };

  const totalApplicants = myOffers.reduce((sum, o) => sum + (o.applications?.length || 0), 0);

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 24px 80px" }}>
      <div style={{ marginBottom: 32 }}>
        <span className="section-label">Dashboard</span>
        <h1 style={{ fontSize: 28, fontWeight: 900, letterSpacing: "-0.5px" }}>Welcome back, {profile.full_name.split(" ")[0]} 👋</h1>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 32 }}>
        {[
          { label: "SORT Score", value: profile.sort_score, accent: true },
          { label: "Exchanges Completed", value: profile.exchanges_completed },
          { label: "Offers Posted", value: myOffers.length },
          { label: "Applications Received", value: totalApplicants },
        ].map(s => (
          <div key={s.label} style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: 14, padding: "16px 18px" }}>
            <div className="font-mono" style={{ fontSize: 9, color: "var(--ink-muted)", marginBottom: 6 }}>{s.label.toUpperCase()}</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: s.accent ? "var(--saffron)" : "var(--ink)" }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, marginBottom: 24, borderBottom: "1px solid var(--border)" }}>
        {(["offers", "applications"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: "none", border: "none", cursor: "pointer", padding: "10px 18px",
            fontSize: 13, fontWeight: tab === t ? 700 : 500, fontFamily: "Cabinet Grotesk",
            color: tab === t ? "var(--saffron)" : "var(--ink-muted)",
            borderBottom: tab === t ? "2px solid var(--saffron)" : "2px solid transparent", marginBottom: -1,
          }}>{t === "offers" ? "My Offers" : "My Applications"}</button>
        ))}
      </div>

      {tab === "offers" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {myOffers.length === 0 && <EmptyState text="You haven't posted any offers yet." />}
          {myOffers.map(offer => (
            <div key={offer.id} style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: 16, padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <div style={{ fontSize: 15, fontWeight: 800 }}>{offer.brand_name}</div>
                <span className="font-mono" style={{ fontSize: 11, color: "var(--ink-muted)" }}>{offer.applications?.length || 0} applicants</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 14 }}>{offer.needs}</div>

              {offer.applications && offer.applications.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                  {offer.applications.map((app: any) => (
                    <div key={app.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "var(--bg)", borderRadius: 10 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{app.applicant?.full_name}</div>
                        <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>{app.message?.slice(0, 60)}...</div>
                      </div>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span style={{ fontSize: 10, padding: "3px 9px", borderRadius: 20, background: statusColors[app.status].bg, color: statusColors[app.status].color, fontFamily: "DM Mono, monospace" }}>{app.status.toUpperCase()}</span>
                        {app.status === "pending" && (
                          <>
                            <button onClick={() => updateApplicationStatus(app.id, "accepted")} disabled={loadingId === app.id} style={{ fontSize: 11, padding: "5px 10px", borderRadius: 8, border: "none", background: "var(--ink)", color: "white", cursor: "pointer" }}>Accept</button>
                            <button onClick={() => updateApplicationStatus(app.id, "rejected")} disabled={loadingId === app.id} style={{ fontSize: 11, padding: "5px 10px", borderRadius: 8, border: "1px solid var(--border)", background: "none", cursor: "pointer" }}>Reject</button>
                          </>
                        )}
                        {app.status === "accepted" && (
                          <button onClick={() => updateApplicationStatus(app.id, "completed")} disabled={loadingId === app.id} style={{ fontSize: 11, padding: "5px 10px", borderRadius: 8, border: "none", background: "var(--saffron)", color: "white", cursor: "pointer" }}>Mark Complete</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "applications" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {myApplications.length === 0 && <EmptyState text="You haven't applied to any offers yet." />}
          {myApplications.map((app: any) => (
            <div key={app.id} style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: 14, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{app.offer?.brand_name}</div>
                <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>{app.offer?.needs}</div>
              </div>
              <span style={{ fontSize: 10, padding: "4px 10px", borderRadius: 20, background: statusColors[app.status].bg, color: statusColors[app.status].color, fontFamily: "DM Mono, monospace" }}>{app.status.toUpperCase()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 24px", background: "var(--white)", borderRadius: 16, border: "1px solid var(--border)" }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>📭</div>
      <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>{text}</p>
    </div>
  );
}
