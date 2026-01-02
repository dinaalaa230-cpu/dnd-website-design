import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// This endpoint checks for pending notifications and sends them
export async function GET() {
  try {
    const supabase = await createClient()

    // Get all pending notifications that should be sent now
    const now = new Date().toISOString()
    const { data: pendingNotifications, error } = await supabase
      .from("notifications")
      .select("id")
      .eq("sent", false)
      .lte("notification_date", now)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Send each notification
    const sendPromises = pendingNotifications.map(async (notification) => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/notifications/send`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ notificationId: notification.id }),
          },
        )
        return { id: notification.id, success: response.ok }
      } catch (error) {
        console.error("[v0] Failed to send notification:", notification.id, error)
        return { id: notification.id, success: false }
      }
    })

    const results = await Promise.all(sendPromises)

    return NextResponse.json({
      checked: pendingNotifications.length,
      results,
    })
  } catch (error) {
    console.error("[v0] Check notifications error:", error)
    return NextResponse.json({ error: "Failed to check notifications" }, { status: 500 })
  }
}
