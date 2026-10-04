"use client";

import { useAppStore, KanbanTask } from "@/store/app-store";
import { useEffect, useState } from "react";
import { 
  Plus, 
  GripVertical, 
  Trash2, 
  ListTodo, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Circle, 
  ChevronDown, 
  Layers, 
  Sparkles,
  X
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GitHubActionMenu } from "@/components/chat/github-action-menu";
import { LinearActionMenu } from "@/components/chat/linear-action-menu";
import { NotionActionMenu } from "@/components/chat/notion-action-menu";
import { FileText } from "lucide-react";
import { GitPullRequest, UploadCloud, Users, RefreshCw, Link as LinkIcon, Unlink, AlertTriangle, Shield, ShieldAlert } from "lucide-react";
import { canUserSyncIntegrations, canUserManageIntegrations } from "@/lib/permissions";

const COLUMNS: { id: KanbanTask["status"], title: string, icon: any, color: string, badgeBg: string }[] = [
  { id: "todo", title: "To Do", icon: Circle, color: "text-muted-foreground", badgeBg: "bg-muted text-foreground/80" },
  { id: "in_progress", title: "In Progress", icon: Clock, color: "text-amber-400", badgeBg: "bg-amber-500/10 text-amber-400 border border-amber-500/20" },
  { id: "review", title: "In Review", icon: Layers, color: "text-sky-400", badgeBg: "bg-sky-500/10 text-sky-400 border border-sky-500/20" },
  { id: "done", title: "Done", icon: CheckCircle2, color: "text-emerald-400", badgeBg: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" }
];

export function KanbanBoard() {
  const { 
    activeServerId, 
    servers, 
    currentUser, 
    kanbanTasks, 
    fetchKanbanTasks, 
    createKanbanTask, 
    updateKanbanTaskStatus, 
    deleteKanbanTask,
    setActiveServer,
    githubRepos,
    fetchGitHubRepos,
    createGitHubRepo,
    deleteGitHubRepo,
    linearIntegration,
    linearIssues,
    isLinearSyncing,
    fetchLinearIntegration,
    syncLinearKanban,
    retryLinearSync,
    notionIntegration,
    isNotionSyncing,
    fetchNotionIntegration,
    syncNotionKanban
  } = useAppStore();

  const [activeGitHubModalRepo, setActiveGitHubModalRepo] = useState<string | null>(null);
  const [showConnectRepo, setShowConnectRepo] = useState(false);
  const [connectRepoInput, setConnectRepoInput] = useState("");
  const [connectBranchInput, setConnectBranchInput] = useState("main");
  const [isSyncingIssues, setIsSyncingIssues] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [showLinearModal, setShowLinearModal] = useState(false);
  const [showNotionModal, setShowNotionModal] = useState(false);

  // Selected board scope: defaults to activeServerId, or first server, or personal
  const [selectedBoardId, setSelectedBoardId] = useState<string>(() => {
    return activeServerId || (servers[0]?.id) || (currentUser?.id || "personal");
  });

  const [activeAddingColumn, setActiveAddingColumn] = useState<KanbanTask["status"] | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStatus, setModalStatus] = useState<KanbanTask["status"]>("todo");

  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // Sync board ID when activeServerId changes
  useEffect(() => {
    if (activeServerId && activeServerId !== selectedBoardId) {
      setSelectedBoardId(activeServerId);
    }
  }, [activeServerId]);

  // Fetch tasks and GitHub repos when board ID changes
  useEffect(() => {
    if (selectedBoardId) {
      fetchKanbanTasks(selectedBoardId);
      fetchGitHubRepos(selectedBoardId);
      fetchLinearIntegration(selectedBoardId);
      fetchNotionIntegration(selectedBoardId);
    }
  }, [selectedBoardId, fetchKanbanTasks, fetchGitHubRepos, fetchLinearIntegration, fetchNotionIntegration]);

  const currentServer = servers.find(s => s.id === selectedBoardId);
  const connectedRepo = githubRepos.find(r => 
    r.serverId === selectedBoardId && (r.attachedTo === "kanban" || !r.roomId)
  );

  const currentMember = currentServer?.members?.find(m => m.id === currentUser?.id);
  const isAdmin = currentMember?.role === "Admin" || currentMember?.role === "Owner";
  const syncPerm = canUserSyncIntegrations(currentServer, currentUser);
  const canSync = syncPerm.allowed;

  const handleConnectRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectRepoInput.trim()) return;
    const managePerm = canUserManageIntegrations(currentServer, currentUser);
    if (!managePerm.allowed && currentServer) {
      setSyncStatus(managePerm.reason || "Anti-Spam Guard: Only authorized roles can connect repositories.");
      setTimeout(() => setSyncStatus(null), 5000);
      return;
    }
    await createGitHubRepo(selectedBoardId, {
      repoName: connectRepoInput.trim(),
      branch: connectBranchInput.trim() || "main",
      attachedTo: "kanban"
    });
    setShowConnectRepo(false);
    setConnectRepoInput("");
  };

  const linearConnected = linearIntegration?.connected || !!linearIntegration?.workspaceName;
  const hasLinearError = linearIntegration?.syncStatus === "error" || !!linearIntegration?.lastSyncError;

  const notionConnected = notionIntegration?.connected || !!notionIntegration?.workspaceName;

  const handleSyncNotion = async () => {
    if (!canSync && currentServer) {
      setSyncStatus(syncPerm.reason || "Anti-Spam Guard: Your role cannot sync Notion.");
      setTimeout(() => setSyncStatus(null), 5000);
      return;
    }
    setSyncStatus(null);
    const result = await syncNotionKanban(selectedBoardId, "both");
    if (result.success) {
      setSyncStatus(`Synced with Notion: ${result.pulledCount} pulled, ${result.pushedCount} pushed!`);
    } else {
      setSyncStatus(`Notion sync finished with ${result.errors.length} issue(s)`);
    }
    setTimeout(() => setSyncStatus(null), 5000);
  };

  const handleSyncLinear = async () => {
    if (!canSync && currentServer) {
      setSyncStatus(syncPerm.reason || "Anti-Spam Guard: Your role cannot sync Linear.");
      setTimeout(() => setSyncStatus(null), 5000);
      return;
    }
    setSyncStatus(null);
    const result = await syncLinearKanban(selectedBoardId, "both");
    if (result.success) {
      setSyncStatus(`Synced with Linear: ${result.pulledCount} pulled, ${result.pushedCount} pushed!`);
    } else {
      setSyncStatus(`Linear sync finished with ${result.errors.length} issue(s)`);
    }
    setTimeout(() => setSyncStatus(null), 5000);
  };

  const handleSyncIssues = async () => {
    if (!canSync && currentServer) {
      setSyncStatus(syncPerm.reason || "Anti-Spam Guard: Your role cannot sync GitHub issues.");
      setTimeout(() => setSyncStatus(null), 5000);
      return;
    }
    if (!connectedRepo) return;
    setIsSyncingIssues(true);
    setSyncStatus(null);
    try {
      const ghToken = (typeof window !== "undefined" ? localStorage.getItem("flub_github_token") : null) || connectedRepo.token;
      const headers: Record<string, string> = { "Accept": "application/vnd.github+json" };
      if (ghToken && ghToken !== "configured") {
        headers["Authorization"] = `Bearer ${ghToken}`;
      }

      const res = await fetch(`https://api.github.com/repos/${connectedRepo.repoName}/issues?state=open&per_page=20`, { headers });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        const errMsg = errJson.message || `HTTP ${res.status}: Failed to fetch GitHub issues`;
        setSyncStatus(`GitHub Error: ${errMsg}. Connect GitHub via *g to sync private repos.`);
        setTimeout(() => setSyncStatus(null), 5000);
        return;
      }

      const issues: any[] = await res.json();
      const realIssues = Array.isArray(issues) ? issues.filter(issue => !issue.pull_request) : [];

      if (realIssues.length === 0) {
        setSyncStatus(`No open issues found in ${connectedRepo.repoName}`);
        setTimeout(() => setSyncStatus(null), 4000);
        return;
      }

      let count = 0;
      for (const issue of realIssues) {
        await createKanbanTask(
          selectedBoardId, 
          `[#${issue.number}] ${issue.title}`, 
          issue.body || "Imported from GitHub Issue", 
          "todo"
        );
        count++;
      }
      setSyncStatus(`Synced ${count} real issue${count === 1 ? "" : "s"} from GitHub into To Do!`);
      setTimeout(() => setSyncStatus(null), 4000);
    } catch (err: any) {
      setSyncStatus(`Failed to sync issues from GitHub: ${err.message}`);
      setTimeout(() => setSyncStatus(null), 5000);
    } finally {
      setIsSyncingIssues(false);
    }
  };

  const boardTitle = currentServer ? currentServer.name : "Personal Workspace";

  const handleCreateInline = async (e: React.FormEvent, status: KanbanTask["status"]) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createKanbanTask(selectedBoardId, newTaskTitle.trim(), "", status);
    setNewTaskTitle("");
    setActiveAddingColumn(null);
  };

  const handleCreateModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createKanbanTask(selectedBoardId, newTaskTitle.trim(), newTaskDescription.trim(), modalStatus);
    setNewTaskTitle("");
    setNewTaskDescription("");
    setIsModalOpen(false);
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.setData("taskId", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent, status: KanbanTask["status"]) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData("text/plain") || e.dataTransfer.getData("taskId") || draggedTaskId;
    setDraggedTaskId(null);
    if (taskId) {
      await updateKanbanTaskStatus(taskId, status);
    }
  };

  const getAdjacentStatus = (current: KanbanTask["status"], direction: "next" | "prev"): KanbanTask["status"] | null => {
    const order: KanbanTask["status"][] = ["todo", "in_progress", "review", "done"];
    const idx = order.indexOf(current);
    if (direction === "next" && idx < order.length - 1) return order[idx + 1];
    if (direction === "prev" && idx > 0) return order[idx - 1];
    return null;
  };

  return (
    <div className="flex flex-col flex-1 bg-background h-full min-w-0 select-none pb-20 md:pb-0">
      {/* Top Header */}
      <div className="border-b border-border shrink-0 bg-card/60 backdrop-blur z-10">
        {/* Desktop row */}
        <div className="hidden md:flex h-14 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
              <ListTodo className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-sm text-foreground tracking-tight">Project Tracker</h2>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Kanban
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">Manage issues, sprints, and task progress.</p>
            </div>

            {/* Board Selector */}
            <div className="ml-4 flex items-center gap-2">
              <div className="relative">
                <select
                  value={selectedBoardId}
                  onChange={(e) => {
                    const newId = e.target.value;
                    setSelectedBoardId(newId);
                    if (servers.some(s => s.id === newId)) {
                      setActiveServer(newId);
                    }
                  }}
                  className="appearance-none bg-card border border-border rounded-lg px-3 py-1.5 pr-8 text-xs font-medium text-foreground/90 focus:outline-none focus:border-border/50 cursor-pointer"
                >
                  {servers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                  <option value={currentUser?.id || "personal"}>Personal Workspace</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Mobile row */}
        <div className="flex md:hidden flex-col gap-2 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-card border border-border flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
                <ListTodo className="w-3.5 h-3.5" />
              </div>
              <div>
                <h2 className="font-bold text-sm text-foreground tracking-tight leading-none">Project Tracker</h2>
              </div>
            </div>
            
            {/* Board Selector Mobile */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={selectedBoardId}
                  onChange={(e) => {
                    const newId = e.target.value;
                    setSelectedBoardId(newId);
                    if (servers.some(s => s.id === newId)) {
                      setActiveServer(newId);
                    }
                  }}
                  className="appearance-none bg-card border border-border rounded-lg px-3 py-1.5 pr-8 text-[11px] font-medium text-foreground/90 focus:outline-none focus:border-border/50 cursor-pointer max-w-[120px] truncate"
                >
                  {servers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                  <option value={currentUser?.id || "personal"}>Personal Workspace</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>


        {/* Header Right Actions */}
        <div className="flex items-center gap-2">
          {/* Anti-Spam Guard Badge if restricted */}
          {!canSync && currentServer && (
            <div 
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20"
              title={syncPerm.reason}
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Role-Guarded Sync</span>
            </div>
          )}

          {/* Linear Integration Buttons */}
          {!linearConnected ? (
            <button
              onClick={() => setShowLinearModal(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#5E6AD2]/10 to-transparent hover:from-[#5E6AD2]/20 hover:to-[#5E6AD2]/5 text-[#5E6AD2] border border-[#5E6AD2]/30 hover:border-[#5E6AD2]/50 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
              </svg>
              <span>Connect Linear</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowLinearModal(true)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#5E6AD2]/10 to-transparent hover:from-[#5E6AD2]/20 hover:to-[#5E6AD2]/5 text-[#5E6AD2] border border-[#5E6AD2]/30 hover:border-[#5E6AD2]/50 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
                title="Open Linear Menu & Issues"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
                </svg>
                <span className="font-semibold">{linearIntegration?.teamKey || "Linear"}</span>
                <span className={`w-1.5 h-1.5 rounded-full ${hasLinearError ? "bg-rose-500 animate-pulse" : "bg-emerald-400"}`} />
              </button>

              <button
                onClick={handleSyncLinear}
                disabled={isLinearSyncing}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#5E6AD2]/10 hover:bg-[#5E6AD2]/20 text-[#5E6AD2] border border-[#5E6AD2]/30 transition-all disabled:opacity-50 hover:shadow-sm"
                title="Bidirectional 2-way sync with Linear"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLinearSyncing ? "animate-spin text-[#5E6AD2]" : ""}`} />
                <span className="hidden sm:inline">2-Way Sync</span>
              </button>

              {hasLinearError && (
                <button
                  onClick={() => setShowLinearModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-colors animate-pulse"
                  title="Linear Push/Pull Error detected - click to view diagnostics"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Push/Pull Error</span>
                </button>
              )}
            </div>
          )}

          {/* Notion Integration Buttons */}
          {!notionConnected ? (
            <button
              onClick={() => setShowNotionModal(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-foreground/5 to-transparent hover:from-foreground/10 hover:to-foreground/5 text-foreground border border-border hover:border-foreground/30 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
              </svg>
              <span>Connect Notion</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowNotionModal(true)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-foreground/5 to-transparent hover:from-foreground/10 hover:to-foreground/5 text-foreground border border-border hover:border-foreground/30 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
                title="Open Notion Menu & Docs"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
                </svg>
                <span className="font-semibold">{notionIntegration?.selectedDatabaseName || "Notion"}</span>
                <span className={`w-1.5 h-1.5 rounded-full ${notionIntegration?.syncStatus === "error" ? "bg-rose-500 animate-pulse" : "bg-emerald-400"}`} />
              </button>

              <button
                onClick={handleSyncNotion}
                disabled={isNotionSyncing}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-foreground/5 hover:bg-foreground/10 text-foreground border border-border transition-all disabled:opacity-50 hover:shadow-sm"
                title="Bidirectional sync with Notion Database"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isNotionSyncing ? "animate-spin text-foreground" : ""}`} />
                <span className="hidden sm:inline">Notion Sync</span>
              </button>
            </div>
          )}
          {!connectedRepo ? (
            <button
              onClick={() => setShowConnectRepo(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-muted/50 to-transparent hover:from-muted hover:to-muted/50 text-foreground border border-border/80 hover:border-border transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current text-white shrink-0">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              <span>Connect GitHub</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveGitHubModalRepo(connectedRepo.repoName)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-muted/50 to-transparent hover:from-muted hover:to-muted/50 text-foreground border border-border/80 hover:border-border transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
                title="Manage Connected GitHub Repository"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current text-white shrink-0">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
                <span className="font-semibold">{connectedRepo.repoName}</span>
                <span className="text-[10px] text-muted-foreground">({connectedRepo.branch})</span>
              </button>

              <button
                onClick={handleSyncIssues}
                disabled={isSyncingIssues}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/80 transition-all hover:shadow-sm"
                title="Sync open GitHub issues to Kanban cards"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingIssues ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Sync Issues</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => {
                    if (confirm("Disconnect this GitHub repository from the Kanban board?")) {
                      deleteGitHubRepo(connectedRepo.id);
                    }
                  }}
                  className="p-1.5 rounded-xl text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  title="Disconnect repository"
                >
                  <Unlink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* New Task Button */}
          <button 
            onClick={() => {
              setModalStatus("todo");
              setIsModalOpen(true);
            }} 
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-white border border-emerald-400/50 hover:border-emerald-300 transition-all shadow-[0_2px_12px_rgba(16,185,129,0.4)] hover:shadow-[0_4px_16px_rgba(16,185,129,0.6)] hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus className="w-3.5 h-3.5" /> 
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Sync Status Alert */}
      {syncStatus && (
        <div className="px-6 py-2 bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{syncStatus}</span>
          </div>
          <button onClick={() => setSyncStatus(null)} className="p-0.5 hover:text-white"><X className="w-3 h-3" /></button>
        </div>
      )}

      {/* Connect GitHub Repo Modal */}
      {showConnectRepo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" onClick={() => setShowConnectRepo(false)}>
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current text-white">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
                <h3 className="text-sm font-bold text-foreground">Connect GitHub to Kanban</h3>
              </div>
              <button onClick={() => setShowConnectRepo(false)} className="p-1 text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
            </div>

            <form onSubmit={handleConnectRepo} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">Repository Name</label>
                <input
                  type="text"
                  placeholder="owner/repo (e.g. octocat/Hello-World)"
                  value={connectRepoInput}
                  onChange={(e) => setConnectRepoInput(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-xl px-3 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-foreground/30"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">Branch</label>
                <input
                  type="text"
                  placeholder="main"
                  value={connectBranchInput}
                  onChange={(e) => setConnectBranchInput(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-xl px-3 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-foreground/30"
                />
              </div>

              <p className="text-[11px] text-muted-foreground">
                Connecting this repository will allow the entire team to view issues, pull requests, push code, and manage access in this project kanban.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConnectRepo(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-border text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!connectRepoInput.trim()}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-40"
                >
                  Connect Repository
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GitHub Action Menu Modal Overlay */}
      {activeGitHubModalRepo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" onClick={() => setActiveGitHubModalRepo(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <GitHubActionMenu
              repoString={activeGitHubModalRepo}
              onClose={() => setActiveGitHubModalRepo(null)}
            />
          </div>
        </div>
      )}

      {/* Linear Action Menu Modal Overlay */}
      {showLinearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" onClick={() => setShowLinearModal(false)}>
          <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <LinearActionMenu
              onClose={() => setShowLinearModal(false)}
              onInsertToChat={(text) => {
                setShowLinearModal(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Notion Action Menu Modal Overlay */}
      {showNotionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" onClick={() => setShowNotionModal(false)}>
          <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <NotionActionMenu
              onClose={() => setShowNotionModal(false)}
              onInsertToChat={() => {
                setShowNotionModal(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Board View */}
      <ScrollArea className="flex-1">
        <div className="p-6 h-full min-h-[calc(100vh-3.5rem)] flex items-start gap-5 overflow-x-auto">
          {COLUMNS.map(col => {
            const ColumnIcon = col.icon;
            const columnTasks = kanbanTasks.filter(t => 
              (!t.server_id || t.server_id === selectedBoardId) && t.status === col.id
            );
            const isDraggingOver = dragOverColumn === col.id;

            return (
              <div 
                key={col.id} 
                className={`flex-shrink-0 w-80 bg-card/40 backdrop-blur-md border rounded-[20px] flex flex-col max-h-full transition-all shadow-[0_4px_24px_rgba(0,0,0,0.02)] overflow-hidden ${
                  isDraggingOver 
                    ? "border-emerald-500/80 bg-emerald-950/15 shadow-[0_0_24px_rgba(16,185,129,0.2)] ring-1 ring-emerald-500/50 scale-[1.01]" 
                    : "border-border/60 hover:border-border/80"
                }`}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                {/* Column Header */}
                <div className="px-4 py-3.5 bg-card/60 border-b border-border/40 flex items-center justify-between backdrop-blur-sm">
                  <div className="flex items-center gap-2">
                    <ColumnIcon className={`w-4 h-4 ${col.color}`} />
                    <h3 className="font-semibold text-xs text-foreground tracking-wide uppercase">{col.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${col.badgeBg}`}>
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveAddingColumn(activeAddingColumn === col.id ? null : col.id);
                      setNewTaskTitle("");
                    }}
                    className="p-1.5 text-muted-foreground hover:text-foreground bg-muted/50 hover:bg-muted rounded-full transition-all shadow-sm"
                    title={`Add task to ${col.title}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Column Tasks List */}
                <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[160px] pb-6">
                  {/* Inline Task Form */}
                  {activeAddingColumn === col.id && (
                    <div className="bg-card border border-border rounded-xl p-3 shadow-md animate-in fade-in zoom-in-95 duration-150">
                      <form onSubmit={(e) => handleCreateInline(e, col.id)}>
                        <input 
                          type="text"
                          value={newTaskTitle}
                          onChange={e => setNewTaskTitle(e.target.value)}
                          placeholder="What needs to be done?..."
                          className="w-full bg-transparent text-xs text-foreground focus:outline-none placeholder:text-muted-foreground mb-2.5"
                          autoFocus
                        />
                        <div className="flex items-center justify-end gap-1.5">
                          <button 
                            type="button" 
                            onClick={() => setActiveAddingColumn(null)} 
                            className="px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            disabled={!newTaskTitle.trim()} 
                            className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg disabled:opacity-40 transition-all shadow-xs"
                          >
                            Add Task
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {columnTasks.length === 0 && activeAddingColumn !== col.id && (
                    <div className="h-28 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border/60 rounded-[14px] bg-card/30">
                      <p className="text-[11px] text-muted-foreground">No tasks in {col.title.toLowerCase()}</p>
                      <button
                        onClick={() => setActiveAddingColumn(col.id)}
                        className="text-[11px] text-emerald-400 hover:underline mt-1 font-medium"
                      >
                        + Add a task
                      </button>
                    </div>
                  )}

                  {columnTasks.map(task => {
                    const prevStatus = getAdjacentStatus(col.id, "prev");
                    const nextStatus = getAdjacentStatus(col.id, "next");

                    return (
                      <div 
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className={`bg-card/90 backdrop-blur-md border border-border/60 rounded-[14px] p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] cursor-grab active:cursor-grabbing hover:border-emerald-500/30 hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group relative ${
                          draggedTaskId === task.id ? "opacity-40 scale-95" : ""
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="opacity-0 group-hover:opacity-60 transition-opacity mt-0.5 text-muted-foreground cursor-grab">
                            <GripVertical className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0 pr-6">
                            <h4 className="text-xs font-semibold text-foreground leading-snug break-words">
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                                {task.description}
                              </p>
                            )}
                            {task.linear_identifier && (
                              <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                                <a
                                  href={task.linear_url || "https://linear.app"}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#5E6AD2]/15 text-[#5E6AD2] border border-[#5E6AD2]/30 hover:bg-[#5E6AD2]/25 transition-colors"
                                  title={`Open ${task.linear_identifier} in Linear`}
                                >
                                  <Layers className="w-2.5 h-2.5" />
                                  {task.linear_identifier}
                                </a>
                                {typeof task.linear_priority === "number" && task.linear_priority > 0 && (
                                  <span className={`text-[9px] px-1 py-0.2 rounded font-semibold ${
                                    task.linear_priority === 1 ? "text-rose-400 bg-rose-500/10" :
                                    task.linear_priority === 2 ? "text-amber-400 bg-amber-500/10" :
                                    task.linear_priority === 3 ? "text-sky-400 bg-sky-500/10" :
                                    "text-indigo-400 bg-indigo-500/10"
                                  }`}>
                                    {task.linear_priority === 1 ? "Urgent" : task.linear_priority === 2 ? "High" : task.linear_priority === 3 ? "Med" : "Low"}
                                  </span>
                                )}
                              </div>
                            )}
                            {task.notion_page_url && (
                              <div className="mt-1.5 flex items-center gap-1.5">
                                <a
                                  href={task.notion_page_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-foreground/10 text-foreground border border-border hover:bg-muted transition-colors"
                                  title="Open linked page in Notion"
                                >
                                  <FileText className="w-2.5 h-2.5" />
                                  Notion Page
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Top Right Delete Button */}
                        <button 
                          onClick={() => deleteKanbanTask(task.id)}
                          className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all p-1 rounded-md hover:bg-muted"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Bottom Card Controls: Move Left/Right */}
                        <div className="mt-3 pt-2 border-t border-border/60 flex items-center justify-between text-[10px] text-muted-foreground">
                          <span className="font-mono text-[9px] text-muted-foreground">
                            {task.created_at ? new Date(task.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Today"}
                          </span>

                          <div className="flex items-center gap-1">
                            {prevStatus && (
                              <button
                                onClick={() => updateKanbanTaskStatus(task.id, prevStatus)}
                                className="p-1 rounded bg-muted hover:bg-accent text-foreground/80 hover:text-white transition-colors"
                                title={`Move to ${prevStatus.replace("_", " ")}`}
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                            )}
                            {nextStatus && (
                              <button
                                onClick={() => updateKanbanTaskStatus(task.id, nextStatus)}
                                className="p-1 rounded bg-muted hover:bg-accent text-foreground/80 hover:text-white transition-colors"
                                title={`Move to ${nextStatus.replace("_", " ")}`}
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Add task button at bottom of column */}
                  {activeAddingColumn !== col.id && (
                    <button
                      onClick={() => setActiveAddingColumn(col.id)}
                      className="w-full py-2 border border-dashed border-border hover:border-primary/50 hover:bg-muted/50 rounded-xl text-xs text-muted-foreground hover:text-foreground transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add task</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* New Task Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border/80">
              <div className="flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-foreground">Create New Task</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateModal} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-foreground/80 mb-1.5">Task Title *</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Design Landing Page, Fix Auth Flow..."
                  className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-emerald-500/80 placeholder:text-muted-foreground"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground/80 mb-1.5">Description (optional)</label>
                <textarea
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  placeholder="Add details, checklists, or notes..."
                  className="w-full bg-background border border-border rounded-xl px-3.5 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500/80 placeholder:text-muted-foreground resize-none min-h-[80px]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground/80 mb-1.5">Initial Status</label>
                <div className="grid grid-cols-2 gap-2">
                  {COLUMNS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setModalStatus(c.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                        modalStatus === c.id
                          ? "bg-muted border-emerald-500/80 text-emerald-400 shadow-sm"
                          : "bg-card/60 border-border text-muted-foreground hover:text-foreground/90"
                      }`}
                    >
                      <c.icon className="w-3.5 h-3.5" />
                      <span>{c.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground/90 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-40 transition-all shadow-sm"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
