"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Trash2, CheckCircle2, XCircle, User } from "lucide-react"
import { format } from "date-fns"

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

interface FollowUpListProps {
  followUps: FollowUp[]
  onRefresh: () => void
  userId: string
}

export function FollowUpList({ followUps, onRefresh, userId }: FollowUpListProps) {
  const supabase = createClient()

  const handleDelete = async (id: string) => {
    await supabase.from("followups").delete().eq("id", id).eq("user_id", userId)
    onRefresh()
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    await supabase.from("followups").update({ status: newStatus }).eq("id", id).eq("user_id", userId)
    onRefresh()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "cancelled":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-primary/10 text-primary border-primary/20"
    }
  }

  return (
    <div className="grid gap-5">
      {followUps.map((followUp) => (
        <Card key={followUp.id} className="group hover:shadow-lg transition-all duration-200 hover:border-primary/50">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1 min-w-0">
                <CardTitle className="text-xl leading-tight">{followUp.title}</CardTitle>
                {followUp.description && (
                  <CardDescription className="text-base leading-relaxed">{followUp.description}</CardDescription>
                )}
                {followUp.customers && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground pt-1">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <span className="font-medium">
                      {followUp.customers.name}
                      {followUp.customers.company && (
                        <span className="text-muted-foreground/70"> • {followUp.customers.company}</span>
                      )}
                    </span>
                  </div>
                )}
              </div>
              <Badge className={getStatusColor(followUp.status)}>{followUp.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span className="font-medium">{format(new Date(followUp.due_date), "MMM dd, yyyy")}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{format(new Date(followUp.due_date), "hh:mm a")}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {followUp.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 bg-transparent"
                      onClick={() => handleStatusChange(followUp.id, "completed")}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1.5" />
                      Complete
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 bg-transparent"
                      onClick={() => handleStatusChange(followUp.id, "cancelled")}
                    >
                      <XCircle className="w-4 h-4 mr-1.5" />
                      Cancel
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-9 w-9 p-0"
                  onClick={() => handleDelete(followUp.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
