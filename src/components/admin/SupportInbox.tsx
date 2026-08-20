import { useState, useCallback, useEffect, useMemo } from "react";
import {
  Search,
  Filter,
  MoreVertical,
  Tag,
  User,
  Clock,
  Flag,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Mail,
  Calendar,
  Globe,
  StickyNote,
  CheckCircle2,
  AlertCircle,
  Save,
  Trash2,
  Plus,
  Send,
  MessageSquare,
  Zap,
  Paperclip,
   Download,
   ExternalLink,
   Sparkles,
 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { listAdminRequests, updateAdminRequest, listAdmins, getRequestTimeline } from "@/lib/admin-requests.functions";
import { analyzeSupportRequest } from "@/lib/support-ai.functions";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_REPLY_TEMPLATES, getMailtoLink } from "@/lib/email-templates";

type ContactRequest = {
  id: string;
  full_name: string;
  email: string;
  nationality: string | null;
  topic: string | null;
  plan: string | null;
  message: string;
  status: string;
  priority: string;
  tags: string[];
  admin_notes: string | null;
  assigned_to: string | null;
  created_at: string;
  last_activity_at: string;
  attachments?: { name: string; url: string; size: number; type: string }[];
  sla_deadline?: string;
  is_escalated?: boolean;
  escalation_reason?: string;
};

