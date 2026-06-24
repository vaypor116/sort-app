import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardClient from "@/components/DashboardClient";
import Navbar from "@/components/Navbar";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();

  // Offers this user owns, with applications and applicant info
  const { data: myOffers } = await supabase
    .from("offers")
    .select("*, applications(*, applicant:profiles(*))")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  // Applications this user has made, with the offer and offer owner info
  const { data: myApplications } = await supabase
    .from("applications")
    .select("*, offer:offers(*, owner:profiles(*))")
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar profile={profile} />
      <DashboardClient profile={profile} myOffers={myOffers || []} myApplications={myApplications || []} />
    </div>
  );
}
