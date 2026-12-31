import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Layers,
  Megaphone,
  Radio,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { useStoreVersion } from "@/hooks/usePlatform";
import {
  db,
  pushNotification,
  pushActivity,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
} from "@/mock/store";
import { cn } from "@/lib/utils";
import type { NotificationCategory, NotificationType } from "@/types";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const CATEGORY_ICONS: Record<string, typeof Bell> = {
  SCHOLARSHIP: GraduationCap,
  NOTICE: Megaphone,
  EXAM_JOB: FileText,
  APPLICATION: Layers,
  DOCUMENT: FileText,
  SYSTEM: ShieldAlert,
};

const CATEGORY_COLORS: Record<string, string> = {
  SCHOLARSHIP: "bg-emerald-100 text-emerald-800 border-emerald-200",
  NOTICE: "bg-blue-100 text-blue-800 border-blue-200",
  EXAM_JOB: "bg-purple-100 text-purple-800 border-purple-200",
  APPLICATION: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DOCUMENT: "bg-teal-100 text-teal-800 border-teal-200",
  SYSTEM: "bg-amber-100 text-amber-800 border-amber-200",
};

export function NotificationHubDrawer() {
  const { session } = useAuth();
  useStoreVersion();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"inbox" | "broadcast">("inbox");
  const [filter, setFilter] = useState<"all" | "unread" | "urgent">("all");

  // Broadcast Form State
  const [targetAudience, setTargetAudience] = useState<"ALL" | "CITIZEN" | "OFFICER" | "ADMIN">("ALL");
  const [category, setCategory] = useState<NotificationCategory>("NOTICE");
  const [priority, setPriority] = useState<"NORMAL" | "HIGH" | "URGENT">("HIGH");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const currentUserId = session?.user.userId ?? "USR-003";
  const userRole = session?.user.role ?? "ADMIN";

  // Notifications relevant to current user or broadcast
  const userNotifications = db.notifications.filter((n) => {
    if (userRole === "ADMIN") return true; // Admins can view all notifications in the system
    return n.userId === currentUserId || n.userId === "ALL";
  });

  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const filteredList = userNotifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "urgent") return n.priority === "URGENT" || n.priority === "HIGH";
    return true;
  });

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
    toast.success("All notifications marked as read.");
  };

  const handleToggleRead = (id: string, currentRead: boolean) => {
    if (!currentRead) {
      markNotificationRead(id);
      toast.success("Notification marked as read.");
    }
  };

  const handleDelete = (id: string) => {
    removeNotification(id);
    toast.success("Notification removed.");
  };

  const applyTemplate = (tTitle: string, tMessage: string, tCat: NotificationCategory, tPri: "NORMAL" | "HIGH" | "URGENT") => {
    setTitle(tTitle);
    setMessage(tMessage);
    setCategory(tCat);
    setPriority(tPri);
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error("Please fill in both title and message.");
      return;
    }

    setIsSending(true);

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

      // If broadcasting to ALL, push to all known user IDs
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
        `Dispatched ${priority} broadcast: "${title.trim()}" to ${targetAudience}`,
        priority === "URGENT" ? "WARN" : "SUCCESS",
      );

      toast.success(`Broadcast dispatched to ${targetAudience === "ALL" ? "All Users" : targetAudience}!`, {
        description: `Recipients received: "${title.trim()}"`,
      });

      // Reset form
      setTitle("");
      setMessage("");
      setActiveTab("inbox");
    } catch {
      toast.error("Failed to dispatch broadcast message.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative h-8 w-8 text-foreground hover:bg-muted"
          aria-label={`Notification Hub (${unreadCount} unread)`}
          title="Notification & Message Hub"
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-red-600 text-[9px] font-bold text-white shadow-sm animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col h-full bg-background border-l">
        {/* Header */}
        <SheetHeader className="p-4 border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Radio className="size-4 animate-pulse" />
              </div>
              <div>
                <SheetTitle className="text-sm font-bold flex items-center gap-2">
                  Message & Notification Hub
                </SheetTitle>
                <p className="text-[11px] text-muted-foreground">Real-time alerts, notices & communications</p>
              </div>
            </div>
            {unreadCount > 0 && (
              <Badge className="bg-red-500/10 text-red-700 border-red-200 border text-[10px]">
                {unreadCount} unread
              </Badge>
            )}
          </div>
        </SheetHeader>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-0">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "inbox" | "broadcast")} className="flex-1 flex flex-col min-h-0">
            <div className="px-4 pt-3 border-b pb-2 flex items-center justify-between bg-muted/10">
              <TabsList className="grid grid-cols-2 h-8 w-48">
                <TabsTrigger value="inbox" className="text-xs">
                  Alerts ({userNotifications.length})
                </TabsTrigger>
                <TabsTrigger value="broadcast" className="text-xs gap-1">
                  <Send className="size-3" /> Broadcast
                </TabsTrigger>
              </TabsList>
              {activeTab === "inbox" && unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMarkAllRead}
                  className="h-7 text-[11px] text-muted-foreground hover:text-foreground gap-1 px-2"
                >
                  <CheckCheck className="size-3" /> Read all
                </Button>
              )}
            </div>

            {/* TAB 1: INBOX */}
            <TabsContent value="inbox" className="flex-1 flex flex-col min-h-0 m-0">
              {/* Filter Bar */}
              <div className="px-4 py-2 border-b flex items-center gap-1.5 bg-muted/5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mr-1">Filter:</span>
                {[
                  { id: "all", label: "All" },
                  { id: "unread", label: `Unread (${unreadCount})` },
                  { id: "urgent", label: "Urgent/High" },
                ].map((item) => (
                  <Button
                    key={item.id}
                    variant={filter === item.id ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilter(item.id as typeof filter)}
                    className="h-6 text-[10px] px-2"
                  >
                    {item.label}
                  </Button>
                ))}
              </div>

              {/* Notification List */}
              <div className="flex-1 overflow-y-auto divide-y divide-border/60">
                {filteredList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground space-y-2">
                    <CheckCircle2 className="size-8 text-emerald-500/50" />
                    <p className="text-xs font-semibold">No notifications</p>
                    <p className="text-[11px] text-muted-foreground">You are all caught up with current alerts.</p>
                  </div>
                ) : (
                  filteredList.map((notif) => {
                    const CatIcon = CATEGORY_ICONS[notif.category ?? "NOTICE"] ?? Bell;
                    const catColor = CATEGORY_COLORS[notif.category ?? "NOTICE"] ?? "bg-slate-100 text-slate-800";
                    const isUrgent = notif.priority === "URGENT" || notif.priority === "HIGH";

                    return (
                      <div
                        key={notif.notificationId}
                        className={cn(
                          "p-3.5 flex items-start gap-3 transition-colors hover:bg-muted/40 relative group",
                          !notif.read ? "bg-primary/5 border-l-2 border-primary" : "bg-card",
                        )}
                      >
                        <div className={cn("p-2 rounded-lg shrink-0 mt-0.5 border", catColor)}>
                          <CatIcon className="size-3.5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className={cn("text-[9px] font-bold rounded px-1.5 py-0.2 border uppercase", catColor)}>
                              {notif.category ?? "NOTICE"}
                            </span>
                            {isUrgent && (
                              <Badge className="bg-red-600 text-white text-[9px] px-1 py-0 h-4">
                                {notif.priority}
                              </Badge>
                            )}
                            <span className="text-[10px] text-muted-foreground ml-auto">
                              {timeAgo(notif.createdAt)}
                            </span>
                          </div>

                          <h4 className={cn("text-xs font-semibold leading-tight", !notif.read ? "text-foreground font-bold" : "text-foreground/80")}>
                            {notif.title}
                          </h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                            {notif.message}
                          </p>

                          {/* Action Link if provided */}
                          {notif.link && (
                            <Link
                              to={notif.link}
                              onClick={() => setIsOpen(false)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary mt-1.5 hover:underline"
                            >
                              {notif.actionLabel ?? "View Details"} <ExternalLink className="size-2.5" />
                            </Link>
                          )}

                          {/* Quick action buttons */}
                          <div className="flex items-center gap-2 mt-2 pt-1 border-t border-border/40">
                            {!notif.read ? (
                              <button
                                onClick={() => handleToggleRead(notif.notificationId, notif.read)}
                                className="text-[10px] text-primary flex items-center gap-1 hover:underline font-medium"
                              >
                                <Check className="size-3" /> Mark read
                              </button>
                            ) : (
                              <span className="text-[10px] text-muted-foreground">Read</span>
                            )}
                            <button
                              onClick={() => handleDelete(notif.notificationId)}
                              className="text-[10px] text-muted-foreground hover:text-destructive flex items-center gap-1 ml-auto"
                            >
                              <Trash2 className="size-2.5" /> Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </TabsContent>

            {/* TAB 2: BROADCAST MESSAGE FORM */}
            <TabsContent value="broadcast" className="flex-1 overflow-y-auto p-4 space-y-4 m-0">
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-primary">
                  <Megaphone className="size-3.5" /> Government Broadcast Dispatcher
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Send real-time alerts or notices to citizens, officers, or the entire portal. Messages reflect instantly in their notification feeds.
                </p>
              </div>

              {/* Preset Templates */}
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Quick Preset Bulletins:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto py-1 px-2 text-[10px] justify-start text-left"
                    onClick={() =>
                      applyTemplate(
                        "Portal Scheduled Maintenance Notice",
                        "The Interoperability Hub will undergo regular maintenance tonight from 11:30 PM to 01:00 AM IST. API verification latency may increase temporarily.",
                        "SYSTEM",
                        "HIGH",
                      )
                    }
                  >
                    🛠️ Server Maintenance
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto py-1 px-2 text-[10px] justify-start text-left"
                    onClick={() =>
                      applyTemplate(
                        "Post-Matric Scholarship Window Extended",
                        "The deadline for submitting income & caste corroboration certificates for the National Post-Matric Scholarship has been extended to 31st October.",
                        "SCHOLARSHIP",
                        "NORMAL",
                      )
                    }
                  >
                    🎓 Scholarship Notice
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto py-1 px-2 text-[10px] justify-start text-left"
                    onClick={() =>
                      applyTemplate(
                        "Urgent: Action Required on Pending Applications",
                        "Officers are requested to expedite pending caste and income verification requests under Public Grievance SLA rules.",
                        "NOTICE",
                        "URGENT",
                      )
                    }
                  >
                    ⚠️ Officer Expedite
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto py-1 px-2 text-[10px] justify-start text-left"
                    onClick={() =>
                      applyTemplate(
                        "Aadhaar OTP Re-Verification Protocol Active",
                        "CERT-In security guidelines mandate periodic biometric / OTP corroboration before issuing domicile certificates.",
                        "SYSTEM",
                        "URGENT",
                      )
                    }
                  >
                    🛡️ Security Protocol
                  </Button>
                </div>
              </div>

              {/* Broadcast Form */}
              <form onSubmit={handleSendBroadcast} className="space-y-3 pt-2 border-t">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-foreground">Target Audience</label>
                    <Select value={targetAudience} onValueChange={(v) => setTargetAudience(v as typeof targetAudience)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Audience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">Everyone (Public)</SelectItem>
                        <SelectItem value="CITIZEN">Citizens Only</SelectItem>
                        <SelectItem value="OFFICER">Verification Officers</SelectItem>
                        <SelectItem value="ADMIN">System Admins</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-foreground">Priority</label>
                    <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NORMAL">Normal</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="URGENT">Urgent (Critical)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-foreground">Category</label>
                  <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NOTICE">Official Government Notice</SelectItem>
                      <SelectItem value="SCHOLARSHIP">Scholarship Alert</SelectItem>
                      <SelectItem value="EXAM_JOB">Exam / Recruitment Alert</SelectItem>
                      <SelectItem value="SYSTEM">System & API Alert</SelectItem>
                      <SelectItem value="DOCUMENT">Document Issuance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-foreground">Notice Title</label>
                  <Input
                    placeholder="e.g. Scheduled Maintenance / Scholarship Update"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-8 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-foreground">Message Body</label>
                  <Textarea
                    placeholder="Enter full notice or communication details..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                    className="text-xs resize-none"
                    required
                  />
                </div>

                {/* Live Preview */}
                {title && (
                  <div className="rounded-lg border p-2.5 bg-muted/20 space-y-1">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">Recipient Preview</span>
                    <p className="text-xs font-semibold text-foreground">{title}</p>
                    <p className="text-[11px] text-muted-foreground">{message || "No body text entered."}</p>
                  </div>
                )}

                <Button type="submit" disabled={isSending} className="w-full text-xs h-8 gap-1.5 font-semibold">
                  <Send className="size-3.5" /> Dispatch Broadcast Notification
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="p-3 border-t bg-muted/20 flex items-center justify-between">
          <Link
            to="/admin/hub"
            onClick={() => setIsOpen(false)}
            className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline"
          >
            Open Full Interoperability Hub <ArrowRight className="size-3" />
          </Link>
          <span className="text-[10px] text-muted-foreground font-mono">v2.4 Live</span>
        </div>
      </SheetContent>
    </Sheet>
  );
}
