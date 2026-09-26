"use client";

import React, { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  X, 
  RefreshCw, 
  Search, 
  ArrowUpDown, 
  FileText, 
  Database, 
  Key, 
  Check, 
  Send, 
  Activity,
  Sparkles,
  Layers,
  AlertTriangle,
  ShieldAlert
} from "lucide-react";
import { useAppStore, NotionPageItem, NotionDatabase, NotionSyncLog } from "@/store/app-store";
import { canUserSyncIntegrations } from "@/lib/permissions";

interface NotionActionMenuProps {
  query?: string | null;
  onClose: () => void;
  onInsertToChat?: (text: string) => void;
}

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

export function NotionActionMenu({
  query = "",
  onClose,
  onInsertToChat
}: NotionActionMenuProps) {
  const { 
    activeServerId, 
    servers, 
    currentUser, 
    notionIntegration, 
    notionPages, 
    notionDatabases, 
    notionSyncLogs, 
    isNotionSyncing,
    fetchNotionIntegration,
    searchNotion, 
    fetchNotionDatabases, 
    fetchNotionLogs,
    syncNotionKanban,
    retryNotionSync,
    connectNotionApiKey,
    updateNotionConfig,
    disconnectNotion
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<"pages" | "databases" | "sync" | "diagnostics">("pages");
  const [searchFilter, setSearchFilter] = useState(query ? query.replace(/^\*n/, "").trim() : "");
  const [isSearching, setIsSearching] = useState(false);

  // Manual API Token fallback state
  const [manualApiKey, setManualApiKey] = useState("");
  const [isConnectingKey, setIsConnectingKey] = useState(false);
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);

  const serverId = activeServerId || "default";
  const currentServer = servers.find(s => s.id === serverId);
  const syncPerm = canUserSyncIntegrations(currentServer, currentUser);
  const canSync = syncPerm.allowed;

  useEffect(() => {
    if (serverId) {
      fetchNotionIntegration(serverId);
      searchNotion(serverId, searchFilter);
      fetchNotionDatabases(serverId);
      fetchNotionLogs(serverId);
    }
  }, [serverId, fetchNotionIntegration, fetchNotionDatabases, fetchNotionLogs]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (serverId && notionIntegration?.connected) {
        setIsSearching(true);
        searchNotion(serverId, searchFilter).finally(() => setIsSearching(false));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchFilter, serverId, notionIntegration?.connected, searchNotion]);

  // Listen for popup OAuth messages
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "NOTION_AUTH_SUCCESS") {
        fetchNotionIntegration(serverId);
        searchNotion(serverId, "");
        fetchNotionDatabases(serverId);
        fetchNotionLogs(serverId);
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [serverId, fetchNotionIntegration, searchNotion, fetchNotionDatabases, fetchNotionLogs]);

  const handleStartOAuth = () => {
    const authUrl = `${API_URL}/api/notion/authorize?serverId=${encodeURIComponent(
      serverId
    )}&returnTo=${encodeURIComponent(window.location.origin)}`;

    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    window.open(authUrl, "Notion OAuth", `width=${width},height=${height},top=${top},left=${left}`);
  };

  const handleConnectKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualApiKey.trim()) return;
    setIsConnectingKey(true);
    setApiKeyError(null);
    try {
      const ok = await connectNotionApiKey(serverId, manualApiKey.trim());
      if (ok) {
        setManualApiKey("");
      } else {
        setApiKeyError("Failed to connect using provided Notion token. Check permissions.");
      }
    } catch (err: any) {
      setApiKeyError(err.message || "Connection failed");
    } finally {
      setIsConnectingKey(false);
    }
  };

  const handleTriggerSync = async () => {
    if (!canSync && currentServer) {
      alert(syncPerm.reason || "Anti-Spam Guard: Your role cannot sync Notion on this server.");
      return;
    }
    await syncNotionKanban(serverId);
  };

  const handleRetryErrors = async () => {
    await retryNotionSync(serverId);
  };

  const isConnected = notionIntegration?.connected || !!notionIntegration?.workspaceName;
  const hasErrors = notionIntegration?.syncStatus === "error" || !!notionIntegration?.lastSyncError;

  return (
    <div className="w-full max-w-3xl mx-auto mb-3 bg-card/95 backdrop-blur-xl border border-border/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-30 transition-all duration-200 animate-in fade-in slide-in-from-bottom-2">
      {/* Anti-Spam Guard Warning Banner */}
      {!canSync && currentServer && (
        <div className="mx-4 mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Anti-Spam Guard: Your role on <strong>{currentServer.name}</strong> cannot trigger Notion sync.</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/40 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-foreground text-background flex items-center justify-center shadow-xs font-black text-xs">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-foreground">
                {notionIntegration?.workspaceName || "Notion Integration"}
              </span>
              {notionIntegration?.selectedDatabaseName && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-foreground border border-border">
                  {notionIntegration.selectedDatabaseName}
                </span>
              )}
              {isConnected && (
                <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${
                  hasErrors 
                    ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
                    : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${hasErrors ? "bg-rose-400 animate-pulse" : "bg-emerald-400"}`} />
                  {hasErrors ? "Sync Error" : "Synced"}
                </span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Type <code className="text-foreground font-mono font-semibold">*n</code> in chat to search and drop Notion pages into discussions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isConnected && (
            <button
              onClick={handleTriggerSync}
              disabled={isNotionSyncing}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Sync Kanban & Notion"
            >
              <RefreshCw className={`w-4 h-4 ${isNotionSyncing ? "animate-spin text-primary" : ""}`} />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Close Notion menu"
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
              onClick={() => setActiveTab("pages")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "pages"
                  ? "border-foreground text-foreground font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Pages & Docs ({notionPages.length})
            </button>
            <button
              onClick={() => setActiveTab("databases")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "databases"
                  ? "border-foreground text-foreground font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Databases ({notionDatabases.length})
            </button>
            <button
              onClick={() => setActiveTab("sync")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "sync"
                  ? "border-foreground text-foreground font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              Kanban 2-Way Sync
            </button>
            <button
              onClick={() => setActiveTab("diagnostics")}
              className={`px-3 py-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 relative ${
                activeTab === "diagnostics"
                  ? "border-foreground text-foreground font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Sync Logs & Health
              {hasErrors && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-1 animate-ping" />
              )}
            </button>
          </div>

          {/* TAB 1: PAGES & SEARCH */}
          {activeTab === "pages" && (
            <div className="p-4 space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search pages, roadmaps, documents, meeting notes..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-foreground text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {notionPages.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-xl">
                    {isSearching ? "Searching Notion workspace..." : "No pages found. Make sure pages or databases are shared with the integration."}
                  </div>
                ) : (
                  notionPages.map((page) => (
                    <div
                      key={page.id}
                      className="p-3 rounded-xl border border-border bg-card hover:bg-muted/40 transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span className="text-base shrink-0">
                          {page.icon || (page.object === "database" ? "🗄️" : "📄")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-semibold text-foreground truncate">
                            {page.title}
                          </h4>
                          <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">
                            {page.object}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                        {onInsertToChat && (
                          <button
                            onClick={() => {
                              onInsertToChat(`[Notion: ${page.title}](${page.url})`);
                              onClose();
                            }}
                            className="p-1.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground transition-colors text-[11px] font-medium flex items-center gap-1"
                            title="Drop page link into chat"
                          >
                            <Send className="w-3 h-3" />
                            Drop in Chat
                          </button>
                        )}
                        <a
                          href={page.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title="Open in Notion"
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

          {/* TAB 2: DATABASES */}
          {activeTab === "databases" && (
            <div className="p-4 space-y-3 text-xs">
              <div className="text-[11px] text-muted-foreground">
                Select which Notion database to synchronize with your Flub Kanban board:
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {notionDatabases.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground border border-dashed border-border rounded-xl">
                    No databases found. Open your Notion database, click <code>...</code> &rarr; <strong>Connect to</strong> &rarr; <strong>Flub App Integration</strong>.
                  </div>
                ) : (
                  notionDatabases.map((db) => {
                    const isSelected = notionIntegration?.selectedDatabaseId === db.id;
                    return (
                      <div
                        key={db.id}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border bg-card hover:bg-muted/30"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span className="text-base shrink-0">{db.icon || "🗄️"}</span>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-foreground truncate">{db.title}</div>
                            <div className="text-[10px] text-muted-foreground font-mono truncate">ID: {db.id}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isSelected ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                              <Check className="w-3 h-3" /> Active Kanban DB
                            </span>
                          ) : (
                            <button
                              onClick={async () => {
                                await updateNotionConfig(serverId, { databaseId: db.id, databaseName: db.title });
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
                            >
                              Set as Kanban DB
                            </button>
                          )}
                          <a
                            href={db.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 3: 2-WAY SYNC */}
          {activeTab === "sync" && (
            <div className="p-4 space-y-4 text-xs">
              <div className="p-3 rounded-xl border border-border bg-card/60 space-y-2">
                <h4 className="font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Flub Kanban &harr; Notion 2-Way Sync
                </h4>
                <p className="text-muted-foreground text-[11px]">
                  Sync task status, titles, and descriptions between your Flub Kanban board and Notion Database.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-border bg-card space-y-1.5">
                  <div className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">Pull Sync</div>
                  <div className="font-bold text-sm text-foreground">Notion &rarr; Flub</div>
                  <p className="text-[11px] text-muted-foreground">Imports database tasks into To Do / In Progress / Done columns.</p>
                </div>
                <div className="p-3 rounded-xl border border-border bg-card space-y-1.5">
                  <div className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">Push Sync</div>
                  <div className="font-bold text-sm text-foreground">Flub &rarr; Notion</div>
                  <p className="text-[11px] text-muted-foreground">Pushes local tasks as new pages in your Notion database.</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="text-[11px] text-muted-foreground">
                  Last Synced: {notionIntegration?.lastSyncAt ? new Date(notionIntegration.lastSyncAt).toLocaleTimeString() : "Never"}
                </span>
                <button
                  onClick={handleTriggerSync}
                  disabled={isNotionSyncing}
                  className="px-4 py-2 rounded-lg bg-foreground text-background hover:opacity-90 transition-colors font-semibold flex items-center gap-2 shadow-xs disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isNotionSyncing ? "animate-spin" : ""}`} />
                  {isNotionSyncing ? "Syncing..." : "Trigger Notion Sync"}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: DIAGNOSTICS */}
          {activeTab === "diagnostics" && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-primary" />
                    Notion Sync Activity & Error Logs
                  </h4>
                  <p className="text-[10px] text-muted-foreground">
                    Real-time diagnostics for Notion OAuth handshakes, database pulls, and page insertions.
                  </p>
                </div>
                <button
                  onClick={handleRetryErrors}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-border hover:bg-muted text-foreground transition-colors flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Retry Failed Sync
                </button>
              </div>

              {hasErrors && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Active Sync Alert
                  </div>
                  <p className="font-mono text-[10px] break-all">
                    {notionIntegration?.lastSyncError}
                  </p>
                </div>
              )}

              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 font-mono text-[11px]">
                {notionSyncLogs.length === 0 ? (
                  <div className="p-6 text-center text-xs font-sans text-muted-foreground border border-dashed border-border rounded-xl">
                    No Notion sync errors or actions logged yet. All operations healthy!
                  </div>
                ) : (
                  notionSyncLogs.map((log) => (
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
        /* DISCONNECTED STATE */
        <div className="p-6 space-y-6 text-center">
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-base font-bold text-foreground">Connect Notion Workspace</h3>
            <p className="text-xs text-muted-foreground">
              Seamlessly link your Notion workspace to search docs in chat, embed roadmaps, and sync Kanban tasks.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleStartOAuth}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-foreground hover:opacity-90 text-background font-semibold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
              </svg>
              Authorize Notion Workspace (OAuth)
            </button>
          </div>

          {/* Alternative Token Input */}
          <div className="max-w-md mx-auto pt-4 border-t border-border space-y-2">
            <div className="text-[11px] font-semibold text-muted-foreground flex items-center justify-center gap-1.5">
              <Key className="w-3.5 h-3.5" />
              Or connect via Internal Integration Token
            </div>
            <form onSubmit={handleConnectKey} className="flex gap-2">
              <input
                type="password"
                value={manualApiKey}
                onChange={(e) => setManualApiKey(e.target.value)}
                placeholder="secret_... or ntn_..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-foreground font-mono text-foreground"
              />
              <button
                type="submit"
                disabled={isConnectingKey || !manualApiKey.trim()}
                className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs font-medium transition-colors disabled:opacity-50"
              >
                {isConnectingKey ? "Testing..." : "Connect Token"}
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
