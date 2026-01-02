"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Bell, Calendar, Clock, X } from "lucide-react"
import { format } from "date-fns"

interface Notification {
  id: string
  follow_up_id: string
  notification_date: string
  sent: boolean
  created_at: string
  follow_ups: {
    title: string
    description: string | null
    follow_up_date: string
  }
}

interface NotificationsPopoverProps {
  userId: string
}

export function NotificationsPopover({ userId }: NotificationsPopoverProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const supabase = createClient()

  const fetchNotifications = async () => {
    const { data } = await supabase
      .from("notifications")
      .select(
        `
        id,
        follow_up_id,
        notification_date,
        sent,
        created_at,
        follow_ups (
          title,
          description,
          follow_up_date
        )
      `,
      )
      .eq("user_id", userId)
      .order("notification_date", { ascending: true })
      .limit(10)

    if (data) {
      setNotifications(data)
      const unsent = data.filter((n) => !n.sent && new Date(n.notification_date) <= new Date())
      setUnreadCount(unsent.length)
    }
  }

  useEffect(() => {
    fetchNotifications()

    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000)

    return () => clearInterval(interval)
  }, [userId])

  const handleMarkAsSent = async (notificationId: string) => {
    await supabase.from("notifications").update({ sent: true }).eq("id", notificationId).eq("user_id", userId)
    fetchNotifications()
  }

  const handleDelete = async (notificationId: string) => {
    await supabase.from("notifications").delete().eq("id", notificationId).eq("user_id", userId)
    fetchNotifications()
  }

  const isPastNotification = (notificationDate: string) => {
    return new Date(notificationDate) <= new Date()
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px] bg-accent">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="border-b border-border p-4">
          <h3 className="font-semibold text-lg">Notifications</h3>
          <p className="text-sm text-muted-foreground">Scheduled reminders for your follow-ups</p>
        </div>
        <ScrollArea className="h-[400px]">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No notifications scheduled</p>
            </div>
          ) : (
            <div className="p-2 space-y-2">
              {notifications.map((notification) => {
                const isPast = isPastNotification(notification.notification_date)
                const isSent = notification.sent

                return (
                  <div
                    key={notification.id}
                    className={`p-3 rounded-lg border transition-colors ${
                      isPast && !isSent
                        ? "bg-accent/10 border-accent/30"
                        : "bg-card/50 border-border/50 hover:bg-card/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{notification.follow_ups.title}</h4>
                        {notification.follow_ups.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                            {notification.follow_ups.description}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => handleDelete(notification.id)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Bell className="w-3 h-3" />
                          {format(new Date(notification.notification_date), "MMM dd")}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(new Date(notification.notification_date), "hh:mm a")}
                        </div>
                      </div>
                      {isPast && !isSent && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 text-xs bg-transparent"
                          onClick={() => handleMarkAsSent(notification.id)}
                        >
                          Mark Done
                        </Button>
                      )}
                      {isSent && (
                        <Badge variant="secondary" className="text-[10px] h-5">
                          Acknowledged
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2 pt-2 border-t border-border/50">
                      <Calendar className="w-3 h-3" />
                      <span>Follow-up: {format(new Date(notification.follow_ups.follow_up_date), "MMM dd, yyyy")}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
