"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { categories, skillsList } from "@/lib/types";

interface Props {
  onClose: () => void;
  userId: string;
}

export default function CreateOfferModal({ onClose, userId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    brandName: "", category: categories[0], needs: "", offering: "", offeringDesc: "", skills: [] as string[],
  });

  const toggleSkill = (skill: string) => {
    setForm(f => f.skills.includes(skill) ? { ...f, skills: f.skills.filter(s => s !== skill) } : { ...f, skills: [...f.skills, skill] });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const { error: insertError } = await supabase.from("offers").insert({
      owner_id: userId,
      brand_name: form.brandName,
      category: form.category,
      needs: form.needs,
      offering: form.offering,
      offering_desc: form.offeringDesc || null,
      skills_needed: form.skills,
    });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    onClose();
    router.refresh();
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(20,18,16,0.6)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }} onClick={onClose}>
      <div style={{ background: "var(--white)", borderRadius: 24, padding: 32, width: "100%", maxWidth: 480, maxHeight: "85vh", overflowY: "auto", position: "relative" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,0.05)", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer" }}>✕</button>

        <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 6 }}>Post a SORT offer</h2>
        <p style={{ fontSize: 13, color: "var(--ink-muted)", marginBottom: 24 }}>Tell skilled people what you need and what you're offering in return.</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
          <input className="input-field" placeholder="Your brand / business name" value={form.brandName} onChange={e => setForm({ ...form, brandName: e.target.value })} />

          <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ cursor: "pointer" }}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <textarea className="input-field" placeholder="What do you need? (e.g. 30 days Instagram management)" rows={2} value={form.needs} onChange={e => setForm({ ...form, needs: e.target.value })} style={{ resize: "vertical" }} />

          <input className="input-field" placeholder="What are you offering? (e.g. ₦150,000 skincare bundle)" value={form.offering} onChange={e => setForm({ ...form, offering: e.target.value })} />

          <textarea className="input-field" placeholder="Describe what you're offering in more detail (optional)" rows={2} value={form.offeringDesc} onChange={e => setForm({ ...form, offeringDesc: e.target.value })} style={{ resize: "vertical" }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <div className="font-mono" style={{ fontSize: 10, color: "var(--ink-muted)", marginBottom: 8 }}>SKILLS NEEDED (select any)</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {skillsList.slice(0, 10).map(s => (
              <button key={s} onClick={() => toggleSkill(s)} style={{
                fontSize: 11, padding: "5px 12px", borderRadius: 100, cursor: "pointer",
                border: `1px solid ${form.skills.includes(s) ? "var(--saffron)" : "var(--border)"}`,
                background: form.skills.includes(s) ? "var(--saffron-pale)" : "var(--bg)",
                color: form.skills.includes(s) ? "var(--saffron-mid)" : "var(--ink-mid)",
              }}>{s}</button>
            ))}
          </div>
        </div>

        {error && <div style={{ padding: "10px 14px", background: "var(--red-pale)", borderRadius: 10, color: "var(--red)", fontSize: 12, marginBottom: 16 }}>{error}</div>}

        <button className="btn-primary" onClick={handleSubmit} disabled={loading || !form.brandName || !form.needs || !form.offering} style={{ width: "100%", justifyContent: "center" }}>
          {loading ? <span className="spin" style={{ display: "inline-block" }}>⟳</span> : "Post offer →"}
        </button>
      </div>
    </div>
  );
}
