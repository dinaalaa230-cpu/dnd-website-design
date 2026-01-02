"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { User, Mail, MessageCircle } from "lucide-react"

interface ProfileSettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

export function ProfileSettingsDialog({ open, onOpenChange, userId }: ProfileSettingsDialogProps) {
  const [email, setEmail] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [whatsappNumber, setWhatsappNumber] = useState("")
  const [enableEmail, setEnableEmail] = useState(true)
  const [enableWhatsapp, setEnableWhatsapp] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    if (open) {
      loadProfile()
    }
  }, [open, userId])

  const loadProfile = async () => {
    setIsFetching(true)
    try {
      const { data, error } = await supabase.from("user_profiles").select("*").eq("user_id", userId).single()

      if (error && error.code !== "PGRST116") {
        console.error("[v0] Error loading profile:", error)
        return
      }

      if (data) {
        setEmail(data.email || "")
        setPhoneNumber(data.phone_number || "")
        setWhatsappNumber(data.whatsapp_number || "")
        setEnableEmail(data.enable_email_notifications ?? true)
        setEnableWhatsapp(data.enable_whatsapp_notifications ?? false)
      }
    } catch (error) {
      console.error("[v0] Profile load error:", error)
    } finally {
      setIsFetching(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { error } = await supabase.from("user_profiles").upsert(
        {
          user_id: userId,
          email: email || null,
          phone_number: phoneNumber || null,
          whatsapp_number: whatsappNumber || null,
          enable_email_notifications: enableEmail,
          enable_whatsapp_notifications: enableWhatsapp,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id",
        },
      )

      if (error) throw error

      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Profile update error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Notification Settings
          </DialogTitle>
          <DialogDescription>Configure how you want to receive follow-up reminders</DialogDescription>
        </DialogHeader>

        {isFetching ? (
          <div className="py-8 text-center text-muted-foreground">Loading...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <Label htmlFor="enable-email" className="cursor-pointer">
                  Enable Email Notifications
                </Label>
                <Switch id="enable-email" checked={enableEmail} onCheckedChange={setEnableEmail} />
              </div>
            </div>

            <div className="border-t border-border pt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="whatsapp" className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Number
                </Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  placeholder="+1234567890"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Include country code (e.g., +1 for US)</p>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <Label htmlFor="enable-whatsapp" className="cursor-pointer">
                  Enable WhatsApp Notifications
                </Label>
                <Switch id="enable-whatsapp" checked={enableWhatsapp} onCheckedChange={setEnableWhatsapp} />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
