import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  FileText,
  Filter,
  GraduationCap,
  Layers,
  Megaphone,
  Network,
  Radio,
  RefreshCcw,
  Search,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStoreVersion } from "@/hooks/usePlatform";
import {
  db,
  pushNotification,
  pushActivity,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
} from "@/mock/store";
import { formatDate, formatTime } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { NotificationCategory, NotificationType } from "@/types";

export const Route = createFileRoute("/admin/hub")({
  head: () => ({
    meta: [
      { title: "Message & Notification Hub — Admin Console | GovConnect" },
      {
        name: "description",
        content: "National Interoperability message exchange and government broadcast notification hub.",
      },
    ],
  }),
  component: AdminNotificationHubPage,
});

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// Simulated inter-department message exchange queue
interface InterDeptMessage {
  id: string;
  sourceDept: string;
  targetDept: string;
  protocol: string;
  purpose: string;
  status: "DELIVERED" | "ACKNOWLEDGED" | "IN_TRANSIT";
  latencyMs: number;
  timestamp: string;
}

const INITIAL_EXCHANGE: InterDeptMessage[] = [
  {
    id: "MSG-9021",
    sourceDept: "Revenue Department",
    targetDept: "Social Welfare",
    protocol: "REST / TLS 1.3",
    purpose: "Income & Land Asset Verification Callback",
    status: "ACKNOWLEDGED",
    latencyMs: 142,
    timestamp: new Date(Date.now() - 4 * 60000).toISOString(),
  },
  {
    id: "MSG-9020",
    sourceDept: "Social Welfare",
    targetDept: "Education Department",
    protocol: "REST / JWT",
    purpose: "OBC Post-Matric Scholarship Eligibility Cross-Check",
    status: "DELIVERED",
    latencyMs: 185,
    timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
  },
  {
    id: "MSG-9019",
    sourceDept: "Transport Department",
    targetDept: "Revenue Department",
    protocol: "REST / API_KEY",
    purpose: "Vehicle Ownership & Address Corroboration",
    status: "ACKNOWLEDGED",
    latencyMs: 220,
    timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
  },
  {
    id: "MSG-9018",
    sourceDept: "Health Department",
    targetDept: "Social Welfare",
    protocol: "REST / OAuth2",
    purpose: "Disability Certificate Medical Board Verification",
    status: "DELIVERED",
    latencyMs: 160,
    timestamp: new Date(Date.now() - 42 * 60000).toISOString(),
  },
];

