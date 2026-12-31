import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  Database,
  FileCheck2,
  FileText,
  Gauge,
  GitBranch,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Network,
  PlugZap,
  Route as RouteIcon,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
  UserCircle,
  Workflow as WorkflowIcon,
  FolderLock,
  MessageSquare,
  HelpCircle,
  Globe,
  ChevronDown,
  Receipt,
  Landmark,
  KeyRound,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DemoBadge } from "@/components/common/DemoBadge";
import { Brand } from "@/layouts/PublicLayout";
import { useAuth } from "@/context/AuthContext";
import { useStoreVersion } from "@/hooks/usePlatform";
import { useLanguage } from "@/i18n";
import { db } from "@/mock/store";
import { DatabaseManagerModal } from "@/components/common/DatabaseManagerModal";
import { ChangePasswordModal } from "@/components/common/ChangePasswordModal";
import { QuickAccessMenu } from "@/components/common/QuickAccessMenu";
import { NotificationPermissionModal } from "@/components/common/NotificationPermissionModal";
import { NotificationHubDrawer } from "@/components/common/NotificationHubDrawer";
import type { UserRole } from "@/types";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV: Record<UserRole, { group: string; items: NavItem[] }[]> = {
  CITIZEN: [
    {
      group: "My Services",
      items: [
        { to: "/citizen", label: "Dashboard", icon: LayoutDashboard },
        { to: "/citizen/locker", label: "GovLocker (IDs)", icon: FolderLock },
        { to: "/citizen/forms", label: "GovForms (Auto-Fill)", icon: Sparkles },
        { to: "/verify", label: "Verify Document", icon: ShieldCheck },
        { to: "/citizen/applications", label: "My Applications", icon: ListChecks },
        { to: "/citizen/profile", label: "Unified Profile", icon: UserCircle },
        { to: "/citizen/payments", label: "Payments & Challans", icon: Receipt },
        { to: "/citizen/services", label: "Service Catalogue", icon: Search },
        { to: "/citizen/apply", label: "New Application", icon: FileText },
      ],
    },
    {
      group: "Data & Privacy",
      items: [
        { to: "/citizen/consent", label: "Consent Center", icon: ShieldCheck },
        { to: "/citizen/sharing", label: "Data Sharing History", icon: ScrollText },
        { to: "/citizen/notifications", label: "Notifications & Notices", icon: Bell },
      ],
    },
    {
      group: "Support & Redressal",
      items: [
        { to: "/citizen/messages", label: "Messages & Support", icon: MessageSquare },
        { to: "/help", label: "Help Desk & FAQs", icon: HelpCircle },
      ],
    },
  ],
  OFFICER: [
    {
      group: "Verification Desk",
      items: [
        { to: "/officer", label: "Dashboard", icon: LayoutDashboard },
        { to: "/officer/applications", label: "Applications", icon: FileCheck2 },
        { to: "/officer/workflows", label: "Workflow Monitor", icon: WorkflowIcon },
        { to: "/officer/history", label: "Verification History", icon: ScrollText },
      ],
    },
  ],
  ADMIN: [
    {
      group: "Command & Control",
      items: [
        { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
        { to: "/admin/treasury", label: "National Cyber Treasury", icon: Landmark },
        { to: "/admin/hub", label: "Message & Notification Hub", icon: Bell },
        { to: "/admin/monitoring", label: "API Monitoring", icon: Gauge },
        { to: "/admin/gateway", label: "API Gateway", icon: RouteIcon },
      ],
    },
    {
      group: "Simulation & Resilience",
      items: [
        { to: "/admin/simulator", label: "Department Simulator", icon: PlugZap },
        { to: "/admin/resilience", label: "Failure & Resilience", icon: Activity },
        { to: "/admin/audit", label: "Audit & Compliance", icon: ScrollText },
      ],
    },
    {
      group: "Interoperability & Data",
      items: [
        { to: "/admin/data-model", label: "Common Data Model", icon: Database },
      ],
    },
  ],
};

const MOBILE_BOTTOM_NAV: Record<UserRole, { to: string; label: string; icon: typeof LayoutDashboard }[]> = {
  CITIZEN: [
    { to: "/citizen", label: "Home", icon: LayoutDashboard },
    { to: "/citizen/locker", label: "GovLocker", icon: FolderLock },
    { to: "/citizen/payments", label: "Payments", icon: Receipt },
    { to: "/citizen/messages", label: "Support", icon: MessageSquare },
    { to: "/citizen/profile", label: "Profile", icon: UserCircle },
  ],
  OFFICER: [
    { to: "/officer", label: "Dashboard", icon: LayoutDashboard },
    { to: "/officer/applications", label: "Apps", icon: FileCheck2 },
    { to: "/officer/workflows", label: "Workflows", icon: WorkflowIcon },
    { to: "/verify", label: "Verify", icon: ShieldCheck },
  ],
  ADMIN: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/treasury", label: "Treasury", icon: Landmark },
    { to: "/admin/monitoring", label: "APIs", icon: Gauge },
    { to: "/admin/hub", label: "Hub", icon: Bell },
  ],
};

