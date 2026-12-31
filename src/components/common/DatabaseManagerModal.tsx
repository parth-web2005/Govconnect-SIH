import { useState } from "react";
import {
  Database,
  Download,
  FileCheck2,
  FolderLock,
  HardDrive,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { db, resetDb } from "@/mock/store";
import { saveDatabase } from "@/services/db";
import { useStoreVersion } from "@/hooks/usePlatform";

interface DatabaseManagerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DatabaseManagerModal({ open, onOpenChange }: DatabaseManagerModalProps) {
  const version = useStoreVersion();
  const [importing, setImporting] = useState(false);

  const stats = [
    { label: "Government IDs", count: db.governmentIds?.length ?? 0, icon: FolderLock },
    { label: "Government Forms", count: db.governmentForms?.length ?? 0, icon: FileCheck2 },
    { label: "Applications", count: db.applications?.length ?? 0, icon: FileCheck2 },
    { label: "Workflows", count: db.workflows?.length ?? 0, icon: RefreshCw },
    { label: "Consents", count: db.consents?.length ?? 0, icon: ShieldCheck },
    { label: "Audit Logs", count: db.auditLogs?.length ?? 0, icon: Database },
  ];

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `govconnect_database_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Database exported as JSON.");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.citizen && parsed.governmentIds) {
          Object.assign(db, parsed);
          saveDatabase(db);
          toast.success("Database restored successfully from JSON.");
          onOpenChange(false);
        } else {
          toast.error("Invalid database JSON structure.");
        }
      } catch {
        toast.error("Failed to parse JSON file.");
      } finally {
        setImporting(false);
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset the database to default SIH demo state? All newly created records will be refreshed.")) {
      resetDb();
      toast.success("Database reset to default seed state.");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="size-5 text-primary" /> Persistent Database Manager
          </DialogTitle>
          <DialogDescription>
            GovConnect maintains a persistent browser database layer. All IDs, applications, and workflows are
            stored persistently and survive page refreshes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          {/* Storage Details Banner */}
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center gap-2.5">
              <HardDrive className="size-4 text-primary" />
              <div>
                <p className="font-semibold text-foreground">Storage Engine</p>
                <p className="text-[10px] text-muted-foreground">Persistent Local Storage (Schema v2)</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
              Active & Synced
            </span>
          </div>

          {/* Counts Grid */}
          <div className="grid grid-cols-3 gap-2">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-md border bg-card p-2.5 text-center">
                  <Icon className="mx-auto size-3.5 text-muted-foreground" />
                  <p className="mt-1 font-mono text-base font-bold text-foreground">{stat.count}</p>
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                </div>
              );
            })}
          </div>

          {/* Database Operations */}
          <div className="rounded-lg border bg-card p-3 space-y-2">
            <h4 className="font-semibold text-foreground">Database Tools & Utilities</h4>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleExport} className="h-8 text-xs">
                <Download className="mr-1 size-3.5" /> Export JSON
              </Button>

              <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent hover:text-accent-foreground">
                <Upload className="mr-1 size-3.5" /> {importing ? "Importing..." : "Import JSON"}
                <input type="file" className="hidden" accept=".json" onChange={handleImport} />
              </label>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  window.location.href = "/admin/data-model";
                }}
                className="h-8 text-xs border-primary/30 text-primary hover:bg-primary/10"
              >
                <Database className="mr-1 size-3.5" /> View ER Diagram
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="h-8 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <RotateCcw className="mr-1 size-3.5" /> Reset Local Vault
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
