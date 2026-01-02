"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { DndLogo } from "@/components/dnd-logo"
import { NotificationsPopover } from "@/components/notifications-popover"
import { ProfileSettingsDialog } from "@/components/profile-settings-dialog"
import { FollowUpDialog } from "@/components/follow-up-dialog"
import { CustomersTab } from "@/components/tabs/customers-tab"
import { FollowupsTab } from "@/components/tabs/followups-tab"
import { ReportsTab } from "@/components/tabs/reports-tab"
import { SettingsTab } from "@/components/tabs/settings-tab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LogOut, Users, Calendar, BarChart3, Settings } from "lucide-react"
import { useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"

interface DashboardClientProps {
  user: User
  initialFollowUps: any[]
}

export function DashboardClient({ user, initialFollowUps }: DashboardClientProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isFollowUpDialogOpen, setIsFollowUpDialogOpen] = useState(false)
  const [preSelectedCustomerId, setPreSelectedCustomerId] = useState<string | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  const handleCreateFollowupForCustomer = (customerId: string) => {
    setPreSelectedCustomerId(customerId)
    setIsFollowUpDialogOpen(true)
  }

  const handleFollowUpSuccess = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/40 backdrop-blur-xl sticky top-0 z-50 bg-background/80">
        <div className="container mx-auto px-6 lg:px-8 py-5 flex items-center justify-between">
          <DndLogo />
          <div className="flex items-center gap-2">
            <NotificationsPopover userId={user.id} />
            <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setIsSettingsOpen(true)}>
              <Settings className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-10 w-10" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 lg:px-8 py-10">
        <Tabs defaultValue="followups" className="w-full space-y-8">
          <TabsList className="inline-flex h-12 items-center justify-start rounded-xl bg-muted p-1 gap-1">
            <TabsTrigger
              value="customers"
              className="gap-2 px-6 h-10 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <Users className="w-4 h-4" />
              <span className="font-medium">Customers</span>
            </TabsTrigger>
            <TabsTrigger
              value="followups"
              className="gap-2 px-6 h-10 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Follow-ups</span>
            </TabsTrigger>
            <TabsTrigger
              value="reports"
              className="gap-2 px-6 h-10 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="font-medium">Reports</span>
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="gap-2 px-6 h-10 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <Settings className="w-4 h-4" />
              <span className="font-medium">Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="customers" className="mt-0">
            <CustomersTab userId={user.id} onCreateFollowup={handleCreateFollowupForCustomer} />
          </TabsContent>

          <TabsContent value="followups" className="mt-0">
            <FollowupsTab userId={user.id} initialFollowUps={initialFollowUps} key={refreshTrigger} />
          </TabsContent>

          <TabsContent value="reports" className="mt-0">
            <ReportsTab userId={user.id} />
          </TabsContent>

          <TabsContent value="settings" className="mt-0">
            <SettingsTab userId={user.id} />
          </TabsContent>
        </Tabs>
      </main>

      <ProfileSettingsDialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen} userId={user.id} />
      <FollowUpDialog
        open={isFollowUpDialogOpen}
        onOpenChange={setIsFollowUpDialogOpen}
        userId={user.id}
        onSuccess={handleFollowUpSuccess}
        preSelectedCustomerId={preSelectedCustomerId}
      />
    </div>
  )
}
