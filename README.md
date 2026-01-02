# DND Follow-Up System

A modern follow-up and appointment management system with WhatsApp and Email notifications.

## Features

- **Dark Purple Theme** - Sophisticated dark purple color scheme throughout
- **Follow-Up Management** - Create, view, and manage follow-ups with precise date/time scheduling
- **Notification System** - Schedule reminders by day, month, year, and hour
- **Multi-Channel Notifications** - Send reminders via Email and WhatsApp
- **User Profiles** - Configure notification preferences and contact information
- **Real-time Updates** - Automatic notification checking and sending

## Setup

1. **Database Setup**
   - Run the SQL scripts in the `scripts` folder to set up the database tables
   - Scripts are executed automatically when you run them in v0

2. **Configure Notification Settings**
   - Click the Settings icon in the dashboard navigation
   - Add your email address and/or WhatsApp number
   - Enable the notification channels you want to use

3. **Create Follow-Ups**
   - Click "New Follow-Up" to create an appointment
   - Set the follow-up date and time
   - Enable notifications and set when you want to be reminded
   - Notifications will be sent via your configured channels

## Notification Integration

The system is set up to work with:
- **Email**: Integrate with Resend, SendGrid, or any email service by updating `/app/api/notifications/send/route.ts`
- **WhatsApp**: Integrate with Twilio WhatsApp API by updating the same route

Currently, the system logs notifications to the console. To enable actual sending, add your API keys as environment variables and implement the service calls in the notification route.

## Automatic Notification Checking

You can set up a cron job to periodically check for pending notifications:
- Call `/api/notifications/check` endpoint every few minutes
- Use Vercel Cron Jobs or any external scheduler
- The endpoint will automatically send all pending notifications

## Environment Variables

The following environment variables are automatically configured:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key

Add these for notification services:
- `RESEND_API_KEY` - For email notifications
- `TWILIO_ACCOUNT_SID` - For WhatsApp notifications
- `TWILIO_AUTH_TOKEN` - For WhatsApp notifications
- `TWILIO_WHATSAPP_FROM` - Your Twilio WhatsApp number
