"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Offer } from "@/lib/types";

interface Props {
  offer: Offer;
  onClose: () => void;
  userId: string;
}

export default function ApplyModal({ offer, onClose, userId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleApply = async () => {
    setLoading(true);
    setError("");

    const { error: insertError } = await supabase.from("applications").insert({
      offer_id: offer.id,
      applicant_id: userId,
      message: message || null,
    });

    setLoading(false);

    if (insertError) {
      if (insertError.code === "23505") {
        setError("You've already applied to this offer.");
      } else {
        setError(insertError.message);
      }
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      onClose();
      router.refresh();
    }, 1800);
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(20,18,16,0.6)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }} onClick={onClose}>
      <div style={{ background: "var(--white)", borderRadius: 24, padding: 32, width: "100%", maxWidth: 420, position: "relative" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,0.05)", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer" }}>✕</button>

        {success ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
            <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Application sent!</div>
            <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>{offer.brand_name} will review your application soon.</p>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>Apply to {offer.brand_name}</h2>
            <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 20 }}>Tell them why you're a good fit for: <strong style={{ color: "var(--ink)" }}>{offer.needs}</strong></p>

            <textarea
              className="input-field"
              placeholder="Briefly describe your relevant experience or portfolio..."
              rows={5}
              value={message}
              onChange={e => setMessage(e.target.value)}
              style={{ resize: "vertical", marginBottom: 16 }}
            />

            {error && <div style={{ padding: "10px 14px", background: "var(--red-pale)", borderRadius: 10, color: "var(--red)", fontSize: 12, marginBottom: 16 }}>{error}</div>}

            <button className="btn-primary" onClick={handleApply} disabled={loading || !message} style={{ width: "100%", justifyContent: "center" }}>
              {loading ? <span className="spin" style={{ display: "inline-block" }}>⟳</span> : "Submit application →"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
