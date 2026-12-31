import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useRef } from "react";
import {
  AlertCircle,
  ArrowRight,
  BadgeAlert,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  FileText,
  FileUp,
  Filter,
  HelpCircle,
  Inbox,
  LifeBuoy,
  MessageSquare,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Trash2,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { messageService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { computeFileHash } from "@/utils/security";
import type {
  DepartmentMessage,
  MessageAttachment,
  CreateMessagePayload,
} from "@/types";

export const Route = createFileRoute("/citizen/messages")({
  head: () => ({
    meta: [
      { title: "Department Messaging & Grievances — Sarvjan Saathi" },
      {
        name: "description",
        content:
          "Official citizen communications, public grievance redressal, and verified multi-department messaging with cryptographic SHA-256 file attachments.",
      },
    ],
  }),
  component: CitizenMessagesPage,
});

const DEPARTMENTS = [
  { id: "DEP-EDU", name: "Department of Higher Education" },
  { id: "DEP-REV", name: "Department of Revenue & Land Reforms" },
  { id: "DEP-HLT", name: "Ministry of Health & Family Welfare" },
  { id: "DEP-TRN", name: "Ministry of Road Transport & Highways" },
  { id: "DEP-GEN", name: "Public Grievance Redressal Cell (DoPT)" },
];

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function CitizenMessagesPage() {
  const version = useStoreVersion();
  const messagesApi = useApi(() => messageService.list(), [version]);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // New Ticket Form State
  const [deptId, setDeptId] = useState(DEPARTMENTS[0].id);
  const [category, setCategory] = useState<CreateMessagePayload["category"]>("GRIEVANCE");
  const [priority, setPriority] = useState<CreateMessagePayload["priority"]>("MEDIUM");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [attachment, setAttachment] = useState<MessageAttachment | null>(null);
  const [isHashing, setIsHashing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reply Form State
  const [replyText, setReplyText] = useState("");
  const [replyAttachment, setReplyAttachment] = useState<MessageAttachment | null>(null);
  const [isReplying, setIsReplying] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replyFileInputRef = useRef<HTMLInputElement>(null);

  const messages = useMemo(() => messagesApi.data || [], [messagesApi.data]);

  // Set default selected ticket if none selected
  const activeMessage = useMemo(() => {
    if (!messages.length) return null;
    if (selectedTicketId) {
      return messages.find((m) => m.id === selectedTicketId) || messages[0];
    }
    return messages[0];
  }, [messages, selectedTicketId]);

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      const matchSearch =
        m.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.recipientDepartmentName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === "ALL" || m.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [messages, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = messages.length;
    const open = messages.filter((m) => m.status === "OPEN" || m.status === "IN_PROGRESS").length;
    const resolved = messages.filter((m) => m.status === "RESOLVED" || m.status === "CLOSED").length;
    const attachmentsCount = messages.filter((m) => m.attachment).length;
    return { total, open, resolved, attachmentsCount };
  }, [messages]);

  // File Upload Handlers with Cryptographic SHA-256 Hashing
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isReply = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit.");
      return;
    }

    setIsHashing(true);
    try {
      const hash = await computeFileHash(file);
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const att: MessageAttachment = {
          name: file.name,
          size: file.size,
          type: file.type || "application/octet-stream",
          dataUrl,
          hash,
        };
        if (isReply) {
          setReplyAttachment(att);
        } else {
          setAttachment(att);
        }
        setIsHashing(false);
        toast.success(`Attached ${file.name} (SHA-256 verified)`);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Hashing failed:", err);
      setIsHashing(false);
      toast.error("Failed to read and hash file.");
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !content.trim()) {
      toast.error("Please enter a subject and detailed message.");
      return;
    }

    setIsSubmitting(true);
    const selectedDept = DEPARTMENTS.find((d) => d.id === deptId) || DEPARTMENTS[0];

    try {
      const newMsg = await messageService.create({
        recipientDepartmentId: selectedDept.id,
        recipientDepartmentName: selectedDept.name,
        subject: subject.trim(),
        category,
        priority,
        content: content.trim(),
        attachment,
      });

      toast.success(`Ticket #${newMsg.ticketNumber} registered successfully.`);
      setIsNewModalOpen(false);
      setSubject("");
      setContent("");
      setAttachment(null);
      setSelectedTicketId(newMsg.id);
      messagesApi.refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit message.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMessage || !replyText.trim()) return;

    setIsReplying(true);
    try {
      await messageService.reply(activeMessage.id, {
        content: replyText.trim(),
        attachment: replyAttachment,
      });
      toast.success("Reply submitted to department.");
      setReplyText("");
      setReplyAttachment(null);
      messagesApi.refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit reply.");
    } finally {
      setIsReplying(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!activeMessage) return;
    try {
      await messageService.close(activeMessage.id);
      toast.success(`Ticket #${activeMessage.ticketNumber} marked as resolved & closed.`);
      messagesApi.refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to close ticket.");
    }
  };

  const downloadAttachmentFile = (att: MessageAttachment) => {
    if (!att.dataUrl) {
      toast.info(`Attachment ${att.name} is stored with verification hash ${att.hash}`);
      return;
    }
    const a = document.createElement("a");
    a.href = att.dataUrl;
    a.download = att.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success(`Downloaded ${att.name}`);
  };

  return (
    <AppShell
      role="CITIZEN"
      title="Department Messaging & Grievances"
      breadcrumb={["Citizen", "Messages & Support"]}
    >
      <div className="space-y-6">
        {/* Header & New Message CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <SectionHeader
            title="Department Messaging & Grievance Portal"
            description="Send direct communications to connected ministries and state departments with verified document attachments and real-time tracking."
          />
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => messagesApi.refetch()}
              className="gap-1.5"
            >
              <RefreshCw className="size-3.5" />
              <span>Refresh</span>
            </Button>

            <Dialog open={isNewModalOpen} onOpenChange={setIsNewModalOpen}>
              <DialogTrigger asChild>
                <Button className="gap-1.5 font-bold shadow-sm">
                  <Plus className="size-4" />
                  <span>New Message / Grievance</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleCreateTicket}>
                  <DialogHeader>
                    <DialogTitle className="font-serif text-lg">
                      Register Grievance or Enquiry
                    </DialogTitle>
                    <DialogDescription>
                      Submit official correspondence to government departments with cryptographic proof attachments.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 py-4">
                    {/* Department Selector */}
                    <div className="space-y-1.5">
                      <Label htmlFor="msg-dept">Target Department</Label>
                      <Select value={deptId} onValueChange={setDeptId}>
                        <SelectTrigger id="msg-dept">
                          <SelectValue placeholder="Select Department" />
                        </SelectTrigger>
                        <SelectContent>
                          {DEPARTMENTS.map((d) => (
                            <SelectItem key={d.id} value={d.id}>
                              {d.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Category & Priority Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="msg-cat">Category</Label>
                        <Select value={category} onValueChange={(v: any) => setCategory(v)}>
                          <SelectTrigger id="msg-cat">
                            <SelectValue placeholder="Category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GRIEVANCE">Grievance</SelectItem>
                            <SelectItem value="ENQUIRY">Enquiry</SelectItem>
                            <SelectItem value="DOCUMENT_ISSUE">Document Issue</SelectItem>
                            <SelectItem value="SCHEME_HELP">Scheme / DBT Help</SelectItem>
                            <SelectItem value="GENERAL">General</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="msg-priority">Priority</Label>
                        <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
                          <SelectTrigger id="msg-priority">
                            <SelectValue placeholder="Priority" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="LOW">Low</SelectItem>
                            <SelectItem value="MEDIUM">Medium</SelectItem>
                            <SelectItem value="HIGH">High</SelectItem>
                            <SelectItem value="URGENT">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Subject Line */}
                    <div className="space-y-1.5">
                      <Label htmlFor="msg-subject">Subject</Label>
                      <Input
                        id="msg-subject"
                        placeholder="e.g. Status of Scholarship Application APP-20481"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                      />
                    </div>

                    {/* Description Textarea */}
                    <div className="space-y-1.5">
                      <Label htmlFor="msg-content">Detailed Message</Label>
                      <Textarea
                        id="msg-content"
                        placeholder="Detail your request, grievance or inquiry clearly with any relevant application or certificate numbers..."
                        rows={4}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                      />
                    </div>

                    {/* File Attachment Uploader */}
                    <div className="space-y-2">
                      <Label>Attach Verified File (PDF, Image, Certificate)</Label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.docx,.txt"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, false)}
                      />

                      {attachment ? (
                        <div className="flex items-center justify-between p-3 rounded-lg border bg-slate-50 dark:bg-slate-900 border-emerald-500/40">
                          <div className="flex items-center gap-2.5 overflow-hidden">
                            <div className="size-9 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                              <FileCheck className="size-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold truncate text-slate-900 dark:text-white">
                                {attachment.name}
                              </p>
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                <span>{formatBytes(attachment.size)}</span>
                                <span>•</span>
                                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                  {attachment.hash.slice(0, 16)}...
                                </span>
                              </div>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setAttachment(null)}
                            className="size-7 p-0 text-muted-foreground hover:text-destructive"
                          >
                            <X className="size-4" />
                          </Button>
                        </div>
                      ) : (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="flex flex-col items-center justify-center p-4 border border-dashed rounded-lg cursor-pointer bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                        >
                          <FileUp className="size-6 text-muted-foreground mb-1" />
                          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            {isHashing ? "Hashing file with SHA-256..." : "Click to attach document proof"}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            PDF, JPG, PNG up to 10MB • Auto-hashed with SHA-256 seal
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsNewModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting || isHashing}>
                      {isSubmitting ? "Submitting..." : "Submit Grievance / Ticket"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard
            label="Total Grievances / Inquiries"
            value={stats.total.toString()}
            icon={MessageSquare}
            color="bg-blue-50/80 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
          />
          <StatCard
            label="Active / In Progress"
            value={stats.open.toString()}
            icon={Clock}
            color="bg-amber-50/80 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
          />
          <StatCard
            label="Resolved & Closed"
            value={stats.resolved.toString()}
            icon={CheckCircle2}
            color="bg-emerald-50/80 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
          />
          <StatCard
            label="Verified File Attachments"
            value={stats.attachmentsCount.toString()}
            icon={ShieldCheck}
            color="bg-purple-50/80 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300"
          />
        </div>

        {/* Main Content: Split Ticket List & Thread View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Tickets List (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-3">
            {/* Search & Status Filters */}
            <Card className="p-3 bg-card/60 backdrop-blur-xs">
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by Ticket #, subject, or department..."
                    className="pl-8 text-xs"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all shrink-0 ${
                        statusFilter === st
                          ? "bg-primary text-white shadow-2xs"
                          : "bg-muted/70 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {st.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            {/* Tickets List */}
            <div className="space-y-2">
              {filteredMessages.length === 0 ? (
                <Card className="p-8 text-center bg-card/40">
                  <Inbox className="size-10 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    No tickets found
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    No department messages match your filter criteria.
                  </p>
                </Card>
              ) : (
                filteredMessages.map((msg) => {
                  const isSelected = activeMessage?.id === msg.id;
                  const isClosed = msg.status === "CLOSED" || msg.status === "RESOLVED";

                  return (
                    <div
                      key={msg.id}
                      onClick={() => setSelectedTicketId(msg.id)}
                      className={`cursor-pointer p-4 rounded-xl border transition-all text-left space-y-2 ${
                        isSelected
                          ? "bg-primary/5 border-primary shadow-xs ring-1 ring-primary/20"
                          : "bg-card hover:bg-muted/50 border-border/80"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {msg.ticketNumber}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] py-0 ${
                            msg.status === "OPEN"
                              ? "border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-950/40"
                              : msg.status === "IN_PROGRESS"
                              ? "border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950/40"
                              : "border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40"
                          }`}
                        >
                          {msg.status.replace("_", " ")}
                        </Badge>
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                        {msg.subject}
                      </h4>

                      <p className="text-[11px] text-muted-foreground line-clamp-2">
                        {msg.content}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/50">
                        <span className="truncate max-w-[200px]">
                          🏛️ {msg.recipientDepartmentName}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {msg.attachment && (
                            <span className="flex items-center gap-0.5 text-emerald-600 font-semibold">
                              <Paperclip className="size-3" />
                              <span>1</span>
                            </span>
                          )}
                          {msg.replies?.length > 0 && (
                            <span className="flex items-center gap-0.5 text-blue-600 font-semibold">
                              <MessageSquare className="size-3" />
                              <span>{msg.replies.length}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Ticket Conversation Thread View (7 cols on lg) */}
          <div className="lg:col-span-7">
            {activeMessage ? (
              <Card className="border shadow-sm">
                {/* Thread Header */}
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-black text-primary">
                          {activeMessage.ticketNumber}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${
                            activeMessage.priority === "URGENT"
                              ? "bg-red-50 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-300"
                              : activeMessage.priority === "HIGH"
                              ? "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300"
                              : "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {activeMessage.priority} PRIORITY
                        </Badge>
                        <Badge variant="secondary" className="text-[10px]">
                          {activeMessage.category.replace("_", " ")}
                        </Badge>
                      </div>
                      <CardTitle className="text-base font-serif font-bold mt-1.5 text-slate-900 dark:text-white">
                        {activeMessage.subject}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Sent to <span className="font-semibold text-slate-800 dark:text-slate-200">{activeMessage.recipientDepartmentName}</span> • Created {new Date(activeMessage.createdAt).toLocaleString()}
                      </CardDescription>
                    </div>

                    {activeMessage.status !== "CLOSED" && activeMessage.status !== "RESOLVED" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCloseTicket}
                        className="text-xs shrink-0 self-start sm:self-center gap-1 border-emerald-600/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                      >
                        <CheckCircle2 className="size-3.5" />
                        <span>Mark Resolved</span>
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-6 pt-5">
                  {/* Citizen Original Message */}
                  <div className="rounded-xl border bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border/60">
                      <div className="flex items-center gap-2">
                        <div className="size-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px]">
                          {activeMessage.senderName.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {activeMessage.senderName}
                        </span>
                        <Badge variant="outline" className="text-[9px] py-0">
                          CITIZEN (Sender)
                        </Badge>
                      </div>
                      <span className="text-[11px]">
                        {new Date(activeMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {activeMessage.content}
                    </p>

                    {/* Main Attachment Card */}
                    {activeMessage.attachment && (
                      <div className="mt-3 p-3 rounded-lg border bg-white dark:bg-slate-950 border-emerald-500/40 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5 overflow-hidden">
                            <div className="size-8 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                              <FileCheck className="size-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {activeMessage.attachment.name}
                              </p>
                              <p className="text-[10px] text-muted-foreground">
                                {formatBytes(activeMessage.attachment.size)} • {activeMessage.attachment.type}
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadAttachmentFile(activeMessage.attachment!)}
                            className="h-8 text-xs gap-1 font-semibold border-emerald-500/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50"
                          >
                            <Download className="size-3.5" />
                            <span>Download</span>
                          </Button>
                        </div>

                        {/* SHA-256 Cryptographic Hash Seal */}
                        <div className="flex items-center gap-1.5 p-1.5 rounded bg-emerald-50/60 dark:bg-emerald-950/40 text-[10px] text-emerald-800 dark:text-emerald-300 font-mono">
                          <ShieldCheck className="size-3 text-emerald-600 shrink-0" />
                          <span className="font-semibold">SHA-256 SEAL:</span>
                          <span className="truncate">{activeMessage.attachment.hash}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Replies Thread */}
                  {activeMessage.replies?.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                        <MessageSquare className="size-3.5" />
                        <span>Official Correspondence ({activeMessage.replies.length})</span>
                      </div>

                      {activeMessage.replies.map((rep) => {
                        const isOfficer = rep.senderRole === "OFFICER" || rep.senderRole === "ADMIN";
                        return (
                          <div
                            key={rep.id}
                            className={`p-4 rounded-xl border space-y-2.5 ${
                              isOfficer
                                ? "bg-blue-50/50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/60"
                                : "bg-slate-50 dark:bg-slate-900/60 border-border"
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs pb-1.5 border-b border-border/50">
                              <div className="flex items-center gap-2">
                                <div
                                  className={`size-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                                    isOfficer
                                      ? "bg-blue-600 text-white"
                                      : "bg-primary text-white"
                                  }`}
                                >
                                  {rep.senderName.slice(0, 2).toUpperCase()}
                                </div>
                                <span className="font-bold text-slate-900 dark:text-slate-100">
                                  {rep.senderName}
                                </span>
                                {isOfficer ? (
                                  <Badge className="bg-blue-600 text-white text-[9px] py-0">
                                    🏛️ {rep.departmentName || "Official Officer"}
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-[9px] py-0">
                                    CITIZEN
                                  </Badge>
                                )}
                              </div>
                              <span className="text-[10px] text-muted-foreground">
                                {new Date(rep.timestamp).toLocaleString()}
                              </span>
                            </div>

                            <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                              {rep.content}
                            </p>

                            {/* Reply Attachment */}
                            {rep.attachment && (
                              <div className="mt-2 p-2.5 rounded-lg border bg-white dark:bg-slate-950 border-emerald-500/30 flex items-center justify-between">
                                <div className="flex items-center gap-2 overflow-hidden">
                                  <FileCheck className="size-4 text-emerald-600 shrink-0" />
                                  <span className="text-xs font-semibold truncate text-slate-900 dark:text-white">
                                    {rep.attachment.name}
                                  </span>
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => downloadAttachmentFile(rep.attachment!)}
                                  className="h-7 text-xs gap-1 text-emerald-700"
                                >
                                  <Download className="size-3" />
                                  <span>Download</span>
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Reply Composer */}
                  {activeMessage.status !== "CLOSED" ? (
                    <form onSubmit={handleSendReply} className="pt-2 border-t space-y-3">
                      <Label htmlFor="reply-box" className="text-xs font-bold flex items-center gap-1.5">
                        <Send className="size-3.5 text-primary" />
                        <span>Send Follow-Up Message / Reply</span>
                      </Label>

                      <Textarea
                        id="reply-box"
                        placeholder="Type your response to the department officer..."
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="text-xs"
                        required
                      />

                      {/* Reply Attachment preview */}
                      {replyAttachment && (
                        <div className="flex items-center justify-between p-2 rounded border bg-emerald-50/50 dark:bg-emerald-950/40 border-emerald-500/40">
                          <div className="flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-200">
                            <Paperclip className="size-3.5" />
                            <span className="font-semibold truncate">{replyAttachment.name}</span>
                            <span className="text-[10px] text-muted-foreground">
                              ({formatBytes(replyAttachment.size)})
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setReplyAttachment(null)}
                            className="size-6 p-0 text-muted-foreground hover:text-destructive"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <input
                          ref={replyFileInputRef}
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.docx,.txt"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, true)}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => replyFileInputRef.current?.click()}
                          className="gap-1.5 text-xs"
                          disabled={isHashing}
                        >
                          <Paperclip className="size-3.5" />
                          <span>{isHashing ? "Hashing..." : "Attach Proof"}</span>
                        </Button>

                        <Button
                          type="submit"
                          size="sm"
                          disabled={isReplying || isHashing || !replyText.trim()}
                          className="gap-1.5 font-bold"
                        >
                          <Send className="size-3.5" />
                          <span>{isReplying ? "Sending..." : "Send Reply"}</span>
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-3 rounded-lg border bg-muted/40 text-center text-xs text-muted-foreground">
                      This grievance ticket has been closed. To send further inquiries, please register a new ticket.
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="p-12 text-center bg-card/60">
                <LifeBuoy className="size-12 mx-auto text-muted-foreground/40 mb-3" />
                <h3 className="text-base font-bold font-serif text-slate-800 dark:text-slate-200">
                  Select a Ticket
                </h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                  Click on any grievance ticket from the left panel to inspect official department correspondence, timeline, and cryptographic file proofs.
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
