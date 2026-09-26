"use client";

import React, { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  X, 
  ChevronDown, 
  RefreshCw, 
  Plus, 
  Search, 
  ArrowUpDown, 
  Layers, 
  AlertTriangle, 
  Send, 
  Clock, 
  Key, 
  Check, 
  Share2, 
  Activity,
  Sparkles,
  Copy
} from "lucide-react";
import { useAppStore, LinearIssue, LinearSyncLog } from "@/store/app-store";
import { canUserSyncIntegrations, canUserManageIntegrations } from "@/lib/permissions";
import { ShieldAlert } from "lucide-react";

interface LinearActionMenuProps {
  query?: string | null;
  onClose: () => void;
  onInsertToChat?: (text: string) => void;
}

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

const CLIENT_ID = "e76e4d00527176c63f9080c03587f434";

export function LinearActionMenu({
  query = "",
  onClose,
  onInsertToChat
}: LinearActionMenuProps) {
  const { 
    activeServerId, 
    servers, 
    currentUser,
    linearIntegration, 
    linearIssues, 
    linearSyncLogs, 
    isLinearSyncing,
    fetchLinearIntegration,
    fetchLinearIssues, 
    fetchLinearLogs,
    createLinearIssue, 
    updateLinearIssueState,
    syncLinearKanban,
    retryLinearSync,
    connectLinearApiKey,
    disconnectLinear
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<"issues" | "create" | "sync" | "diagnostics">("issues");
  const [searchFilter, setSearchFilter] = useState(query ? query.replace(/^\*l/, "").trim() : "");
  const [selectedPriority, setSelectedPriority] = useState<number | "all">("all");
  
  // Create issue form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<number>(0);
  const [newStateId, setNewStateId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createSuccessMsg, setCreateSuccessMsg] = useState<string | null>(null);
  const [createErrMsg, setCreateErrMsg] = useState<string | null>(null);

  // Manual API Key fallback state
  const [manualApiKey, setManualApiKey] = useState("");
  const [isConnectingKey, setIsConnectingKey] = useState(false);
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);

  const serverId = activeServerId || "default";
  const currentServer = servers.find(s => s.id === serverId);
  const syncPerm = canUserSyncIntegrations(currentServer, currentUser);
  const canSync = syncPerm.allowed;

  useEffect(() => {
    if (serverId) {
      fetchLinearIntegration(serverId);
      fetchLinearIssues(serverId);
      fetchLinearLogs(serverId);
    }
  }, [serverId, fetchLinearIntegration, fetchLinearIssues, fetchLinearLogs]);

  // Listen for popup OAuth messages
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "LINEAR_AUTH_SUCCESS") {
        fetchLinearIntegration(serverId);
        fetchLinearIssues(serverId);
        fetchLinearLogs(serverId);
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [serverId, fetchLinearIntegration, fetchLinearIssues, fetchLinearLogs]);

  const [copiedCallback, setCopiedCallback] = useState(false);
  const [copiedFrontend, setCopiedFrontend] = useState(false);
  const [showAdvancedUri, setShowAdvancedUri] = useState(false);
  const [customRedirectUri, setCustomRedirectUri] = useState("");

  const CALLBACK_URI = `${API_URL}/api/linear/callback`;
  const FRONTEND_CALLBACK_URI = typeof window !== "undefined" 
    ? `${window.location.origin}/linear-callback` 
    : "http://localhost:3000/linear-callback";

  const handleStartOAuth = () => {
    // Seamless Cloudflare Worker route for OAuth
    let authUrl = `${API_URL}/api/linear/authorize?serverId=${encodeURIComponent(
      serverId
    )}&returnTo=${encodeURIComponent(window.location.origin)}`;

    if (customRedirectUri.trim()) {
      authUrl += `&redirectUri=${encodeURIComponent(customRedirectUri.trim())}`;
    }

    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    window.open(authUrl, "Linear OAuth", `width=${width},height=${height},top=${top},left=${left}`);
  };

  const handleConnectKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualApiKey.trim()) return;
    setIsConnectingKey(true);
    setApiKeyError(null);
    try {
      const ok = await connectLinearApiKey(serverId, manualApiKey.trim());
      if (ok) {
        setManualApiKey("");
      } else {
        setApiKeyError("Failed to connect using provided API Key. Check permissions.");
      }
    } catch (err: any) {
      setApiKeyError(err.message || "Connection failed");
    } finally {
      setIsConnectingKey(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (!canSync && currentServer) {
      setCreateErrMsg(syncPerm.reason || "Anti-Spam Guard: Your role cannot create Linear issues on this server.");
      return;
    }
    setIsSubmitting(true);
    setCreateErrMsg(null);
    setCreateSuccessMsg(null);
    try {
      const issue = await createLinearIssue(serverId, {
        title: newTitle.trim(),
        description: newDescription.trim(),
        priority: newPriority,
        stateId: newStateId || undefined
      });
      if (issue) {
        setCreateSuccessMsg(`Created issue ${issue.identifier}!`);
        setNewTitle("");
        setNewDescription("");
        setTimeout(() => {
          setActiveTab("issues");
          setCreateSuccessMsg(null);
        }, 1200);
      } else {
        setCreateErrMsg("Failed to push issue to Linear. Check diagnostics.");
      }
    } catch (err: any) {
      setCreateErrMsg(err.message || "Error creating issue");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTriggerSync = async () => {
    if (!canSync && currentServer) {
      alert(syncPerm.reason || "Anti-Spam Guard: Your role cannot sync Linear on this server.");
      return;
    }
    await syncLinearKanban(serverId);
  };

  const handleRetryErrors = async () => {
    await retryLinearSync(serverId);
  };

  const filteredIssues = linearIssues.filter(issue => {
    const matchesSearch = !searchFilter.trim() || 
      issue.identifier.toLowerCase().includes(searchFilter.toLowerCase()) ||
      issue.title.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesPriority = selectedPriority === "all" || issue.priority === selectedPriority;
    return matchesSearch && matchesPriority;
  });

  const isConnected = linearIntegration?.connected || !!linearIntegration?.workspaceName;
  const hasErrors = linearIntegration?.syncStatus === "error" || !!linearIntegration?.lastSyncError;

  const priorityLabels: Record<number, { label: string; color: string }> = {
    0: { label: "No Priority", color: "text-muted-foreground bg-muted" },
    1: { label: "Urgent", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" },
    2: { label: "High", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
    3: { label: "Medium", color: "text-sky-400 bg-sky-500/10 border-sky-500/20" },
    4: { label: "Low", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-3 bg-card/95 backdrop-blur-xl border border-[#5E6AD2]/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-30 transition-all duration-200 animate-in fade-in slide-in-from-bottom-2">
      {/* Anti-Spam Guard Warning Banner */}
      {!canSync && currentServer && (
        <div className="mx-4 mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Anti-Spam Guard: Your role on <strong>{currentServer.name}</strong> cannot trigger 2-way sync or issue creation.</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#5E6AD2]/10 border-b border-[#5E6AD2]/20">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#5E6AD2] flex items-center justify-center shadow-xs text-white">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
              <path d="M12 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8zm0 14a6 6 0 1 1 6-6 6 6 0 0 1-6 6z" opacity=".3" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-foreground">
                {linearIntegration?.workspaceName || "Linear Integration"}
              </span>
              {linearIntegration?.teamKey && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#5E6AD2]/20 text-[#5E6AD2] border border-[#5E6AD2]/30">
                  {linearIntegration.teamKey}
                </span>
              )}
              {isConnected && (
                <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${
                  hasErrors 
                    ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
                    : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${hasErrors ? "bg-rose-400 animate-pulse" : "bg-emerald-400"}`} />
                  {hasErrors ? "Push/Pull Error" : "2-Way Synced"}
                </span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Type <code className="text-[#5E6AD2] font-mono">*l</code> in chat to manage and sync Linear issues
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isConnected && (
            <button
              onClick={handleTriggerSync}
              disabled={isLinearSyncing}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Sync Kanban & Linear"
            >
              <RefreshCw className={`w-4 h-4 ${isLinearSyncing ? "animate-spin text-[#5E6AD2]" : ""}`} />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Close Linear menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      {isConnected ? (
        <>
          <div className="flex items-center gap-1 px-4 pt-2 border-b border-border bg-card/50 text-xs">
            <button
              onClick={() => setActiveTab("issues")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "issues"
                  ? "border-[#5E6AD2] text-[#5E6AD2] font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Issues ({linearIssues.length})
            </button>
            <button
              onClick={() => setActiveTab("create")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "create"
                  ? "border-[#5E6AD2] text-[#5E6AD2] font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              New Issue
            </button>
            <button
              onClick={() => setActiveTab("sync")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "sync"
                  ? "border-[#5E6AD2] text-[#5E6AD2] font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              2-Way Sync
            </button>
            <button
              onClick={() => setActiveTab("diagnostics")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 relative ${
                activeTab === "diagnostics"
                  ? "border-[#5E6AD2] text-[#5E6AD2] font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Push/Pull Diagnostics
              {hasErrors && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-1 animate-ping" />
              )}
            </button>
          </div>

          {/* TAB 1: ISSUES LIST */}
          {activeTab === "issues" && (
            <div className="p-4 space-y-3">
              {/* Search & Filter Bar */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Search issues by key or title..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-[#5E6AD2] text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value === "all" ? "all" : Number(e.target.value))}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
                >
                  <option value="all">All Priorities</option>
                  <option value="1">Urgent</option>
                  <option value="2">High</option>
                  <option value="3">Medium</option>
                  <option value="4">Low</option>
                  <option value="0">No Priority</option>
                </select>
              </div>

              {/* Issues Scroll Area */}
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {filteredIssues.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-xl">
                    No Linear issues match your filter.
                  </div>
                ) : (
                  filteredIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="p-3 rounded-xl border border-border bg-card hover:bg-muted/40 transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#5E6AD2]/10 text-[#5E6AD2] border border-[#5E6AD2]/20 shrink-0">
                          {issue.identifier}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-semibold text-foreground truncate">
                            {issue.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            {issue.state && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded font-medium border"
                                style={{
                                  borderColor: `${issue.state.color || "#888"}40`,
                                  backgroundColor: `${issue.state.color || "#888"}15`,
                                  color: issue.state.color || "inherit"
                                }}
                              >
                                {issue.state.name}
                              </span>
                            )}
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium border ${priorityLabels[issue.priority]?.color || ""}`}>
                              {priorityLabels[issue.priority]?.label || "Normal"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                        {onInsertToChat && (
                          <button
                            onClick={() => {
                              onInsertToChat(`[Linear: ${issue.identifier}](${issue.url}) **${issue.title}** (${issue.state?.name || "Todo"})`);
                              onClose();
                            }}
                            className="p-1.5 rounded-lg bg-[#5E6AD2]/10 text-[#5E6AD2] hover:bg-[#5E6AD2]/20 transition-colors text-[11px] font-medium flex items-center gap-1"
                            title="Insert issue markdown into chat"
                          >
                            <Send className="w-3 h-3" />
                            Drop in Chat
                          </button>
                        )}
                        <a
                          href={issue.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title="Open in Linear"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CREATE ISSUE */}
          {activeTab === "create" && (
            <form onSubmit={handleCreateSubmit} className="p-4 space-y-3">
              {createSuccessMsg && (
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  {createSuccessMsg}
                </div>
              )}
              {createErrMsg && (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {createErrMsg}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-foreground">Issue Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Implement WebRTC packet loss recovery"
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-[#5E6AD2] text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-foreground">Description (Markdown supported)</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Steps to reproduce, technical specification, acceptance criteria..."
                  rows={3}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-[#5E6AD2] text-foreground placeholder:text-muted-foreground resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-foreground">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
                  >
                    <option value="0">No Priority</option>
                    <option value="1">Urgent</option>
                    <option value="2">High</option>
                    <option value="3">Medium</option>
                    <option value="4">Low</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-foreground">Workflow State</label>
                  <select
                    value={newStateId}
                    onChange={(e) => setNewStateId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
                  >
                    <option value="">Default Team State</option>
                    {(linearIntegration?.states || []).map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.type})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("issues")}
                  className="px-3 py-1.5 text-xs rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newTitle.trim()}
                  className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#5E6AD2] text-white hover:bg-[#5E6AD2]/90 transition-colors shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Pushing to Linear...
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      Create Issue
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: 2-WAY SYNC */}
          {activeTab === "sync" && (
            <div className="p-4 space-y-4 text-xs">
              <div className="p-3 rounded-xl border border-border bg-card/60 space-y-2">
                <h4 className="font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#5E6AD2]" />
                  Flub Kanban &harr; Linear Bidirectional Bridge
                </h4>
                <p className="text-muted-foreground text-[11px]">
                  Changes made in Linear (status updates, new issues, renames) sync automatically into your Flub Kanban board. Moving cards in Flub Kanban instantly reflects in Linear.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-border bg-card space-y-1.5">
                  <div className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">Pull Sync</div>
                  <div className="font-bold text-sm text-foreground">Linear &rarr; Flub</div>
                  <p className="text-[11px] text-muted-foreground">Imports open team tickets into To Do column.</p>
                </div>
                <div className="p-3 rounded-xl border border-border bg-card space-y-1.5">
                  <div className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">Push Sync</div>
                  <div className="font-bold text-sm text-foreground">Flub &rarr; Linear</div>
                  <p className="text-[11px] text-muted-foreground">Pushes local tasks and status moves to Linear.</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="text-[11px] text-muted-foreground">
                  Last Synced: {linearIntegration?.lastSyncAt ? new Date(linearIntegration.lastSyncAt).toLocaleTimeString() : "Never"}
                </span>
                <button
                  onClick={handleTriggerSync}
                  disabled={isLinearSyncing}
                  className="px-4 py-2 rounded-lg bg-[#5E6AD2] text-white hover:bg-[#5E6AD2]/90 transition-colors font-semibold flex items-center gap-2 shadow-xs disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLinearSyncing ? "animate-spin" : ""}`} />
                  {isLinearSyncing ? "Syncing..." : "Trigger Full 2-Way Sync"}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: PUSH & PULL DIAGNOSTICS */}
          {activeTab === "diagnostics" && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-[#5E6AD2]" />
                    Push & Pull Error Logs
                  </h4>
                  <p className="text-[10px] text-muted-foreground">
                    Real-time diagnostics for OAuth handshakes, GraphQL mutations, and sync conflicts.
                  </p>
                </div>
                <button
                  onClick={handleRetryErrors}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-border hover:bg-muted text-foreground transition-colors flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Retry Failed Operations
                </button>
              </div>

              {hasErrors && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Active Sync Alert
                  </div>
                  <p className="font-mono text-[10px] break-all">
                    {linearIntegration?.lastSyncError}
                  </p>
                </div>
              )}

              {/* Logs table */}
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 font-mono text-[11px]">
                {linearSyncLogs.length === 0 ? (
                  <div className="p-6 text-center text-xs font-sans text-muted-foreground border border-dashed border-border rounded-xl">
                    No sync errors or actions logged yet. All operations healthy!
                  </div>
                ) : (
                  linearSyncLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`p-2.5 rounded-lg border flex flex-col gap-1 ${
                        log.status === "error"
                          ? "bg-rose-500/5 border-rose-500/20 text-rose-300"
                          : log.status === "warning"
                          ? "bg-amber-500/5 border-amber-500/20 text-amber-300"
                          : "bg-card border-border text-foreground"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-muted/60 text-muted-foreground">
                          {log.action}
                        </span>
                        <span className="text-muted-foreground">
                          {new Date(log.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="font-sans text-xs font-medium">{log.message}</div>
                      {log.error_details && (
                        <div className="text-[10px] text-rose-400/80 bg-rose-950/20 p-1.5 rounded border border-rose-500/10 break-all font-mono">
                          {log.error_details}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        /* DISCONNECTED STATE: CONNECT WORKSPACE */
        <div className="p-6 space-y-6 text-center">
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-base font-bold text-foreground">Connect Linear Workspace</h3>
            <p className="text-xs text-muted-foreground">
              Integrate Linear issue tracking with Flub chat and 2-way Kanban synchronization.
            </p>
          </div>

          {/* Callback URI Guide Box with Troubleshooting */}
          <div className="max-w-lg mx-auto p-4 rounded-2xl border border-[#5E6AD2]/30 bg-[#5E6AD2]/5 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#5E6AD2] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Linear OAuth Setup & Callback URLs
              </span>
              <a
                href="https://linear.app/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-[#5E6AD2] hover:underline flex items-center gap-1 font-medium transition-colors"
              >
                Open Linear API Settings <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="text-[11px] text-muted-foreground space-y-1 bg-card/60 p-2.5 rounded-xl border border-border/60">
              <div className="font-semibold text-foreground">💡 Important if Linear says "Invalid URL":</div>
              <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                <li><strong>Developer URL field:</strong> Put <code className="font-mono text-foreground">{typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}</code> (root domain only, no path).</li>
                <li><strong>Callback URLs field:</strong> Paste one of the URLs below and press <kbd className="px-1 py-0.2 rounded bg-muted font-mono">Enter</kbd> (ensure no trailing spaces).</li>
              </ul>
            </div>

            {/* Option 1: Cloudflare Worker Route */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-semibold text-foreground">
                <span>Option 1: Cloudflare Worker Callback (Recommended)</span>
              </div>
              <div className="flex items-center gap-2 bg-background border border-border rounded-lg p-1.5 pl-2.5 font-mono text-[11px] text-foreground select-all">
                <span className="flex-1 truncate">{CALLBACK_URI}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(CALLBACK_URI.trim());
                    setCopiedCallback(true);
                    setTimeout(() => setCopiedCallback(false), 2000);
                  }}
                  className="px-2 py-1 rounded bg-[#5E6AD2]/10 hover:bg-[#5E6AD2]/20 text-[#5E6AD2] font-sans font-medium text-xs flex items-center gap-1 transition-colors shrink-0"
                >
                  {copiedCallback ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Option 2: Frontend App Route */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-semibold text-foreground">
                <span>Option 2: Local / App Callback (If Linear flags .workers.dev)</span>
              </div>
              <div className="flex items-center gap-2 bg-background border border-border rounded-lg p-1.5 pl-2.5 font-mono text-[11px] text-foreground select-all">
                <span className="flex-1 truncate">{FRONTEND_CALLBACK_URI}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(FRONTEND_CALLBACK_URI.trim());
                    setCopiedFrontend(true);
                    setTimeout(() => setCopiedFrontend(false), 2000);
                  }}
                  className="px-2 py-1 rounded bg-secondary hover:bg-secondary/80 text-foreground font-sans font-medium text-xs flex items-center gap-1 transition-colors shrink-0"
                >
                  {copiedFrontend ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Custom Redirect Override */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvancedUri(!showAdvancedUri)}
                className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <ChevronDown className={`w-3 h-3 transition-transform ${showAdvancedUri ? "rotate-180" : ""}`} />
                {showAdvancedUri ? "Hide custom redirect URI override" : "Custom URI override (if you saved Option 2 or another URI in Linear)"}
              </button>
              {showAdvancedUri && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customRedirectUri}
                      onChange={(e) => setCustomRedirectUri(e.target.value)}
                      placeholder={FRONTEND_CALLBACK_URI}
                      className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-[#5E6AD2] font-mono text-foreground placeholder:text-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setCustomRedirectUri(FRONTEND_CALLBACK_URI)}
                      className="px-2.5 py-1 rounded-lg bg-muted text-[10px] font-medium hover:bg-muted/80 text-foreground shrink-0"
                    >
                      Use Option 2
                    </button>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    If you saved Option 2 in Linear, click "Use Option 2" so Flub sends the matching callback URI.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleStartOAuth}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#5E6AD2] hover:bg-[#5E6AD2]/90 text-white font-semibold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
                <path d="M12 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8zm0 14a6 6 0 1 1 6-6 6 6 0 0 1-6 6z" opacity=".3" />
              </svg>
              Connect with Linear (OAuth)
            </button>
          </div>

          {/* Alternative API Key Input */}
          <div className="max-w-md mx-auto pt-4 border-t border-border space-y-2">
            <div className="text-[11px] font-semibold text-muted-foreground flex items-center justify-center gap-1.5">
              <Key className="w-3.5 h-3.5" />
              Or connect via Personal API Key
            </div>
            <form onSubmit={handleConnectKey} className="flex gap-2">
              <input
                type="password"
                value={manualApiKey}
                onChange={(e) => setManualApiKey(e.target.value)}
                placeholder="lin_api_..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-[#5E6AD2] font-mono text-foreground"
              />
              <button
                type="submit"
                disabled={isConnectingKey || !manualApiKey.trim()}
                className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs font-medium transition-colors disabled:opacity-50"
              >
                {isConnectingKey ? "Testing..." : "Connect Key"}
              </button>
            </form>
            {apiKeyError && (
              <p className="text-[10px] text-rose-400 text-left">{apiKeyError}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
