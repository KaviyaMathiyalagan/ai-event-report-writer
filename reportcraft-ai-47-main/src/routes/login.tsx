import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { setAuth } from "@/utils/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — ReportGenius" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Enter email and password"); return; }
    setLoading(true);
    setTimeout(() => {
      setAuth(email);
      toast.success("Welcome to ReportGenius");
      navigate({ to: "/dashboard" });
    }, 600);
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-6">
      {/* animated background */}
      <div className="absolute inset-0 -z-10 gradient-soft" />
      <div className="absolute -top-32 -left-32 w-[40rem] h-[40rem] rounded-full gradient-hero opacity-30 blur-3xl animate-pulse" />
      <div className="absolute -bottom-32 -right-32 w-[40rem] h-[40rem] rounded-full gradient-primary opacity-25 blur-3xl animate-pulse" />

      <div className="w-full max-w-md glass rounded-3xl p-8 shadow-card animate-scale-in">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center shadow-glow mb-4">
            <Sparkles className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to ReportGenius to generate beautiful event reports</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input id="email" type="email" placeholder="you@college.edu" className="pl-9" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input id="password" type="password" placeholder="••••••••" className="pl-9" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>

          <Button type="submit" className="w-full gradient-primary text-primary-foreground hover:opacity-90 shadow-glow" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">or continue with</span></div>
          </div>

          <Button type="button" variant="outline" className="w-full" onClick={() => { setAuth(email || "demo@reportgenius.app"); toast.success("Signed in with Google (demo)"); navigate({ to: "/dashboard" }); }}>
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.11V7.05H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.95l3.66-2.84Z"/><path fill="#EA4335" d="M12 4.75c1.62 0 3.07.56 4.21 1.64l3.15-3.15C17.45 1.4 14.97.5 12 .5 7.7.5 3.99 2.97 2.18 6.55l3.66 2.84C6.71 6.78 9.14 4.75 12 4.75Z"/></svg>
            Continue with Google
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-6">Demo mode — any email/password works.</p>
      </div>
    </div>
  );
}
