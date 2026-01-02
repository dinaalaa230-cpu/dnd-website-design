# DND Notification Setup Guide

Your DND follow-up system now supports sending notifications via **Email** and **WhatsApp** to employees when their follow-up appointments are approaching.

## How It Works

1. **User Profile Settings**: Each user can configure their notification preferences from the Settings button in the dashboard
2. **Contact Information**: Users enter their email address and WhatsApp number
3. **Notification Channels**: Users can enable/disable email and WhatsApp notifications independently
4. **Automatic Sending**: When a notification time is reached, the system automatically sends reminders through enabled channels

## Current Implementation

The notification system is **ready to integrate** with external services. The code is already in place at:
- `/app/api/notifications/send/route.ts` - Sends individual notifications
- `/app/api/notifications/check/route.ts` - Checks for pending notifications

## Integration Options

### For Email Notifications

You can integrate with any of these services:

**Option 1: Resend (Recommended)**
```bash
npm install resend
```

Add to environment variables:
```
RESEND_API_KEY=re_your_api_key
```

Update `/app/api/notifications/send/route.ts`:
```typescript
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'DND Follow-ups <notifications@yourdomain.com>',
  to: notification.user_profiles.email,
  subject: `Reminder: ${notification.follow_ups.title}`,
  html: `<p>Your follow-up "${notification.follow_ups.title}" is scheduled for ${new Date(notification.follow_ups.follow_up_date).toLocaleString()}</p>`
})
```

**Option 2: SendGrid**
```bash
npm install @sendgrid/mail
```

**Option 3: Nodemailer**
```bash
npm install nodemailer
```

### For WhatsApp Notifications

**Option 1: Twilio (Recommended)**
```bash
npm install twilio
```

Add to environment variables:
```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

Update `/app/api/notifications/send/route.ts`:
```typescript
import twilio from 'twilio'

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

await client.messages.create({
  from: process.env.TWILIO_WHATSAPP_NUMBER,
  to: `whatsapp:${notification.user_profiles.whatsapp_number}`,
  body: `🔔 DND Reminder\n\n${notification.follow_ups.title}\n\nScheduled: ${new Date(notification.follow_ups.follow_up_date).toLocaleString()}`
})
```

**Option 2: WhatsApp Business API**
Direct integration with Meta's WhatsApp Business Platform

## Automated Notification Checking

To automatically check and send notifications, you have several options:

**Option 1: Vercel Cron Jobs (Recommended)**

Create `/app/api/cron/route.ts`:
```typescript
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/notifications/check`)
  const data = await response.json()
  
  return NextResponse.json(data)
}
```

Add to `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/cron",
    "schedule": "*/5 * * * *"
  }]
}
```

**Option 2: External Cron Service**
Use services like cron-job.org or EasyCron to call `/api/notifications/check` every 5 minutes

**Option 3: Client-Side Polling**
The dashboard already checks notifications every 30 seconds when users are active

## Testing

Currently, the system logs notification attempts to the console. You can see the logs in your terminal:

```
[v0] Sending email to: user@example.com
[v0] Email content: { subject: '...', body: '...' }
[v0] Sending WhatsApp to: +1234567890
[v0] WhatsApp message: { message: '...' }
```

## Database Schema

The following tables support the notification system:
- `user_profiles` - Stores user contact info and notification preferences
- `notifications` - Tracks all scheduled notifications and delivery status
- `follow_ups` - Contains the appointments that trigger notifications

All tables are protected with Row Level Security (RLS) policies.
