"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Calendar, Bell, User } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface FollowUpDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  onSuccess: () => void
  preSelectedCustomerId?: string | null
}

interface Customer {
  id: string
  name: string
  company: string | null
}

export function FollowUpDialog({ open, onOpenChange, userId, onSuccess, preSelectedCustomerId }: FollowUpDialogProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("")

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [enableNotification, setEnableNotification] = useState(true)
  const [notificationDate, setNotificationDate] = useState("")
  const [notificationTime, setNotificationTime] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    if (open) {
      fetchCustomers()
      if (preSelectedCustomerId) {
        setSelectedCustomerId(preSelectedCustomerId)
      }
    }
  }, [open, preSelectedCustomerId])

  const fetchCustomers = async () => {
    const { data, error } = await supabase
      .from("customers")
      .select("id, name, company")
      .eq("user_id", userId)
      .order("name")

    if (data && !error) {
      setCustomers(data)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const followUpDateTime = `${date}T${time}:00`

      const { data: followUpData, error: followUpError } = await supabase
        .from("followups")
        .insert({
          user_id: userId,
          customer_id: selectedCustomerId || null,
          title,
          description: description || null,
          due_date: followUpDateTime,
          status: "pending",
          priority: "medium",
        })
        .select()
        .single()

      if (followUpError) throw followUpError

      if (enableNotification && notificationDate && notificationTime && followUpData) {
        const notificationDateTime = `${notificationDate}T${notificationTime}:00`

        const customerName = customers.find((c) => c.id === selectedCustomerId)?.name
        const notificationMessage = customerName
          ? `Follow-up with ${customerName}: "${title}" is scheduled for ${new Date(followUpDateTime).toLocaleString()}`
          : `Your follow-up "${title}" is scheduled for ${new Date(followUpDateTime).toLocaleString()}`

        const { error: notificationError } = await supabase.from("notifications").insert({
          user_id: userId,
          title: `Follow-up reminder: ${title}`,
          message: notificationMessage,
          type: "reminder",
          is_read: false,
          created_at: notificationDateTime,
        })

        if (notificationError) throw notificationError
      }

      setSelectedCustomerId("")
      setTitle("")
      setDescription("")
      setDate("")
      setTime("")
      setEnableNotification(true)
      setNotificationDate("")
      setNotificationTime("")
      onSuccess()
      onOpenChange(false)
    } catch (error: unknown) {
      console.error("[v0] Follow-up creation error:", error)
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Create New Follow-Up
          </DialogTitle>
          <DialogDescription>Schedule a follow-up with optional notification reminders</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Customer (Optional)
            </Label>
            <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
              <SelectTrigger id="customer">
                <SelectValue placeholder="Select a customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.name}
                    {customer.company && ` (${customer.company})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {customers.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No customers yet. Add customers in the Customers tab first.
              </p>
            )}
            {preSelectedCustomerId && selectedCustomerId && (
              <p className="text-xs text-primary">
                Creating follow-up for {customers.find((c) => c.id === selectedCustomerId)?.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Meeting with client"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Additional notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Follow-Up Date</Label>
              <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-accent" />
                <h4 className="text-sm font-medium">Notification Reminder</h4>
              </div>
              <Switch checked={enableNotification} onCheckedChange={setEnableNotification} />
            </div>

            {enableNotification && (
              <div className="grid grid-cols-2 gap-4 pl-6">
                <div className="space-y-2">
                  <Label htmlFor="notification-date">Notification Date</Label>
                  <Input
                    id="notification-date"
                    type="date"
                    value={notificationDate}
                    onChange={(e) => setNotificationDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notification-time">Notification Time</Label>
                  <Input
                    id="notification-time"
                    type="time"
                    value={notificationTime}
                    onChange={(e) => setNotificationTime(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Follow-Up"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
