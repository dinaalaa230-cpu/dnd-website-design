import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DndLogo } from "@/components/dnd-logo"
import { Mail } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-gradient-to-br from-background via-background to-primary/5">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="flex justify-center">
            <DndLogo />
          </div>
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl text-center">Check Your Email</CardTitle>
              <CardDescription className="text-center">We&apos;ve sent you a confirmation link</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Click the link in your email to verify your account and start managing your follow-ups.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
