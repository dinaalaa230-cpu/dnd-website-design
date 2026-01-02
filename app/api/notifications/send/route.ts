import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { notificationId } = await request.json()

    const supabase = await createClient()

    // Get notification details with follow-up and user profile
    const { data: notification, error: notificationError } = await supabase
      .from("notifications")
      .select(
        `
        *,
        follow_ups (
          title,
          description,
          follow_up_date
        ),
        user_profiles!notifications_user_id_fkey (
          email,
          phone_number,
          whatsapp_number,
          enable_email_notifications,
          enable_whatsapp_notifications
        )
      `,
      )
      .eq("id", notificationId)
      .single()

    if (notificationError || !notification) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 })
    }

    const results: { email?: boolean; whatsapp?: boolean } = {}

    // Send Email Notification
    if (notification.user_profiles?.enable_email_notifications && notification.user_profiles?.email) {
      try {
        // Here you would integrate with an email service like Resend, SendGrid, etc.
        // For now, we'll simulate the sending
        console.log("[v0] Sending email to:", notification.user_profiles.email)
        console.log("[v0] Email content:", {
          subject: `Reminder: ${notification.follow_ups.title}`,
          body: `Your follow-up "${notification.follow_ups.title}" is scheduled for ${new Date(
            notification.follow_ups.follow_up_date,
          ).toLocaleString()}`,
        })

        // Update notification record
        await supabase
          .from("notifications")
          .update({
            email_sent: true,
            email_sent_at: new Date().toISOString(),
          })
          .eq("id", notificationId)

        results.email = true
      } catch (error) {
        console.error("[v0] Email send error:", error)
        results.email = false
      }
    }

    // Send WhatsApp Notification
    if (notification.user_profiles?.enable_whatsapp_notifications && notification.user_profiles?.whatsapp_number) {
      try {
        // Here you would integrate with Twilio or another WhatsApp service
        console.log("[v0] Sending WhatsApp to:", notification.user_profiles.whatsapp_number)
        console.log("[v0] WhatsApp message:", {
          message: `🔔 *DND Reminder*\n\n*${notification.follow_ups.title}*\n\nScheduled: ${new Date(
            notification.follow_ups.follow_up_date,
          ).toLocaleString()}\n\n${notification.follow_ups.description || ""}`,
        })

        // Update notification record
        await supabase
          .from("notifications")
          .update({
            whatsapp_sent: true,
            whatsapp_sent_at: new Date().toISOString(),
          })
          .eq("id", notificationId)

        results.whatsapp = true
      } catch (error) {
        console.error("[v0] WhatsApp send error:", error)
        results.whatsapp = false
      }
    }

    // Mark notification as sent
    await supabase
      .from("notifications")
      .update({
        sent: true,
      })
      .eq("id", notificationId)

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error("[v0] Notification send error:", error)
    return NextResponse.json({ error: "Failed to send notifications" }, { status: 500 })
  }
}
