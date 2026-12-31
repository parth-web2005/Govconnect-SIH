import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, CheckCheck, Clock, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { notificationService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/citizen/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — GovConnect" },
      {
        name: "description",
        content: "Real-time updates regarding your applications, consents, and verification requests.",
      },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const version = useStoreVersion();
  const notifApi = useApi(() => notificationService.list(), [version]);
  const notifs = notifApi.data ?? [];

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllRead();
      toast.success("All notifications marked as read.");
      notifApi.reload();
    } catch {
      toast.error("Failed to mark notifications.");
    }
  };

  const handleMarkOne = async (id: string) => {
    try {
      await notificationService.markRead(id);
      notifApi.reload();
    } catch {
      // ignore
    }
  };

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const filteredNotifs = notifs.filter((n) => {
    if (selectedCategory === "ALL") return true;
    return n.category === selectedCategory || (selectedCategory === "SCHOLARSHIP" && n.type === "SCHOLARSHIP_ALERT");
  });

  return (
    <AppShell role="CITIZEN" title="Notifications & Government Advisories" breadcrumb={["Citizen", "Notifications"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Notification & Government Notice Hub"
          description="Real-time scholarship announcements, official government gazette circulars, exam/recruitment notices, and application verification milestones."
          actions={
            notifs.some((n) => !n.read) ? (
              <Button variant="outline" size="sm" onClick={handleMarkAll} className="gap-1.5 text-xs">
                <CheckCheck className="size-3.5" /> Mark all as read
              </Button>
            ) : undefined
          }
        />

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b pb-3">
          {[
            { id: "ALL", label: `All Alerts (${notifs.length})` },
            { id: "SCHOLARSHIP", label: "Scholarships 🎓" },
            { id: "NOTICE", label: "Government Circulars 📢" },
            { id: "EXAM_JOB", label: "Jobs & Rozgar 💼" },
            { id: "APPLICATION", label: "Applications ⚡" },
          ].map((tab) => (
            <Button
              key={tab.id}
              variant={selectedCategory === tab.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(tab.id)}
              className="text-xs h-8"
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {notifApi.loading && <LoadingState rows={4} />}
        {notifApi.error && <ErrorState error={notifApi.error} onRetry={notifApi.reload} />}

        {!notifApi.loading && filteredNotifs.length === 0 && (
          <EmptyState
            title="No Notifications in this Category"
            description="You are all caught up! New scholarship and circular notices will appear here automatically."
          />
        )}

        {!notifApi.loading && filteredNotifs.length > 0 && (
          <div className="space-y-2.5">
            {filteredNotifs.map((n) => (
              <Card
                key={n.notificationId}
                className={cn(
                  "transition-colors",
                  !n.read ? "border-primary/40 bg-primary/5" : "bg-card",
                )}
              >
                <CardContent className="flex items-start justify-between gap-3 p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "mt-0.5 flex size-8 items-center justify-center rounded-full text-xs shrink-0",
                        n.category === "SCHOLARSHIP"
                          ? "bg-primary text-white"
                          : n.category === "NOTICE"
                            ? "bg-amber-600 text-white"
                            : n.category === "EXAM_JOB"
                              ? "bg-emerald-600 text-white"
                              : !n.read
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Bell className="size-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-foreground">{n.title}</h4>
                        {n.priority === "URGENT" && (
                          <span className="rounded bg-rose-600/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 border border-rose-600/20">
                            URGENT
                          </span>
                        )}
                        {n.priority === "HIGH" && (
                          <span className="rounded bg-amber-600/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-600/20">
                            HIGH PRIORITY
                          </span>
                        )}
                        {!n.read && (
                          <span className="size-2 rounded-full bg-primary" title="Unread" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground/80">{formatDate(n.createdAt)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {n.link && (
                      <Button asChild size="sm" className="h-8 text-xs bg-primary text-white gap-1">
                        <Link to={n.link} onClick={() => handleMarkOne(n.notificationId)}>
                          {n.actionLabel || "View / Apply"} <ExternalLink className="size-3" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
