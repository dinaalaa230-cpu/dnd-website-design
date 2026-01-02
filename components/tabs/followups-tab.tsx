"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FollowUpDialog } from "@/components/follow-up-dialog"
import { FollowUpList } from "@/components/follow-up-list"
import { Plus } from "lucide-react"
import { Calendar } from "lucide-react"

interface FollowUp {
  id: string
  title: string
  description: string | null
  due_date: string
  status: string
  created_at: string
  customer_id: string | null
  customers?: {
    name: string
    company: string | null
  }
}

interface FollowupsTabProps {
  userId: string
  initialFollowUps: FollowUp[]
}

export function FollowupsTab({ userId, initialFollowUps }: FollowupsTabProps) {
  const [followUps, setFollowUps] = useState<FollowUp[]>(initialFollowUps)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const supabase = createClient()

  const refreshFollowUps = async () => {
    const { data } = await supabase
      .from("followups")
      .select(`
        *,
        customers (
          name,
          company
        )
      `)
      .eq("user_id", userId)
      .order("due_date", { ascending: true })

    if (data) {
      setFollowUps(data)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-balance leading-tight">Follow-Ups</h1>
          <p className="text-lg text-muted-foreground">Track and manage all your appointments</p>
        </div>
        <Button size="lg" className="h-11 px-6" onClick={() => setIsDialogOpen(true)}>
          <Plus className="w-5 h-5 mr-2" />
          New Follow-Up
        </Button>
      </div>

      {followUps.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
            <CardTitle className="text-2xl">No follow-ups yet</CardTitle>
            <CardDescription className="text-base">Create your first follow-up to get started</CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-8">
            <Button size="lg" onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-5 h-5 mr-2" />
              Create Follow-Up
            </Button>
          </CardContent>
        </Card>
      ) : (
        <FollowUpList followUps={followUps} onRefresh={refreshFollowUps} userId={userId} />
      )}

      <FollowUpDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} userId={userId} onSuccess={refreshFollowUps} />
    </div>
  )
}
