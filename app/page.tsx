import { DndLogo } from "@/components/dnd-logo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Bell, Calendar, CheckCircle2 } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <nav className="border-b border-border/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <DndLogo />
          <div className="flex gap-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-6xl font-bold tracking-tight text-balance">
              Never Miss a <span className="text-primary">Follow-Up</span>
            </h1>
            <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
              Elegant follow-up management with smart notifications. Stay on top of your appointments and commitments
              with precision timing.
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            <Button size="lg" asChild className="text-lg px-8">
              <Link href="/auth/sign-up">Start Managing Follow-Ups</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg px-8 bg-transparent">
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Card className="p-6 space-y-3 bg-card/50 backdrop-blur border-border/50">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Precise Scheduling</h3>
              <p className="text-muted-foreground">
                Set follow-ups with exact dates, times, and custom reminders for complete control.
              </p>
            </Card>

            <Card className="p-6 space-y-3 bg-card/50 backdrop-blur border-border/50">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                <Bell className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold">Smart Notifications</h3>
              <p className="text-muted-foreground">
                Get notified at the perfect moment. Never let an important follow-up slip through.
              </p>
            </Card>

            <Card className="p-6 space-y-3 bg-card/50 backdrop-blur border-border/50">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Track Progress</h3>
              <p className="text-muted-foreground">
                Monitor all your follow-ups in one place with status tracking and history.
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