const STATUS_OPTIONS = [
  { value: "new", label: "New", color: "bg-blue-500/10 text-blue-600 border-blue-200" },
  {
    value: "in_progress",
    label: "In Progress",
    color: "bg-amber-500/10 text-amber-600 border-amber-200",
  },
  { value: "answered", label: "Answered", color: "bg-green-500/10 text-green-600 border-green-200" },
  { value: "closed", label: "Closed", color: "bg-slate-500/10 text-slate-600 border-slate-200" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low", icon: Flag, color: "text-slate-400" },
  { value: "medium", label: "Medium", icon: Flag, color: "text-blue-400" },
  { value: "high", label: "High", icon: Flag, color: "text-orange-500" },
  { value: "urgent", label: "Urgent", icon: AlertCircle, color: "text-red-600" },
];

type SavedView = {
  id: string;
  name: string;
  search: string;
  status: string;
  priority: string;
};

export function SupportInbox() {
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [adminNotes, setAdminNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("fsh_support_views");
    if (saved) {
      try {
        setSavedViews(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved views", e);
      }
    }
  }, []);

  const saveCurrentView = () => {
    const name = prompt("Enter a name for this view:");
    if (!name) return;

    const newView: SavedView = {
      id: crypto.randomUUID(),
      name,
      search,
      status: statusFilter,
      priority: priorityFilter,
    };

    const updated = [...savedViews, newView];
    setSavedViews(updated);
    localStorage.setItem("fsh_support_views", JSON.stringify(updated));
    toast.success("View saved");
  };

  const deleteView = (id: string) => {
    const updated = savedViews.filter((v) => v.id !== id);
    setSavedViews(updated);
    localStorage.setItem("fsh_support_views", JSON.stringify(updated));
    toast.success("View deleted");
  };

  const applyView = (view: SavedView) => {
    setSearch(view.search);
    setStatusFilter(view.status);
    setPriorityFilter(view.priority);
    setPage(1);
  };

  const [admins, setAdmins] = useState<{ id: string; email: string | null; full_name: string | null }[]>([]);
  const [timeline, setTimeline] = useState<{ id: string; description: string; created_at: string; actor_id: string }[]>([]);
   const [loadingTimeline, setLoadingTimeline] = useState(false);
   const [isAnalyzing, setIsAnalyzing] = useState(false);
   const [aiSuggestion, setAiSuggestion] = useState<{ tags: string[]; reply: string } | null>(null);
 
   const fetchRequests = useServerFn(listAdminRequests);
   const updateRequest = useServerFn(updateAdminRequest);
   const fetchAdmins = useServerFn(listAdmins);
   const fetchTimeline = useServerFn(getRequestTimeline);
   const analyzeRequest = useServerFn(analyzeSupportRequest);

  useEffect(() => {
    const loadAdmins = async () => {
      try {
        const { data: session } = await supabase.auth.getSession();
        if (session.session) {
          const result = await fetchAdmins({ data: { accessToken: session.session.access_token } });
          setAdmins(result);
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadAdmins();
  }, [fetchAdmins]);

  useEffect(() => {
    const loadTimeline = async () => {
      if (!selectedId) return;
      setLoadingTimeline(true);
      try {
        const { data: session } = await supabase.auth.getSession();
        if (session.session) {
          const result = await fetchTimeline({ data: { id: selectedId, accessToken: session.session.access_token } });
          setTimeline(result);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingTimeline(false);
      }
    };
    loadTimeline();
   }, [selectedId, fetchTimeline]);
 
   const handleAIAnalyze = async () => {
     if (!selectedRequest) return;
     setIsAnalyzing(true);
     try {
       const { data: session } = await supabase.auth.getSession();
       if (!session.session) return;
 
       const result = await analyzeRequest({
         data: {
           requestId: selectedRequest.id,
           message: selectedRequest.message,
           accessToken: session.session.access_token,
         },
       });
 
       setAiSuggestion({ tags: result.tags, reply: result.suggestedReply });
       
       // Auto-apply tags if none exist
       if (selectedRequest.tags.length === 0 && result.tags.length > 0) {
         await handleUpdate({ tags: result.tags });
       }
 
       toast.success("AI Analysis complete");
     } catch (e) {
       toast.error("AI Analysis failed");
     } finally {
       setIsAnalyzing(false);
     }
   };
 
   useEffect(() => {
     setAiSuggestion(null);
   }, [selectedId]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) throw new Error("Unauthorized");

      const result = await fetchRequests({
        data: {
          page,
          search,
          status: statusFilter,
          priority: priorityFilter,
          accessToken: session.session.access_token,
        },
      });

      setRequests(result.requests as ContactRequest[]);
      setTotal(result.total);
    } catch (error) {
      toast.error("Failed to load support requests");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, priorityFilter, fetchRequests]);

  useEffect(() => {
    void load();
  }, [load]);

  const selectedRequest = requests.find((r) => r.id === selectedId);

  useEffect(() => {
    if (selectedRequest) {
      setAdminNotes(selectedRequest.admin_notes || "");
    }
  }, [selectedId, selectedRequest]);

  const handleUpdate = async (updates: Partial<ContactRequest>) => {
    if (!selectedId) return;
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) throw new Error("Unauthorized");

      await updateRequest({
        data: {
          id: selectedId,
          ...updates,
          accessToken: session.session.access_token,
        },
      });

      setRequests((prev) =>
        prev.map((r) => (r.id === selectedId ? { ...r, ...updates, last_activity_at: new Date().toISOString() } : r)),
      );
      toast.success("Request updated");
    } catch (error) {
      toast.error("Failed to update request");
    }
  };

  const saveNotes = async () => {
    setIsSavingNotes(true);
    await handleUpdate({ admin_notes: adminNotes });
    setIsSavingNotes(false);
  };

  const getStatusBadge = (status: string) => {
    const opt = STATUS_OPTIONS.find((o) => o.value === status) || STATUS_OPTIONS[0];
    if (!opt) return null;
    return (
      <Badge variant="outline" className={opt.color}>
        {opt.label}
      </Badge>
    );
  };

  return (
    <div className="flex h-[calc(100vh-280px)] min-h-[600px] gap-6">
      {/* Sidebar List */}
      <div className="flex w-full flex-col gap-4 lg:w-96">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search name, email, or message..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              className={showFilters ? "bg-muted" : ""}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="size-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={saveCurrentView} title="Save current view">
              <Plus className="size-4" />
            </Button>
          </div>

          {showFilters && (
            <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-3">
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-8 flex-1">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="h-8 flex-1">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {savedViews.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {savedViews.map((view) => (
                    <div
                      key={view.id}
                      className="group flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[10px]"
                    >
                      <button
                        onClick={() => applyView(view)}
                        className="font-medium hover:text-brand"
                      >
                        {view.name}
                      </button>
                      <button
                        onClick={() => deleteView(view.id)}
                        className="text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100"
                      >
                        <Trash2 className="size-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <Card className="flex-1 overflow-hidden">
          <CardContent className="h-full p-0">
            {loading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="size-6 animate-spin text-brand" />
              </div>
            ) : (
              <div className="h-full overflow-y-auto">
                {requests.length === 0 ? (
                  <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
                    No requests found matching your filters.
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {requests.map((req) => {
                      const isOverdue = req.sla_deadline && new Date(req.sla_deadline) < new Date() && req.status !== "closed" && req.status !== "answered";
                      return (
                        <button
                          key={req.id}
                          onClick={() => setSelectedId(req.id)}
                          className={`group relative flex w-full flex-col gap-1 p-4 text-left transition hover:bg-muted/50 ${selectedId === req.id ? "bg-muted" : ""} ${isOverdue ? "border-l-4 border-l-red-500" : ""}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate font-medium">{req.full_name}</span>
                            <span className="whitespace-nowrap text-[10px] text-muted-foreground">
                              {format(new Date(req.created_at), "MMM d")}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs text-muted-foreground">{req.topic}</span>
                            <div className="flex items-center gap-1">
                              {req.assigned_to && (
                                <div className="flex size-4 items-center justify-center rounded-full bg-brand/10 text-[8px] text-brand" title="Assigned">
                                  <User className="size-2.5" />
                                </div>
                              )}
                              {req.is_escalated && (
                                <Badge variant="destructive" className="h-4 px-1 text-[8px] uppercase">Escalated</Badge>
                              )}
                              {getStatusBadge(req.status)}
                            </div>
                          </div>
                          {req.sla_deadline && req.status !== "closed" && req.status !== "answered" && (
                            <div className={`mt-1 flex items-center gap-1 text-[10px] ${isOverdue ? "text-red-600 font-bold" : "text-muted-foreground"}`}>
                              <Clock className="size-2.5" />
                              SLA: {format(new Date(req.sla_deadline), "MMM d, HH:mm")}
                            </div>
                          )}
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {req.message}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        <div className="flex items-center justify-between px-2 text-xs text-muted-foreground">
          <span>{total} total results</span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span>Page {page}</span>
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              disabled={requests.length < 15}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Detail View */}
      <div className="hidden flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:flex">
        {selectedRequest ? (
          <>
            <div className="flex items-center justify-between border-b border-border p-6">
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <User className="size-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">
                    {selectedRequest.full_name}
                  </h2>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Mail className="size-3" />
                      {selectedRequest.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Globe className="size-3" />
                      {selectedRequest.nationality}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Select value={selectedRequest.assigned_to || "unassigned"} onValueChange={(v) => handleUpdate({ assigned_to: v === "unassigned" ? null : v })}>
                  <SelectTrigger className="w-44">
                    <User className="mr-2 size-3 text-muted-foreground" />
                    <SelectValue placeholder="Assign to..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {admins.map((admin) => (
                      <SelectItem key={admin.id} value={admin.id}>
                        {admin.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedRequest.status} onValueChange={(v) => handleUpdate({ status: v })}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <MoreVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>Triage Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel className="text-[10px] font-normal uppercase text-muted-foreground">
                      Set Priority
                    </DropdownMenuLabel>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <DropdownMenuItem
                        key={opt.value}
                        onClick={() => handleUpdate({ priority: opt.value })}
                        className="flex items-center gap-2"
                      >
                        {opt && (
                          <>
                            <opt.icon className={`size-4 ${opt.color}`} />
                            {opt.label}
                          </>
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-6">
                {/* Left Column: Message Details */}
                <div className="col-span-2 space-y-6">
                  <div className="rounded-2xl border border-border bg-muted/30 p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-medium">
                        <StickyNote className="size-4 text-brand" />
                        Inquiry Details
                      </h3>
                      <Badge variant="outline" className="bg-background">
                        {selectedRequest.topic}
                      </Badge>
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                      {selectedRequest.message}
                    </p>

                    {selectedRequest.attachments && selectedRequest.attachments.length > 0 && (
                      <div className="mt-6 space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Attachments ({selectedRequest.attachments.length})
                        </h4>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {selectedRequest.attachments.map((file, i) => (
                            <div
                              key={i}
                              className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 transition hover:border-brand/40"
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground group-hover:bg-brand/10 group-hover:text-brand">
                                  <Paperclip className="size-4" />
                                </div>
                                <div className="overflow-hidden">
                                  <p className="truncate text-xs font-medium">
                                    {file.name}
                                  </p>
                                  <p className="text-[10px] text-muted-foreground">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 shrink-0 rounded-lg"
                                asChild
                              >
                                <a
                                  href={supabase.storage.from("support-attachments").getPublicUrl(file.url).data.publicUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download={file.name}
                                >
                                  <Download className="size-4" />
                                </a>
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h3 className="flex items-center gap-2 font-medium">
                      <Zap className="size-4 text-brand" />
                      Quick Responses
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="justify-start text-left text-xs h-auto py-2 px-3"
                        onClick={() => handleUpdate({ status: "answered" })}
                      >
                        <CheckCircle2 className="mr-2 size-3 text-green-500" />
                        Mark as Answered
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="justify-start text-left text-xs h-auto py-2 px-3"
                        onClick={() => handleUpdate({ status: "in_progress" })}
                      >
                        <Clock className="mr-2 size-3 text-amber-500" />
                        Mark In Progress
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="justify-start text-left text-xs h-auto py-2 px-3"
                        onClick={() => handleUpdate({ priority: "urgent" })}
                      >
                        <AlertCircle className="mr-2 size-3 text-red-500" />
                        Escalate to Urgent
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="justify-start text-left text-xs h-auto py-2 px-3"
                        onClick={() => handleUpdate({ status: "closed" })}
                      >
                        <Trash2 className="mr-2 size-3 text-slate-500" />
                        Close Case
                      </Button>
                     </div>
                   </div>
 
                   <div className="space-y-3">
                     <div className="flex items-center justify-between">
                       <h3 className="flex items-center gap-2 font-medium">
                         <Sparkles className="size-4 text-brand" />
                         AI Assistant
                       </h3>
                       <Button 
                         variant="ghost" 
                         size="sm" 
                         className="h-7 text-[10px]" 
                         onClick={handleAIAnalyze}
                         disabled={isAnalyzing}
                       >
                         {isAnalyzing ? <Loader2 className="mr-1 size-3 animate-spin" /> : <Sparkles className="mr-1 size-3" />}
                         Analyze Inquiry
                       </Button>
                     </div>
 
                     {aiSuggestion && (
                       <div className="rounded-xl border border-brand/20 bg-brand/5 p-4 space-y-4">
                         <div className="space-y-2">
                           <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Suggested Tags</p>
                           <div className="flex flex-wrap gap-1">
                             {aiSuggestion.tags.map(tag => (
                               <Badge key={tag} variant="outline" className="bg-background text-brand border-brand/20">
                                 {tag}
                               </Badge>
                             ))}
                           </div>
                         </div>
                         <div className="space-y-2">
                           <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Suggested Reply Draft</p>
                           <div className="rounded-lg bg-background p-3 text-xs leading-relaxed text-foreground/80 border border-border">
                             {aiSuggestion.reply}
                           </div>
                           <Button 
                             variant="outline" 
                             size="sm" 
                             className="w-full text-[10px]"
                             asChild
                           >
                             <a
                               href={getMailtoLink(selectedRequest.email, {
                                 subject: `Re: ${selectedRequest.topic || 'Your inquiry'}`,
                                 body: aiSuggestion.reply
                               }, {
                                 name: selectedRequest.full_name,
                                 topic: selectedRequest.topic || "your inquiry",
                               })}
                               onClick={() => handleUpdate({ status: "answered" })}
                             >
                               Use this draft
                             </a>
                           </Button>
                         </div>
                       </div>
                     )}
                   </div>
 
                   <div className="space-y-3">
                     <h3 className="flex items-center gap-2 font-medium">
                       <MessageSquare className="size-4 text-brand" />
                       Reply Templates
                     </h3>
                    <div className="flex flex-col gap-2">
                      {Object.entries(ADMIN_REPLY_TEMPLATES).map(([key, template]) => (
                        <Button
                          key={key}
                          variant="outline"
                          size="sm"
                          className="justify-start text-left text-xs h-auto py-3 px-4 border-dashed hover:border-brand hover:bg-brand/5"
                          asChild
                        >
                          <a
                            href={getMailtoLink(selectedRequest.email, template, {
                              name: selectedRequest.full_name,
                              topic: selectedRequest.topic || "your inquiry",
                            })}
                            onClick={() => handleUpdate({ status: "answered" })}
                          >
                            <div className="flex flex-col gap-1 w-full">
                              <span className="font-semibold text-foreground">
                                {key.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase())}
                              </span>
                              <span className="line-clamp-1 text-[10px] text-muted-foreground">
                                {template.subject}
                              </span>
                            </div>
                            <Send className="ml-auto size-3 text-muted-foreground" />
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="flex items-center gap-2 font-medium">
                      <StickyNote className="size-4 text-brand" />
                      Internal Admin Notes
                    </h3>
                    <div className="space-y-2">
                      <Textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Add internal notes about this case..."
                        className="min-h-32 bg-muted/20"
                      />
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          onClick={saveNotes}
                          disabled={isSavingNotes || adminNotes === (selectedRequest.admin_notes || "")}
                        >
                          {isSavingNotes && <Loader2 className="mr-2 size-3 animate-spin" />}
                          Save Notes
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Meta & Tracking */}
                <div className="space-y-6">
                  <Card>
                    <CardContent className="space-y-4 pt-6">
                      <div className="space-y-1">
                        <p className="text-[10px] font-medium uppercase text-muted-foreground">
                          Priority
                        </p>
                        <div className="flex items-center gap-2">
                          {(() => {
                            const opt = PRIORITY_OPTIONS.find((o) => o.value === selectedRequest.priority);
                            return opt ? (
                              <>
                                <opt.icon className={`size-4 ${opt.color}`} />
                                <span className="text-sm font-medium">{opt.label}</span>
                              </>
                            ) : null;
                          })()}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] font-medium uppercase text-muted-foreground">
                          Dates
                        </p>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="size-3.5 text-muted-foreground" />
                            <span>Received: {format(new Date(selectedRequest.created_at), "PPP p")}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="size-3.5 text-muted-foreground" />
                            <span>Last active: {format(new Date(selectedRequest.last_activity_at), "PPP p")}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] font-medium uppercase text-muted-foreground">
                          Tags
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedRequest.tags.length > 0 ? (
                            selectedRequest.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-[10px]">
                                {tag}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground italic">No tags added</span>
                          )}
                          <Button variant="ghost" size="icon" className="size-5 rounded-full">
                            <Tag className="size-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {selectedRequest.sla_deadline && (
                    <div className={`rounded-2xl border p-4 ${new Date(selectedRequest.sla_deadline) < new Date() && selectedRequest.status !== "closed" ? "bg-red-50 border-red-200 text-red-900" : "bg-brand/5 border-brand/20 text-brand-dark"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider">SLA Status</span>
                        {selectedRequest.is_escalated && (
                          <Badge variant="destructive" className="h-5">Escalated</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Clock className="size-4" />
                        <span>
                          {new Date(selectedRequest.sla_deadline) < new Date() && selectedRequest.status !== "closed" 
                            ? "SLA Breached" 
                            : `Deadline: ${format(new Date(selectedRequest.sla_deadline), "MMM d, HH:mm")}`}
                        </span>
                      </div>
                      {selectedRequest.escalation_reason && (
                        <p className="mt-2 text-xs italic opacity-80">Reason: {selectedRequest.escalation_reason}</p>
                      )}
                    </div>
                  )}

                  <div className="rounded-2xl border border-brand/20 bg-brand/5 p-4 text-center">
                    <p className="text-xs text-brand-dark/70">
                      Reply to this user directly via email or use the pre-filled templates in the contact handler.
                    </p>
                    <Button variant="link" asChild className="mt-1 h-auto p-0 text-brand">
                      <a 
                        href={`mailto:${selectedRequest.email}`}
                        onClick={() => handleUpdate({ status: "answered" })}
                      >
                        Send Direct Email Response
                      </a>
                    </Button>
                  </div>
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 font-medium">
                      <Clock className="size-4 text-brand" />
                      Activity Timeline
                    </h3>
                    <div className="relative space-y-4 before:absolute before:left-2 before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-border">
                      {loadingTimeline ? (
                        <div className="flex py-4 justify-center">
                          <Loader2 className="size-4 animate-spin text-muted-foreground" />
                        </div>
                      ) : timeline.length === 0 ? (
                        <p className="pl-6 text-xs text-muted-foreground italic">No activity yet</p>
                      ) : (
                        timeline.map((item) => (
                          <div key={item.id} className="relative pl-6">
                            <div className="absolute left-0 top-1.5 size-4 rounded-full border-2 border-brand bg-card" />
                            <div className="rounded-xl border border-border bg-muted/20 p-3 text-[11px]">
                              <p className="font-medium text-foreground">{item.description}</p>
                              <p className="mt-1 text-muted-foreground">
                                {format(new Date(item.created_at), "MMM d, h:mm a")}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-muted-foreground">
            <div className="flex size-20 items-center justify-center rounded-full bg-muted">
              <Mail className="size-8 opacity-20" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-medium text-foreground">No message selected</h3>
              <p className="text-sm">Select an inquiry from the sidebar to view details and triage.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
