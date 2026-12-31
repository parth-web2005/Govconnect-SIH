import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLiveActivity } from "@/hooks/usePlatform";
import { formatTime } from "@/utils/format";
import { cn } from "@/lib/utils";

const levelClass = {
  INFO: "text-info",
  SUCCESS: "text-success",
  WARN: "text-warning-foreground",
  ERROR: "text-destructive",
} as const;

export function LiveActivityPanel({ height = "h-80" }: { height?: string }) {
  const events = useLiveActivity();

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="flex-row items-center justify-between gap-2 border-b bg-surface px-4 py-3">
        <CardTitle className="text-sm">Live Integration Activity</CardTitle>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="pulse-dot size-1.5 rounded-full bg-success" aria-hidden />
          streaming
        </span>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className={cn(height)}>
          <ul className="divide-y font-mono text-xs" aria-live="polite">
            {events.length === 0 && (
              <li className="px-4 py-6 text-center text-muted-foreground">
                No activity yet. Trigger an action to see gateway events.
              </li>
            )}
            {events.map((e) => (
              <li key={e.id} className="flex gap-3 px-4 py-2">
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {formatTime(e.timestamp)}
                </span>
                <span className={cn("min-w-0 flex-1 break-words", levelClass[e.level])}>
                  {e.message}
                </span>
                {e.requestId && (
                  <span className="hidden shrink-0 text-muted-foreground sm:inline">
                    {e.requestId}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
