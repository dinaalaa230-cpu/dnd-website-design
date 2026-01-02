"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { User, Mail, Phone, Bell } from "lucide-react"

interface SettingsTabProps {
  userId: string
}

export function SettingsTab({ userId }: SettingsTabProps) {
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    whatsapp: "",
    emailNotifications: true,
    whatsappNotifications: true,
  })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).single()

    if (data) {
      setProfile({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: "",
        whatsapp: "",
        emailNotifications: true,
        whatsappNotifications: true,
      })
    }
  }

  const handleSave = async () => {
    setLoading(true)
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        email: profile.email,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)

    if (error) {
      toast.error("Failed to update profile")
    } else {
      toast.success("Profile updated successfully")
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and notification preferences</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Profile Information
            </CardTitle>
            <CardDescription>Update your personal information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="your.email@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp Number</Label>
              <Input
                id="whatsapp"
                type="tel"
                value={profile.whatsapp}
                onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })}
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notification Preferences
            </CardTitle>
            <CardDescription>Choose how you want to receive notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email Notifications
                </Label>
                <p className="text-sm text-muted-foreground">Receive follow-up reminders via email</p>
              </div>
              <Switch
                checked={profile.emailNotifications}
                onCheckedChange={(checked) => setProfile({ ...profile, emailNotifications: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  WhatsApp Notifications
                </Label>
                <p className="text-sm text-muted-foreground">Receive follow-up reminders via WhatsApp</p>
              </div>
              <Switch
                checked={profile.whatsappNotifications}
                onCheckedChange={(checked) => setProfile({ ...profile, whatsappNotifications: checked })}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
