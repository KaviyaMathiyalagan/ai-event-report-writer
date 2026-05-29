import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, FilePlus2, FileClock, LayoutTemplate, Sparkles, Settings as SettingsIcon, LogOut, Moon, Sun,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { clearAuth, getAuth, getTheme, setTheme } from "@/utils/storage";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/create-report", label: "Create Report", icon: FilePlus2 },
  { to: "/recent-reports", label: "Recent Reports", icon: FileClock },
  { to: "/templates", label: "Templates", icon: LayoutTemplate },
  { to: "/ai-tools", label: "AI Tools", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(true);
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    setThemeState(getTheme());
    const e = getAuth();
    if (!e) navigate({ to: "/login" }); else setEmail(e);
  }, [navigate]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    setThemeState(next);
  };

  const logout = () => { clearAuth(); navigate({ to: "/login" }); };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`${open ? "w-64" : "w-[72px]"} hidden md:flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300`}>
        <div className="h-16 flex items-center gap-3 px-4 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-glow shrink-0">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          {open && <div><div className="font-bold tracking-tight">ReportGenius</div><div className="text-[10px] text-muted-foreground -mt-0.5">AI report studio</div></div>}
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {nav.map((n) => {
            const active = pathname.startsWith(n.to);
            const Icon = n.icon;
            return (
              <Link key={n.to} to={n.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${active ? "gradient-primary text-primary-foreground shadow-glow" : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`}>
                <Icon className="w-4 h-4 shrink-0" />
                {open && <span>{n.label}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <button onClick={() => setOpen(!open)} className="w-full text-xs text-muted-foreground hover:text-foreground py-1">
            {open ? "Collapse" : "Expand"}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b flex items-center justify-between px-4 md:px-6 glass sticky top-0 z-30">
          <div className="md:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center"><Sparkles className="w-4 h-4 text-primary-foreground" /></div>
            <span className="font-bold">ReportGenius</span>
          </div>
          <div className="hidden md:block text-sm text-muted-foreground">Signed in as <span className="text-foreground font-medium">{email}</span></div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={logout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </header>
        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t glass flex justify-around py-2">
          {nav.slice(0, 5).map((n) => {
            const active = pathname.startsWith(n.to);
            const Icon = n.icon;
            return (
              <Link key={n.to} to={n.to} className={`flex flex-col items-center text-[10px] px-2 py-1 rounded-lg ${active ? "text-primary" : "text-muted-foreground"}`}>
                <Icon className="w-5 h-5" />
                {n.label.split(" ")[0]}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
