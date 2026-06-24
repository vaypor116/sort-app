"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Offer, Profile } from "@/lib/types";
import CreateOfferModal from "@/components/CreateOfferModal";
import ApplyModal from "@/components/ApplyModal";

interface Props {
  offers: Offer[];
  currentUser: Profile | null;
}

const categories = ["All", "Beauty & Skincare", "Education", "Fashion", "Tech Education", "Food & Hospitality", "Real Estate", "Other"];

export default function MarketplaceClient({ offers, currentUser }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [applyingTo, setApplyingTo] = useState<Offer | null>(null);

  const filtered = filter === "All" ? offers : offers.filter(o => o.category === filter);

  const handleCreateClick = () => {
    if (!currentUser) { router.push("/auth/signup"); return; }
    setCreateOpen(true);
  };

  const handleApplyClick = (offer: Offer) => {
    if (!currentUser) { router.push("/auth/signup"); return; }
    setApplyingTo(offer);
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
        <div>
          <span className="section-label">Live marketplace</span>
          <h1 style={{ fontSize: "clamp(26px, 3.5vw, 38px)", fontWeight: 900, letterSpacing: "-1px", color: "var(--ink)" }}>
            What's being SORTed right now.
          </h1>
        </div>
        <button className="btn-primary" onClick={handleCreateClick}>+ Post an offer</button>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 28 }}>
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{
            padding: "6px 14px", borderRadius: 100, cursor: "pointer",
            background: filter === c ? "var(--ink)" : "var(--white)",
            border: `1px solid ${filter === c ? "transparent" : "var(--border)"}`,
            color: filter === c ? "white" : "var(--ink-mid)",
            fontSize: 12, fontWeight: filter === c ? 700 : 500, fontFamily: "Cabinet Grotesk",
          }}>{c}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 24px", background: "var(--white)", borderRadius: 20, border: "1px solid var(--border)" }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>📭</div>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>No offers yet</div>
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 20 }}>Be the first to post what you need on SORT.</p>
          <button className="btn-primary" onClick={handleCreateClick}>+ Post the first offer</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {filtered.map(offer => (
            <div key={offer.id} className="card-hover" style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: 18, padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 2 }}>{offer.brand_name}</div>
                  <div className="font-mono" style={{ fontSize: 10, color: "var(--ink-muted)" }}>{offer.category.toUpperCase()}</div>
                </div>
                {offer.owner && (
                  <div style={{ fontSize: 10, color: "var(--saffron)", fontFamily: "DM Mono, monospace" }}>Score: {offer.owner.sort_score}</div>
                )}
              </div>

              <div style={{ marginBottom: 12 }}>
                <div className="font-mono" style={{ fontSize: 9, color: "var(--ink-muted)", marginBottom: 4 }}>THEY NEED</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{offer.needs}</div>
              </div>

              <div style={{ padding: "10px 12px", background: "var(--bg)", borderRadius: 10, marginBottom: 14 }}>
                <div className="font-mono" style={{ fontSize: 9, color: "var(--saffron)", marginBottom: 4 }}>THEY'RE OFFERING</div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>{offer.offering}</div>
                {offer.offering_desc && <div style={{ fontSize: 11, color: "var(--ink-muted)", marginTop: 3 }}>{offer.offering_desc}</div>}
              </div>

              {offer.skills_needed?.length > 0 && (
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 14 }}>
                  {offer.skills_needed.map(s => <span key={s} style={{ fontSize: 10, background: "var(--bg)", border: "1px solid var(--border)", padding: "2px 8px", borderRadius: 20 }}>{s}</span>)}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                <span className="font-mono" style={{ fontSize: 11, color: "var(--ink-muted)" }}>{offer.applications?.length || 0} applied</span>
                {currentUser?.id === offer.owner_id ? (
                  <span style={{ fontSize: 11, color: "var(--ink-muted)", fontStyle: "italic" }}>Your offer</span>
                ) : (
                  <button className="btn-primary" onClick={() => handleApplyClick(offer)} style={{ padding: "7px 16px", fontSize: 12 }}>Apply →</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {createOpen && <CreateOfferModal onClose={() => setCreateOpen(false)} userId={currentUser!.id} />}
      {applyingTo && <ApplyModal offer={applyingTo} onClose={() => setApplyingTo(null)} userId={currentUser!.id} />}
    </div>
  );
}