function AdminNotificationHubPage() {
  useStoreVersion();

  // Form State
  const [targetAudience, setTargetAudience] = useState<"ALL" | "CITIZEN" | "OFFICER" | "ADMIN">("ALL");
  const [category, setCategory] = useState<NotificationCategory>("NOTICE");
  const [priority, setPriority] = useState<"NORMAL" | "HIGH" | "URGENT">("HIGH");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isDispatching, setIsDispatching] = useState(false);

  // Table Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [audienceFilter, setAudienceFilter] = useState("ALL");

  // Inter-dept messages
  const [exchanges, setExchanges] = useState<InterDeptMessage[]>(INITIAL_EXCHANGE);

  const notifications = db.notifications;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const urgentCount = notifications.filter((n) => n.priority === "URGENT" || n.priority === "HIGH").length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const matchSearch =
        !searchQuery ||
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.message.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = categoryFilter === "ALL" || n.category === categoryFilter;
      const matchAud =
        audienceFilter === "ALL" ||
        (audienceFilter === "CITIZEN" && (n.userId === "USR-001" || n.userId === "ALL")) ||
        (audienceFilter === "OFFICER" && (n.userId === "USR-002" || n.userId === "ALL")) ||
        (audienceFilter === "ADMIN" && (n.userId === "USR-003" || n.userId === "ALL"));
      return matchSearch && matchCat && matchAud;
    });
  }, [notifications, searchQuery, categoryFilter, audienceFilter]);

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error("Please provide both a notice title and message content.");
      return;
    }

    setIsDispatching(true);
    try {
      const typeMapping: Record<NotificationCategory, NotificationType> = {
        SCHOLARSHIP: "SCHOLARSHIP_ALERT",
        NOTICE: "GOVERNMENT_NOTICE",
        EXAM_JOB: "EXAM_JOB_ALERT",
        APPLICATION: "APPLICATION_SUBMITTED",
        DOCUMENT: "DOCUMENT_ISSUED",
        SYSTEM: "API_FAILURE",
      };

      const notifType = typeMapping[category] ?? "GOVERNMENT_NOTICE";

      const targetUserIds =
        targetAudience === "ALL"
          ? ["USR-001", "USR-002", "USR-003"]
          : targetAudience === "CITIZEN"
          ? ["USR-001"]
          : targetAudience === "OFFICER"
          ? ["USR-002"]
          : ["USR-003"];

      targetUserIds.forEach((uid) => {
        pushNotification({
          userId: uid,
          type: notifType,
          category,
          priority,
          title: title.trim(),
          message: message.trim(),
        });
      });

      pushActivity(
        `[Broadcast Hub] Dispatched ${priority} alert: "${title.trim()}" to ${targetAudience}`,
        priority === "URGENT" ? "WARN" : "SUCCESS",
      );

      toast.success("Broadcast successfully dispatched!", {
        description: `Delivered to target audience: ${targetAudience === "ALL" ? "All Citizens & Officers" : targetAudience}`,
      });

      setTitle("");
      setMessage("");
    } catch {
      toast.error("Error dispatching broadcast.");
    } finally {
      setIsDispatching(false);
    }
  };

  const applyPreset = (
    pTitle: string,
    pMessage: string,
    pCategory: NotificationCategory,
    pPriority: "NORMAL" | "HIGH" | "URGENT",
    pAudience: "ALL" | "CITIZEN" | "OFFICER" | "ADMIN" = "ALL",
  ) => {
    setTitle(pTitle);
    setMessage(pMessage);
    setCategory(pCategory);
    setPriority(pPriority);
    setTargetAudience(pAudience);
    toast.info("Preset loaded into broadcast form.");
  };

  const handleSimulateCrossDeptMessage = () => {
    const depts = [
      "Revenue Department",
      "Education Department",
      "Health Department",
      "Social Welfare",
      "Transport Department",
    ];
    const src = depts[Math.floor(Math.random() * depts.length)] ?? "Revenue Department";
    let dst = depts[Math.floor(Math.random() * depts.length)] ?? "Social Welfare";
    while (dst === src) {
      dst = depts[Math.floor(Math.random() * depts.length)] ?? "Education Department";
    }

    const newMsg: InterDeptMessage = {
      id: `MSG-${Math.floor(1000 + Math.random() * 9000)}`,
      sourceDept: src,
      targetDept: dst,
      protocol: "REST / TLS 1.3",
      purpose: "Automated Certificate Corroboration Query",
      status: "ACKNOWLEDGED",
      latencyMs: Math.floor(Math.random() * 150) + 70,
      timestamp: new Date().toISOString(),
    };

    setExchanges((prev) => [newMsg, ...prev.slice(0, 7)]);
    pushActivity(`Inter-department handshake: ${src} → ${dst} (${newMsg.latencyMs}ms)`, "INFO", newMsg.id);
    toast.success(`Inter-department handshake complete: ${src} → ${dst} (${newMsg.latencyMs}ms)`);
  };

  return (
    <AppShell role="ADMIN" title="Message & Notification Hub" breadcrumb={["Admin", "Notification Hub"]}>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Central Communication & Data Exchange Console"
          title="Message & Notification Hub"
          description="Dispatch national broadcasts, broadcast emergency notices to citizens and field officers, and supervise cross-department interoperability message handshakes in real time."
          actions={
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSimulateCrossDeptMessage}
                className="gap-1.5 text-xs border-primary/30 text-primary hover:bg-primary/10"
              >
                <Network className="size-3.5" /> Simulate Inter-Dept Message
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  markAllNotificationsRead();
                  toast.success("All notifications marked as read.");
                }}
                className="gap-1.5 text-xs"
              >
                <CheckCheck className="size-3.5" /> Read All
              </Button>
            </div>
          }
        />

        {/* Top Operational Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active Broadcasts"
            value={notifications.length}
            icon={Megaphone}
            tone="default"
            hint="System-wide messages"
          />
          <StatCard
            label="Unread Alerts"
            value={unreadCount}
            icon={Bell}
            tone={unreadCount > 0 ? "warning" : "success"}
            hint="Pending user acknowledgment"
          />
          <StatCard
            label="Urgent & High Priority"
            value={urgentCount}
            icon={ShieldAlert}
            tone={urgentCount > 0 ? "danger" : "default"}
            hint="Requiring immediate action"
          />
          <StatCard
            label="Inter-Dept Messages"
            value={exchanges.length}
            icon={Network}
            tone="info"
            hint="Active cross-dept channels"
          />
        </div>

        {/* Quick Emergency Bulletins */}
        <Card className="bg-gradient-to-r from-slate-900 via-primary/95 to-slate-900 text-white border-none shadow-md">
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="flex size-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                    One-Click Emergency Broadcast Presets
                  </span>
                </div>
                <p className="text-sm font-semibold">Instantly broadcast verified government bulletins across all state channels</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 gap-1.5"
                  onClick={() =>
                    applyPreset(
                      "Critical: Scheduled Server Maintenance Tonight",
                      "The National Interoperability Hub will undergo core maintenance from 11:30 PM to 01:00 AM IST. Application processing and Digilocker verification may experience slight delays.",
                      "SYSTEM",
                      "HIGH",
                      "ALL",
                    )
                  }
                >
                  🛠️ Server Maintenance
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 gap-1.5"
                  onClick={() =>
                    applyPreset(
                      "National Scholarship Scheme: Corroboration Extended",
                      "Students applying for Post-Matric Scholarship schemes can now submit income and category certificates until 31st October without late penalty.",
                      "SCHOLARSHIP",
                      "NORMAL",
                      "CITIZEN",
                    )
                  }
                >
                  🎓 Scholarship Notice
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 gap-1.5"
                  onClick={() =>
                    applyPreset(
                      "Officer Advisory: Priority Clearance for Domicile Queues",
                      "All verification officers are instructed to expedite pending caste and domicile corroborations adhering to the 48-hour Citizen Charter SLA.",
                      "NOTICE",
                      "URGENT",
                      "OFFICER",
                    )
                  }
                >
                  ⚡ Expedite Officer Queue
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dispatch Form and Inter-Dept Queue */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Dispatcher Form (7 cols) */}
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3 pt-4 border-b">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Radio className="size-4 text-primary animate-pulse" />
                Government Broadcast & Notice Dispatcher
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleDispatch} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Target Audience</label>
                    <Select value={targetAudience} onValueChange={(v) => setTargetAudience(v as typeof targetAudience)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Audience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">Public (All Citizens & Officers)</SelectItem>
                        <SelectItem value="CITIZEN">Citizens Only</SelectItem>
                        <SelectItem value="OFFICER">Verification Officers Only</SelectItem>
                        <SelectItem value="ADMIN">System Administrators</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Category</label>
                    <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NOTICE">Official Notice</SelectItem>
                        <SelectItem value="SCHOLARSHIP">Scholarship Alert</SelectItem>
                        <SelectItem value="EXAM_JOB">Exam / Recruitment</SelectItem>
                        <SelectItem value="SYSTEM">System & API Bulletin</SelectItem>
                        <SelectItem value="DOCUMENT">Document Issuance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Priority Level</label>
                    <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NORMAL">Normal</SelectItem>
                        <SelectItem value="HIGH">High (Prominent)</SelectItem>
                        <SelectItem value="URGENT">Urgent (Flash Notice)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Notice Title</label>
                  <Input
                    placeholder="e.g. Mandatory Biometric Re-Authentication / Scholarship Window Open"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Notice Content / Communication</label>
                  <Textarea
                    placeholder="Write the complete communication, instructions, and reference IDs for target recipients..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    className="text-xs resize-none"
                    required
                  />
                </div>

                {/* Visual Preview */}
                {title && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Live Recipient Preview</span>
                      <Badge className={cn("text-[9px] px-1.5 py-0", priority === "URGENT" ? "bg-red-600 text-white" : "bg-primary text-primary-foreground")}>
                        {priority}
                      </Badge>
                    </div>
                    <p className="text-xs font-bold text-foreground">{title}</p>
                    <p className="text-[11px] text-muted-foreground">{message || "No content entered yet."}</p>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between">
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <ShieldCheck className="size-3.5 text-emerald-600" />
                    Digitally signed with Sarvjan Saathi HSM key
                  </p>
                  <Button type="submit" disabled={isDispatching} className="gap-2 text-xs font-semibold">
                    <Send className="size-3.5" /> Dispatch Real-Time Broadcast
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Inter-Department Handshake Stream (5 cols) */}
          <Card className="lg:col-span-5 flex flex-col">
            <CardHeader className="pb-3 pt-4 border-b flex flex-row items-center justify-between">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Network className="size-4 text-primary" />
                Inter-Department Message Stream
              </CardTitle>
              <Badge variant="outline" className="text-[10px] border-emerald-300 bg-emerald-50 text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500 inline-block mr-1 animate-pulse" /> Live Handshake
              </Badge>
            </CardHeader>
            <CardContent className="pt-3 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                {exchanges.map((item) => (
                  <div key={item.id} className="rounded-lg border p-3 text-xs bg-muted/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-muted-foreground">{item.id}</span>
                      <span className="rounded bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 text-[9px] font-bold">
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-foreground">
                      <span className="truncate max-w-[130px]">{item.sourceDept}</span>
                      <ArrowRight className="size-3 text-muted-foreground shrink-0" />
                      <span className="truncate max-w-[130px]">{item.targetDept}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">{item.purpose}</p>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/50">
                      <span className="font-mono">{item.protocol}</span>
                      <span className="font-mono font-semibold text-emerald-600">{item.latencyMs}ms</span>
                      <span>{timeAgo(item.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 mt-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSimulateCrossDeptMessage}
                  className="w-full text-xs gap-1.5"
                >
                  <RefreshCcw className="size-3" /> Trigger New Cross-Dept Handshake
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Master Notification Management Table */}
        <Card className="overflow-hidden">
          <CardHeader className="pb-3 pt-4 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Bell className="size-4 text-primary" /> Active Broadcasts & Notification Logs
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Manage, review, or revoke all active alerts in the Sarvjan Saathi notification database.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-48 sm:w-60">
                  <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Input
                    placeholder="Search by title or text..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-8 pl-8 text-xs"
                  />
                </div>

                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="h-8 text-xs w-32">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Categories</SelectItem>
                    <SelectItem value="NOTICE">Notice</SelectItem>
                    <SelectItem value="SCHOLARSHIP">Scholarship</SelectItem>
                    <SelectItem value="EXAM_JOB">Exam / Job</SelectItem>
                    <SelectItem value="SYSTEM">System</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={audienceFilter} onValueChange={setAudienceFilter}>
                  <SelectTrigger className="h-8 text-xs w-32">
                    <SelectValue placeholder="Audience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Audiences</SelectItem>
                    <SelectItem value="CITIZEN">Citizens</SelectItem>
                    <SelectItem value="OFFICER">Officers</SelectItem>
                    <SelectItem value="ADMIN">Admins</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs font-semibold">Priority & Category</TableHead>
                  <TableHead className="text-xs font-semibold">Title & Notice</TableHead>
                  <TableHead className="text-xs font-semibold">Target Audience</TableHead>
                  <TableHead className="text-xs font-semibold">Status</TableHead>
                  <TableHead className="text-xs font-semibold">Created</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNotifications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground text-xs">
                      No notifications matched your query.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredNotifications.map((n) => {
                    const isUrgent = n.priority === "URGENT" || n.priority === "HIGH";
                    const audienceLabel =
                      n.userId === "USR-001"
                        ? "Citizens"
                        : n.userId === "USR-002"
                        ? "Verification Officers"
                        : n.userId === "USR-003"
                        ? "Platform Admins"
                        : "All Users";

                    return (
                      <TableRow key={n.notificationId} className={cn("text-xs hover:bg-muted/30", !n.read ? "bg-primary/5" : "")}>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <Badge
                              className={cn(
                                "w-fit text-[9px] px-1.5 py-0",
                                isUrgent ? "bg-red-600 text-white" : "bg-primary/20 text-primary border-primary/30",
                              )}
                            >
                              {n.priority ?? "NORMAL"}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground uppercase font-bold">
                              {n.category ?? "NOTICE"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-md">
                            <p className="font-semibold text-foreground text-xs">{n.title}</p>
                            <p className="text-[11px] text-muted-foreground line-clamp-1">{n.message}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {audienceLabel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {n.read ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                              <CheckCircle2 className="size-3" /> Read
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 font-bold animate-pulse">
                              ● Unread
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground whitespace-nowrap text-[11px]">
                          {formatTime(n.createdAt)} · {formatDate(n.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {!n.read && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  markNotificationRead(n.notificationId);
                                  toast.success("Marked as read.");
                                }}
                                className="h-7 px-2 text-[10px] gap-1"
                              >
                                <Check className="size-2.5" /> Read
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                removeNotification(n.notificationId);
                                toast.success("Notification deleted.");
                              }}
                              className="h-7 px-2 text-[10px] text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