export function AppShell({
  role: rawRole,
  title = "Sarvjan Saathi Portal",
  breadcrumb,
  actions,
  children,
}: {
  role?: UserRole;
  title?: string;
  breadcrumb?: string[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { session, logout, hydrated, isAuthenticated } = useAuth();
  const role: UserRole = rawRole || (session?.role as UserRole) || "CITIZEN";
  const { locale, setLocale, languages } = useLanguage();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [dbModalOpen, setDbModalOpen] = useState(false);
  const [quickAccessOpen, setQuickAccessOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  useStoreVersion();

  useEffect(() => {
    if (hydrated && !isAuthenticated) navigate({ to: "/auth/login", replace: true });
  }, [hydrated, isAuthenticated, navigate]);

  useEffect(() => setOpen(false), [pathname]);

  const unread = db.notifications.filter((n) => !n.read && n.userId === session?.user.userId).length;

  const sidebar = (
    <div className="flex h-full flex-col gap-4 bg-sidebar p-4 text-sidebar-foreground">
      <Brand inverted />
      <Separator className="bg-sidebar-border" />
      <nav aria-label="Section" className="flex-1 space-y-5 overflow-y-auto">
        {NAV[role].map((group) => (
          <div key={group.group}>
            <p className="px-2 pb-2 text-[10px] font-semibold tracking-widest text-sidebar-foreground/60 uppercase">
              {group.group}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    activeOptions={{ exact: item.to.split("/").length === 2 }}
                    activeProps={{
                      className: "bg-sidebar-accent text-sidebar-accent-foreground",
                    }}
                    className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="rounded-md border border-sidebar-border bg-sidebar-accent/50 p-3 text-xs">
        <p className="font-semibold truncate">{session?.user.name ?? "—"}</p>
        <p className="text-sidebar-foreground/70 truncate">
          {session?.user.designation ?? session?.user.citizenId ?? role}
        </p>
        <div className="mt-2.5 flex flex-col gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start border-sidebar-border bg-sidebar-accent/30 text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={() => setChangePasswordOpen(true)}
          >
            <KeyRound className="mr-1.5 size-3.5" aria-hidden /> Change Password
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={() => {
              logout();
              navigate({ to: "/auth/login", replace: true });
            }}
          >
            <LogOut className="mr-1.5 size-3.5" aria-hidden /> Sign out
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 w-64">{sidebar}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Tricolor Ribbon */}
        <div className="h-1 w-full bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808]" />

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation">
                  <Menu className="size-4" aria-hidden />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 border-none p-0">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                {sidebar}
              </SheetContent>
            </Sheet>
            <div className="min-w-0">
              {breadcrumb && (
                <nav aria-label="Breadcrumb" className="truncate text-xs text-muted-foreground">
                  {breadcrumb.join(" / ")}
                </nav>
              )}
              <h1 className="truncate text-base font-semibold">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setQuickAccessOpen(true)}
              className="gap-1 text-xs border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold h-8"
            >
              <Sparkles className="size-3 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Quick Access Hub</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDbModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground h-8"
              title="Manage persistent database"
            >
              <Database className="size-3.5 text-primary" />
              <span>Database</span>
            </Button>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              SQL DB Active
            </span>

            {/* Prominent Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-2 py-1 text-xs font-semibold border border-slate-200 dark:border-slate-700 h-8 transition-colors"
                  title="Change Language / ભાષા બદલો / மொழியை மாற்றவும்"
                >
                  <Globe className="size-3.5 text-primary" />
                  <span className="text-[11px] font-medium hidden sm:inline">
                    {languages.find((l) => l.code === locale)?.nativeName || "Language"}
                  </span>
                  <ChevronDown className="size-2.5 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36 bg-popover">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLocale(lang.code)}
                    className={`flex items-center justify-between cursor-pointer text-xs py-1.5 ${
                      locale === lang.code ? "bg-primary/10 text-primary font-bold" : ""
                    }`}
                  >
                    <span>{lang.nativeName}</span>
                    <span className="text-[10px] text-muted-foreground uppercase font-mono">{lang.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {actions}

            {/* Notification Drawer with Sound, Push, and Tabs */}
            <NotificationHubDrawer />
          </div>
        </header>
        <main className="min-w-0 flex-1 p-3 pb-24 sm:p-6 lg:pb-6">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar (Phone Multi-Display Support) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t bg-card/95 px-2 backdrop-blur-md lg:hidden shadow-lg"
      >
        {MOBILE_BOTTOM_NAV[role]?.map((item) => {
          const isActive = pathname === item.to;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2.5 rounded-xl text-[10px] font-semibold transition-all ${
                isActive
                  ? "text-primary font-bold scale-105"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? "bg-primary/10 text-primary" : ""}`}>
                <Icon className="size-4 shrink-0" />
              </div>
              <span className="truncate max-w-[68px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <DatabaseManagerModal open={dbModalOpen} onOpenChange={setDbModalOpen} />
      <QuickAccessMenu open={quickAccessOpen} onOpenChange={setQuickAccessOpen} />
      <NotificationPermissionModal />
      <ChangePasswordModal
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
        identifier={session?.user?.email || session?.user?.citizenId}
        userName={session?.user?.name}
      />
    </div>
  );
}
