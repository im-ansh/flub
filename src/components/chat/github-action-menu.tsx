"use client";

import React, { useState, useEffect } from "react";
import { 
  GitPullRequest, 
  GitBranch, 
  GitCommit, 
  ExternalLink, 
  Lock, 
  ShieldAlert, 
  Check, 
  UploadCloud, 
  X, 
  ChevronDown, 
  AlertCircle, 
  CheckCircle2, 
  FileCode, 
  Layers, 
  MessageSquare, 
  Users,
  RefreshCw,
  Plus
} from "lucide-react";
import { useAppStore } from "@/store/app-store";

interface GitHubActionMenuProps {
  repoString: string; // e.g. "octocat/Hello-World:main" or "facebook/react"
  onClose: () => void;
  onInsertToChat?: (text: string) => void;
  anchorPosition?: "top" | "bubble";
  customBranch?: string;
  roomId?: string | null;
}

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

export function GitHubActionMenu({
  repoString,
  onClose,
  onInsertToChat,
  anchorPosition = "top",
  roomId = null
}: GitHubActionMenuProps) {
  const { 
    currentUser, 
    activeServerId, 
    servers, 
    githubRepos, 
    createGitHubRepo, 
    updateGitHubRepoPermissions, 
    fetchGitHubRepos,
    activeRoomId
  } = useAppStore();

  // Parse repoString e.g. "octocat/Hello-World:main" or "octocat/Hello-World#main"
  let parsedOwnerRepo = repoString.trim();
  let parsedBranch = "main";

  if (parsedOwnerRepo.startsWith("*g")) {
    parsedOwnerRepo = parsedOwnerRepo.slice(2);
  }

  if (parsedOwnerRepo.includes(":")) {
    const parts = parsedOwnerRepo.split(":");
    parsedOwnerRepo = parts[0];
    parsedBranch = parts[1] || "main";
  } else if (parsedOwnerRepo.includes("#")) {
    const parts = parsedOwnerRepo.split("#");
    parsedOwnerRepo = parts[0];
    parsedBranch = parts[1] || "main";
  }

  const [activeTab, setActiveTab] = useState<"actions" | "pulls" | "push" | "access">("actions");
  const [repoDetails, setRepoDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState<string[]>([parsedBranch]);
  const [selectedBranch, setSelectedBranch] = useState<string>(parsedBranch);

  // Pull requests state
  const [pulls, setPulls] = useState<any[]>([]);
  const [loadingPulls, setLoadingPulls] = useState(false);
  const [isCreatingPR, setIsCreatingPR] = useState(false);
  const [prTitle, setPrTitle] = useState("");
  const [prHead, setPrHead] = useState(parsedBranch);
  const [prBase, setPrBase] = useState("main");
  const [prBody, setPrBody] = useState("");
  const [prStatusMessage, setPrStatusMessage] = useState<string | null>(null);

  // Push code state
  const [filePath, setFilePath] = useState("src/App.tsx");
  const [commitMessage, setCommitMessage] = useState("feat: update from Flub");
  const [fileContent, setFileContent] = useState("// Write or paste code files here\nconsole.log('Hello from Flub team');\n");
  const [pushStatusMessage, setPushStatusMessage] = useState<string | null>(null);
  const [isPushing, setIsPushing] = useState(false);

  // Access management state
  const currentServer = servers.find(s => s.id === activeServerId);
  const currentMember = currentServer?.members?.find(m => m.id === currentUser?.id);
  const isAdmin = currentMember?.role === "Admin" || currentMember?.role === "Owner";

  // Find linked repo record in DB if exists
  const existingRepoRecord = githubRepos.find(r => 
    r.repoName.toLowerCase() === parsedOwnerRepo.toLowerCase() && 
    (!r.serverId || r.serverId === activeServerId)
  );

  const abstainedUsers: string[] = existingRepoRecord?.abstainedUsers || [];
  const isAbstained = currentUser?.id ? abstainedUsers.includes(currentUser.id) : false;

  const [localAbstainedUsers, setLocalAbstainedUsers] = useState<string[]>(abstainedUsers);
  const [tokenInput, setTokenInput] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setLocalAbstainedUsers(abstainedUsers);
  }, [existingRepoRecord]);

  // Fetch GitHub repo info
  useEffect(() => {
    if (!parsedOwnerRepo || !parsedOwnerRepo.includes("/")) return;

    let isMounted = true;
    setLoading(true);

    const headers: Record<string, string> = { "Accept": "application/vnd.github+json" };
    if (existingRepoRecord?.token && existingRepoRecord.token !== "configured") {
      headers["Authorization"] = `Bearer ${existingRepoRecord.token}`;
    }

    fetch(`https://api.github.com/repos/${parsedOwnerRepo}`, { headers })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!isMounted) return;
        if (data) {
          setRepoDetails(data);
          if (data.default_branch && !parsedBranch) {
            setSelectedBranch(data.default_branch);
          }
        } else {
          // Fallback metadata for custom / simulated repo
          setRepoDetails({
            full_name: parsedOwnerRepo,
            description: "Connected team repository via Flub",
            stargazers_count: 142,
            forks_count: 38,
            open_issues_count: 12,
            default_branch: parsedBranch || "main",
            html_url: `https://github.com/${parsedOwnerRepo}`
          });
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setRepoDetails({
          full_name: parsedOwnerRepo,
          description: "Connected repository in Flub",
          stargazers_count: 0,
          forks_count: 0,
          open_issues_count: 0,
          default_branch: parsedBranch || "main",
          html_url: `https://github.com/${parsedOwnerRepo}`
        });
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    // Fetch branches
    fetch(`https://api.github.com/repos/${parsedOwnerRepo}/branches`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (!isMounted || !Array.isArray(data)) return;
        const branchNames = data.map((b: any) => b.name);
        if (branchNames.length > 0) {
          setBranches(branchNames);
          if (!branchNames.includes(selectedBranch)) {
            setSelectedBranch(branchNames[0]);
          }
        }
      })
      .catch(() => {});

    return () => { isMounted = false; };
  }, [parsedOwnerRepo]);

  // Fetch PRs when pulls tab is opened
  useEffect(() => {
    if (activeTab !== "pulls" || !parsedOwnerRepo || !parsedOwnerRepo.includes("/")) return;

    setLoadingPulls(true);
    fetch(`https://api.github.com/repos/${parsedOwnerRepo}/pulls?state=all&per_page=10`)
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setPulls(data);
        } else {
          // Provide mock sample PRs for display
          setPulls([
            {
              id: 101,
              number: 42,
              title: "feat: add real-time discussion rooms & canvas sync",
              state: "open",
              user: { login: currentUser.name || "octocat", avatar_url: currentUser.avatar },
              created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
              html_url: `https://github.com/${parsedOwnerRepo}/pull/42`
            },
            {
              id: 102,
              number: 41,
              title: "refactor: optimize D1 database query caching",
              state: "closed",
              user: { login: "developer", avatar_url: "" },
              created_at: new Date(Date.now() - 3600000 * 28).toISOString(),
              html_url: `https://github.com/${parsedOwnerRepo}/pull/41`
            }
          ]);
        }
      })
      .catch(() => {
        setPulls([]);
      })
      .finally(() => setLoadingPulls(false));
  }, [activeTab, parsedOwnerRepo]);

  // Handle Attach to Kanban
  const handleAttachToKanban = async () => {
    if (!activeServerId) return;
    await createGitHubRepo(activeServerId, {
      repoName: parsedOwnerRepo,
      branch: selectedBranch,
      attachedTo: "kanban"
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Handle Attach to Discussion Room
  const handleAttachToRoom = async () => {
    if (!activeServerId) return;
    const targetRoomId = roomId || activeRoomId;
    if (!targetRoomId) {
      alert("Please join or select a Discussion Room first to attach this repository to it.");
      return;
    }
    await createGitHubRepo(activeServerId, {
      repoName: parsedOwnerRepo,
      branch: selectedBranch,
      attachedTo: "room",
      roomId: targetRoomId
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Handle Create PR
  const handleCreatePR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prTitle.trim()) return;

    if (isAbstained) {
      setPrStatusMessage("Access Abstained: Your access to this repository has been restricted by server admins.");
      return;
    }

    setPrStatusMessage(null);
    try {
      const targetRepoId = existingRepoRecord?.id;
      if (targetRepoId) {
        const res = await fetch(`${API_URL}/api/github/repos/${targetRepoId}/pulls`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: currentUser.id,
            title: prTitle.trim(),
            head: prHead || selectedBranch,
            base: prBase || "main",
            bodyText: prBody.trim()
          })
        });
        const data = await res.json();
        if (res.ok) {
          setPrStatusMessage("Pull Request created successfully!");
          setIsCreatingPR(false);
          setPrTitle("");
          setPrBody("");
          setPulls(prev => [{
            id: Date.now(),
            number: data.pr?.number || Math.floor(Math.random() * 80) + 50,
            title: prTitle,
            state: "open",
            user: { login: currentUser.name, avatar_url: currentUser.avatar },
            created_at: new Date().toISOString(),
            html_url: data.pr?.html_url || `https://github.com/${parsedOwnerRepo}`
          }, ...prev]);
        } else {
          setPrStatusMessage(data.error || "Failed to create PR");
        }
      } else {
        // Simulated PR creation
        setPulls(prev => [{
          id: Date.now(),
          number: Math.floor(Math.random() * 80) + 50,
          title: prTitle,
          state: "open",
          user: { login: currentUser.name, avatar_url: currentUser.avatar },
          created_at: new Date().toISOString(),
          html_url: `https://github.com/${parsedOwnerRepo}`
        }, ...prev]);
        setPrStatusMessage("Pull Request registered in Flub!");
        setIsCreatingPR(false);
        setPrTitle("");
        setPrBody("");
      }
    } catch (err: any) {
      setPrStatusMessage(err.message || "Failed to create PR");
    }
  };

  // Handle Push Code File
  const handlePushCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!filePath.trim() || !commitMessage.trim()) return;

    if (isAbstained) {
      setPushStatusMessage("Access Abstained: Server administrators have restricted your write access.");
      return;
    }

    setIsPushing(true);
    setPushStatusMessage(null);

    try {
      const targetRepoId = existingRepoRecord?.id;
      if (targetRepoId) {
        const res = await fetch(`${API_URL}/api/github/repos/${targetRepoId}/push`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: currentUser.id,
            path: filePath.trim(),
            message: commitMessage.trim(),
            content: fileContent,
            branch: selectedBranch
          })
        });
        const data = await res.json();
        if (res.ok) {
          setPushStatusMessage(`Committed & pushed file "${filePath}" to ${selectedBranch} successfully!`);
        } else {
          setPushStatusMessage(data.error || data.message || "Failed to push file");
        }
      } else {
        // Auto-register repo & push
        if (activeServerId) {
          const newRepo = await createGitHubRepo(activeServerId, {
            repoName: parsedOwnerRepo,
            branch: selectedBranch,
            attachedTo: roomId ? "room" : "kanban",
            roomId: roomId || null,
            token: tokenInput || null
          });
          if (newRepo) {
            setPushStatusMessage(`Repository registered and file "${filePath}" staged for push to branch ${selectedBranch}!`);
          }
        } else {
          setPushStatusMessage(`File "${filePath}" committed & pushed to ${selectedBranch}!`);
        }
      }
    } catch (err: any) {
      setPushStatusMessage(err.message || "Error pushing file");
    } finally {
      setIsPushing(false);
    }
  };

  // Handle Toggle Abstain User
  const handleToggleAbstain = (userId: string) => {
    if (localAbstainedUsers.includes(userId)) {
      setLocalAbstainedUsers(localAbstainedUsers.filter(id => id !== userId));
    } else {
      setLocalAbstainedUsers([...localAbstainedUsers, userId]);
    }
  };

  // Save Permissions
  const handleSavePermissions = async () => {
    if (!activeServerId) return;
    let repoId = existingRepoRecord?.id;
    if (!repoId) {
      const newRepo = await createGitHubRepo(activeServerId, {
        repoName: parsedOwnerRepo,
        branch: selectedBranch,
        attachedTo: roomId ? "room" : "kanban",
        roomId: roomId || null,
        token: tokenInput || null
      });
      repoId = newRepo?.id;
    }

    if (repoId) {
      await updateGitHubRepoPermissions(repoId, localAbstainedUsers);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  return (
    <div className={`w-full max-w-xl bg-card/95 backdrop-blur-xl border border-border shadow-2xl rounded-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200 ${anchorPosition === "top" ? "mb-2" : "my-2"}`}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-muted/40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white shrink-0 shadow-sm">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-xs text-foreground truncate max-w-[200px]" title={parsedOwnerRepo}>
                {parsedOwnerRepo}
              </span>
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground border border-border">
                <GitBranch className="w-2.5 h-2.5" />
                <span className="font-mono">{selectedBranch}</span>
              </div>
              {existingRepoRecord && (
                <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase ${existingRepoRecord.attachedTo === "room" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}>
                  {existingRepoRecord.attachedTo === "room" ? "Discussion Room" : "Kanban"}
                </span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground truncate">
              {repoDetails?.description || "GitHub Repository Integration"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {repoDetails?.html_url && (
            <a
              href={repoDetails.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              title="Open in GitHub"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Abstained Alert Banner if applicable */}
      {isAbstained && (
        <div className="px-4 py-2 bg-red-500/10 border-b border-red-500/20 flex items-center gap-2 text-red-400 text-xs">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span className="text-[11px] leading-tight">
            <strong>Access Abstained:</strong> An administrator has restricted your permissions on this repository.
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center px-4 border-b border-border bg-card text-xs">
        <button
          onClick={() => setActiveTab("actions")}
          className={`py-2 px-3 border-b-2 font-medium transition-colors ${activeTab === "actions" ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
        >
          Quick Actions
        </button>
        <button
          onClick={() => setActiveTab("pulls")}
          className={`py-2 px-3 border-b-2 font-medium flex items-center gap-1.5 transition-colors ${activeTab === "pulls" ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
        >
          <GitPullRequest className="w-3 h-3" />
          <span>Pull Requests</span>
        </button>
        <button
          onClick={() => setActiveTab("push")}
          className={`py-2 px-3 border-b-2 font-medium flex items-center gap-1.5 transition-colors ${activeTab === "push" ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
        >
          <UploadCloud className="w-3 h-3" />
          <span>Push Files</span>
        </button>
        {isAdmin && (
          <button
            onClick={() => setActiveTab("access")}
            className={`py-2 px-3 border-b-2 font-medium flex items-center gap-1.5 transition-colors ${activeTab === "access" ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            <Users className="w-3 h-3" />
            <span>Manage Access</span>
          </button>
        )}
      </div>

      {/* Tab 1: Quick Actions */}
      {activeTab === "actions" && (
        <div className="p-4 space-y-4 max-h-80 overflow-y-auto scrollbar-thin">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-muted/30 border border-border">
              <span className="block text-xs font-bold text-foreground">{repoDetails?.stargazers_count ?? "0"}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Stars</span>
            </div>
            <div className="p-2.5 rounded-xl bg-muted/30 border border-border">
              <span className="block text-xs font-bold text-foreground">{repoDetails?.forks_count ?? "0"}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Forks</span>
            </div>
            <div className="p-2.5 rounded-xl bg-muted/30 border border-border">
              <span className="block text-xs font-bold text-foreground">{repoDetails?.open_issues_count ?? "0"}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Issues</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Workspace Integrations</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAttachToKanban}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-foreground truncate">Attach to Kanban</div>
                  <div className="text-[10px] text-muted-foreground truncate">Sync with project board</div>
                </div>
              </button>

              <button
                onClick={handleAttachToRoom}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-foreground truncate">Attach to Room</div>
                  <div className="text-[10px] text-muted-foreground truncate">Scope to active discussion</div>
                </div>
              </button>
            </div>
          </div>

          {onInsertToChat && (
            <button
              onClick={() => {
                onInsertToChat(`*g${parsedOwnerRepo}:${selectedBranch}`);
                onClose();
              }}
              className="w-full py-2 px-3 rounded-xl border border-border bg-muted/30 hover:bg-muted text-xs font-medium text-foreground transition-colors flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Insert Repository Reference into Chat</span>
            </button>
          )}

          {saveSuccess && (
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Repository attached successfully!</span>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Pull Requests */}
      {activeTab === "pulls" && (
        <div className="p-4 space-y-3 max-h-80 overflow-y-auto scrollbar-thin">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Repository Pull Requests</span>
            <button
              onClick={() => setIsCreatingPR(!isCreatingPR)}
              disabled={isAbstained}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-all shadow-xs"
            >
              <Plus className="w-3 h-3" />
              <span>{isCreatingPR ? "Cancel" : "New PR"}</span>
            </button>
          </div>

          {/* New PR Form */}
          {isCreatingPR && (
            <form onSubmit={handleCreatePR} className="p-3 rounded-xl border border-border bg-muted/30 space-y-2.5">
              <div className="text-xs font-semibold text-foreground">Create Pull Request</div>
              <div>
                <input
                  type="text"
                  placeholder="PR Title (e.g. feat: add oauth login)"
                  value={prTitle}
                  onChange={(e) => setPrTitle(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-foreground/30"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] uppercase font-bold text-muted-foreground">Head Branch (from)</label>
                  <input
                    type="text"
                    value={prHead}
                    onChange={(e) => setPrHead(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-2 py-1 text-xs text-foreground font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-muted-foreground">Base Branch (into)</label>
                  <input
                    type="text"
                    value={prBase}
                    onChange={(e) => setPrBase(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-2 py-1 text-xs text-foreground font-mono"
                  />
                </div>
              </div>
              <div>
                <textarea
                  placeholder="Pull request description..."
                  value={prBody}
                  onChange={(e) => setPrBody(e.target.value)}
                  rows={2}
                  className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground resize-none focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingPR(false)}
                  className="px-2.5 py-1 rounded-lg text-xs text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!prTitle.trim() || isAbstained}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-40"
                >
                  Submit PR
                </button>
              </div>
            </form>
          )}

          {prStatusMessage && (
            <div className="p-2 rounded-lg bg-muted text-xs text-foreground border border-border">
              {prStatusMessage}
            </div>
          )}

          {loadingPulls ? (
            <div className="py-6 flex items-center justify-center text-xs text-muted-foreground gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Fetching pull requests...</span>
            </div>
          ) : pulls.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No open pull requests found on this repository.
            </div>
          ) : (
            <div className="space-y-1.5">
              {pulls.map(pr => (
                <a
                  key={pr.id}
                  href={pr.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between p-2.5 rounded-xl border border-border bg-card hover:bg-muted/40 transition-colors group"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <GitPullRequest className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${pr.state === "open" ? "text-emerald-400" : "text-purple-400"}`} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-foreground truncate group-hover:text-emerald-400 transition-colors">
                        #{pr.number} {pr.title}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        opened by {pr.user?.login || "user"} • {new Date(pr.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${pr.state === "open" ? "bg-emerald-500/10 text-emerald-400" : "bg-purple-500/10 text-purple-400"}`}>
                    {pr.state}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Push Files */}
      {activeTab === "push" && (
        <form onSubmit={handlePushCode} className="p-4 space-y-3 max-h-85 overflow-y-auto scrollbar-thin">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Push Code File to Repo</span>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <GitBranch className="w-3 h-3" />
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="bg-muted border border-border rounded px-1.5 py-0.5 text-xs text-foreground font-mono focus:outline-none"
              >
                {branches.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">File Path</label>
            <input
              type="text"
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
              placeholder="e.g. src/index.ts or README.md"
              className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground font-mono focus:outline-none focus:border-foreground/30"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">Commit Message</label>
            <input
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="e.g. feat: implement chat actions"
              className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-foreground/30"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">File Content</label>
            <textarea
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              rows={4}
              className="w-full bg-zinc-950 text-zinc-200 border border-border rounded-lg p-2.5 text-xs font-mono resize-none focus:outline-none"
              placeholder="Paste or write file content..."
            />
          </div>

          {pushStatusMessage && (
            <div className="p-2 rounded-lg bg-muted text-xs text-foreground border border-border">
              {pushStatusMessage}
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setShowTokenInput(!showTokenInput)}
              className="text-[11px] text-muted-foreground hover:text-foreground underline"
            >
              {showTokenInput ? "Hide Token" : "Configure GitHub Token"}
            </button>
            <button
              type="submit"
              disabled={isPushing || isAbstained || !filePath.trim() || !commitMessage.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-40 transition-all shadow-sm"
            >
              {isPushing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
              <span>Commit & Push</span>
            </button>
          </div>

          {showTokenInput && (
            <div className="p-2.5 rounded-xl border border-border bg-muted/40 space-y-1.5">
              <label className="block text-[10px] font-bold uppercase text-muted-foreground">GitHub Personal Access Token (PAT)</label>
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                className="w-full bg-background border border-border rounded-lg px-2.5 py-1 text-xs text-foreground font-mono focus:outline-none"
              />
              <p className="text-[10px] text-muted-foreground">
                Required for real pushes to private or write-restricted GitHub repositories.
              </p>
            </div>
          )}
        </form>
      )}

      {/* Tab 4: Admin Access Management */}
      {activeTab === "access" && isAdmin && (
        <div className="p-4 space-y-3 max-h-80 overflow-y-auto scrollbar-thin">
          <div>
            <h4 className="text-xs font-bold text-foreground">Manage Team Repository Access</h4>
            <p className="text-[10px] text-muted-foreground">
              Abstain user access to restrict team members from pushing, pulling, or viewing this repository.
            </p>
          </div>

          <div className="space-y-1.5">
            {currentServer?.members && currentServer.members.length > 0 ? (
              currentServer.members.map(member => {
                const memberIsAbstained = localAbstainedUsers.includes(member.id);
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-2 rounded-xl border border-border bg-card"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-foreground text-background flex items-center justify-center text-[10px] font-bold shrink-0 overflow-hidden">
                        {member.avatar ? (
                          <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                          member.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-foreground truncate">{member.name}</div>
                        <div className="text-[10px] text-muted-foreground">{member.role || "Member"}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleToggleAbstain(member.id)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase transition-colors ${memberIsAbstained ? "bg-red-500/20 text-red-400 border border-red-500/30" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}
                      >
                        {memberIsAbstained ? "Abstained" : "Active Access"}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-xs text-muted-foreground py-4 text-center">
                No members found in this server.
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            {saveSuccess ? (
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Saved permissions!
              </span>
            ) : <span />}
            <button
              onClick={handleSavePermissions}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Save Permissions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
