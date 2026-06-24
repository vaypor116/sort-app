import { createClient } from "@/lib/supabase/server";
import MarketplaceClient from "@/components/MarketplaceClient";
import Navbar from "@/components/Navbar";

export default async function MarketplacePage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  let profile = null;
  if (user) {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    profile = data;
  }

  const { data: offers } = await supabase
    .from("offers")
    .select("*, owner:profiles(*), applications(*)")
    .eq("status", "open")
    .order("created_at", { ascending: false });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar profile={profile} />
      <MarketplaceClient offers={offers || []} currentUser={profile} />
    </div>
  );
}
