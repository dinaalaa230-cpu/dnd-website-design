import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardClient } from "@/components/dashboard-client"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  const { data: followUps } = await supabase
    .from("follow_ups")
    .select("*")
    .eq("user_id", data.user.id)
    .order("follow_up_date", { ascending: true })

  return <DashboardClient user={data.user} initialFollowUps={followUps || []} />
}
