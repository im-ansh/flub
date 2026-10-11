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
  Plus,
  Search,
  Key,
  Globe,
  Star,
  LogOut,
  Send,
  Eye,
  EyeOff
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { canUserPushRepos, canUserManageIntegrations } from "@/lib/permissions";

interface GitHubActionMenuProps {
  repoString?: string; // e.g. "octocat/Hello-World:main" or ""
  onClose: () => void;
  onInsertToChat?: (text: string) => void;
  anchorPosition?: "top" | "bubble";
  customBranch?: string;
  roomId?: string | null;
  initialTab?: "actions" | "pulls" | "push" | "access";
}

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

export function GitHubActionMenu({
  repoString = "",
  onClose,
  onInsertToChat,
  anchorPosition = "top",
  roomId = null,
  initialTab = "actions"
}: GitHubActionMenuProps) {
  const { 
    currentUser, 
    activeServerId, 
    servers, 
    githubRepos, 
    createGitHubRepo, 
    updateGitHubRepoPermissions, 
    fetchGitHubRepos,
    activeRoomId,
    githubToken,
    githubUser,
    githubUserRepos,
    isGitHubConnecting,
    connectGitHub,
    disconnectGitHub,
    fetchUserGitHubRepos
  } = useAppStore();

  // Login form state
  const [tokenInput, setTokenInput] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isBypassingLogin, setIsBypassingLogin] = useState(false);

  // Parse repoString e.g. "octocat/Hello-World:main"
  let initialOwnerRepo = repoString.trim();
  let initialBranch = "main";

  if (initialOwnerRepo.startsWith("*g")) {
    initialOwnerRepo = initialOwnerRepo.slice(2).trim();
  }

  if (initialOwnerRepo.includes(":")) {
    const parts = initialOwnerRepo.split(":");
    initialOwnerRepo = parts[0];
    initialBranch = parts[1] || "main";
  } else if (initialOwnerRepo.includes("#")) {
    const parts = initialOwnerRepo.split("#");
    initialOwnerRepo = parts[0];
    initialBranch = parts[1] || "main";
  }

  const [selectedRepo, setSelectedRepo] = useState(initialOwnerRepo);
  const [selectedBranch, setSelectedBranch] = useState(initialBranch);
  const [repoSearchQuery, setRepoSearchQuery] = useState("");
  const [isSelectingRepo, setIsSelectingRepo] = useState(!initialOwnerRepo);

  const [activeTab, setActiveTab] = useState<"actions" | "pulls" | "push" | "access">(initialTab);
  const [repoDetails, setRepoDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState<string[]>([initialBranch]);

  // Pull requests state
  const [pulls, setPulls] = useState<any[]>([]);
  const [loadingPulls, setLoadingPulls] = useState(false);
  const [isCreatingPR, setIsCreatingPR] = useState(false);
  const [prTitle, setPrTitle] = useState("");
  const [prHead, setPrHead] = useState(initialBranch);
  const [prBase, setPrBase] = useState("main");
  const [prBody, setPrBody] = useState("");
  const [prStatusMessage, setPrStatusMessage] = useState<string | null>(null);
  const [isSubmittingPR, setIsSubmittingPR] = useState(false);

  // Push code state
  const [filePath, setFilePath] = useState("README.md");
  const [commitMessage, setCommitMessage] = useState("docs: update via Flub team chat");
  const [fileContent, setFileContent] = useState("# Project Documentation\n\nUpdated live from Flub chat collaborate session.\n");
  const [pushStatusMessage, setPushStatusMessage] = useState<string | null>(null);
  const [isPushing, setIsPushing] = useState(false);
  const [isLoadingExistingFile, setIsLoadingExistingFile] = useState(false);
  const [allowTeamPush, setAllowTeamPush] = useState(true);

  // Success notification
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Check linked repo in Flub DB
  const existingRepoRecord = githubRepos.find(r => 
    r.repoName.toLowerCase() === selectedRepo.toLowerCase() && 
    (!r.serverId || r.serverId === activeServerId)
  );

  const currentServer = servers.find(s => s.id === activeServerId);
  const currentMember = currentServer?.members?.find(m => m.id === currentUser?.id);
  const isAdmin = currentMember?.role === "Admin" || currentMember?.role === "Owner" || currentMember?.role === "Flub President";
  const abstainedUsers: string[] = existingRepoRecord?.abstainedUsers || [];
  const isAbstained = currentUser?.id ? abstainedUsers.includes(currentUser.id) : false;

  // On mount: fetch repos if authenticated
  useEffect(() => {
    if (githubToken && githubUserRepos.length === 0) {
      fetchUserGitHubRepos();
    }
  }, [githubToken]);

  // Handle Login submission
  const handleConnectToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!tokenInput.trim()) {
      setLoginError("Please enter a personal access token.");
      return;
    }
    const res = await connectGitHub(tokenInput.trim());
    if (!res.success) {
      setLoginError(res.error || "Failed to authenticate with GitHub");
    } else {
      setTokenInput("");
      setIsSelectingRepo(true);
    }
  };

  // Fetch repository details & branches when selectedRepo changes
  useEffect(() => {
    if (!selectedRepo || !selectedRepo.includes("/")) return;

    let isMounted = true;
    setLoading(true);

    const headers: Record<string, string> = { "Accept": "application/vnd.github+json" };
    const effectiveToken = githubToken || (existingRepoRecord?.token && existingRepoRecord.token !== "configured" ? existingRepoRecord.token : null);
    if (effectiveToken) {
      headers["Authorization"] = `Bearer ${effectiveToken}`;
    }

    fetch(`https://api.github.com/repos/${selectedRepo.trim()}`, { headers })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!isMounted) return;
        if (data) {
          setRepoDetails(data);
          if (data.default_branch && !selectedBranch) {
            setSelectedBranch(data.default_branch);
            setPrBase(data.default_branch);
          }
        } else {
          setRepoDetails({
            full_name: selectedRepo,
            description: "Repository accessed in Flub",
            stargazers_count: 0,
            forks_count: 0,
            open_issues_count: 0,
            default_branch: selectedBranch || "main",
            html_url: `https://github.com/${selectedRepo}`
          });
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setRepoDetails(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    // Fetch real branches
    fetch(`https://api.github.com/repos/${selectedRepo.trim()}/branches`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (!isMounted || !Array.isArray(data)) return;
        const branchNames = data.map((b: any) => b.name);
        if (branchNames.length > 0) {
          setBranches(branchNames);
          if (!branchNames.includes(selectedBranch)) {
            setSelectedBranch(branchNames[0]);
            setPrHead(branchNames[0]);
          }
        }
      })
      .catch(() => {});

    return () => { isMounted = false; };
  }, [selectedRepo, githubToken]);

  // Fetch PRs when pulls tab is opened
  useEffect(() => {
    if (activeTab !== "pulls" || !selectedRepo || !selectedRepo.includes("/")) return;

    setLoadingPulls(true);
    const headers: Record<string, string> = { "Accept": "application/vnd.github+json" };
    const effectiveToken = githubToken || (existingRepoRecord?.token && existingRepoRecord.token !== "configured" ? existingRepoRecord.token : null);
    if (effectiveToken) {
      headers["Authorization"] = `Bearer ${effectiveToken}`;
    }

    fetch(`https://api.github.com/repos/${selectedRepo.trim()}/pulls?state=all&per_page=20`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        setPulls(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setPulls([]);
      })
      .finally(() => {
        setLoadingPulls(false);
      });
  }, [activeTab, selectedRepo, githubToken]);

  // Load existing file from GitHub
  const handleLoadExistingFile = async () => {
    if (!selectedRepo || !filePath.trim()) return;
    setIsLoadingExistingFile(true);
    setPushStatusMessage(null);
    try {
      const cleanPath = filePath.trim().startsWith("/") ? filePath.trim().slice(1) : filePath.trim();
      const headers: Record<string, string> = { "Accept": "application/vnd.github+json" };
      const effectiveToken = githubToken || (existingRepoRecord?.token && existingRepoRecord.token !== "configured" ? existingRepoRecord.token : null);
      if (effectiveToken) {
        headers["Authorization"] = `Bearer ${effectiveToken}`;
      }

      const res = await fetch(`https://api.github.com/repos/${selectedRepo.trim()}/contents/${cleanPath}?ref=${selectedBranch}`, { headers });
      if (!res.ok) {
        throw new Error(`File "${cleanPath}" not found on branch "${selectedBranch}" (it will be created as a new file upon commit).`);
      }
      const data: any = await res.json();
      if (data.content) {
        const decoded = decodeURIComponent(escape(atob(data.content.replace(/\n/g, ""))));
        setFileContent(decoded);
        setPushStatusMessage(`Loaded existing content for "${cleanPath}" from GitHub!`);
      }
    } catch (err: any) {
      setPushStatusMessage(err.message);
    } finally {
      setIsLoadingExistingFile(false);
    }
  };

  // Real Pull Request Creation
  const handleCreatePR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prTitle.trim() || !selectedRepo) return;

    if (isAbstained) {
      setPrStatusMessage("Access Abstained: Your access has been restricted by server admins.");
      return;
    }

    setIsSubmittingPR(true);
    setPrStatusMessage(null);
    try {
      const effectiveToken = githubToken || (existingRepoRecord?.token && existingRepoRecord.token !== "configured" ? existingRepoRecord.token : null);
      if (!effectiveToken) {
        throw new Error("GitHub authentication required. Please connect your GitHub account via Personal Access Token.");
      }

      const res = await fetch(`https://api.github.com/repos/${selectedRepo.trim()}/pulls`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${effectiveToken}`,
          "Accept": "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: prTitle.trim(),
          head: prHead || selectedBranch,
          base: prBase || "main",
          body: prBody.trim() || `Pull request submitted from Flub chat by ${githubUser?.login || currentUser.name}`
        })
      });

      const data: any = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Failed to create PR (HTTP ${res.status})`);
      }

      setPrStatusMessage(`PR #${data.number} created successfully on GitHub!`);
      setIsCreatingPR(false);
      setPrTitle("");
      setPrBody("");
      setPulls(prev => [data, ...prev]);
    } catch (err: any) {
      setPrStatusMessage(`Error: ${err.message}`);
    } finally {
      setIsSubmittingPR(false);
    }
  };

  // Real Commit & Push to GitHub (Both Creator & Teammates!)
  const handlePushCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!filePath.trim() || !commitMessage.trim() || !selectedRepo) return;

    if (isAbstained) {
      setPushStatusMessage("Access Abstained: Write access restricted by server administrators.");
      return;
    }

    setIsPushing(true);
    setPushStatusMessage(null);

    const cleanPath = filePath.trim().startsWith("/") ? filePath.trim().slice(1) : filePath.trim();
    const effectiveToken = githubToken || (existingRepoRecord?.token && existingRepoRecord.token !== "configured" ? existingRepoRecord.token : null);

    try {
      // 1. Try push via Flub Cloudflare Worker endpoint (allows teammates to push using shared server token!)
      if (activeServerId) {
        const workerRes = await fetch(`${API_URL}/api/servers/${activeServerId}/github/push-repo`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: currentUser.id,
            repoName: selectedRepo.trim(),
            branch: selectedBranch,
            path: cleanPath,
            message: commitMessage.trim(),
            content: fileContent,
            token: effectiveToken
          })
        });

        if (workerRes.ok) {
          const pushData: any = await workerRes.json();
          const shaShort = pushData.commit?.sha ? pushData.commit.sha.slice(0, 7) : "latest";
          setPushStatusMessage(`Committed & pushed file "${cleanPath}" to branch "${selectedBranch}" (${shaShort})!`);
          
          if (onInsertToChat) {
            onInsertToChat(`Pushed commit \`${shaShort}\` to \`${selectedRepo}\` (\`${selectedBranch}\`): "${commitMessage}"`);
          }
          setIsPushing(false);
          return;
        }
      }

      // 2. Direct GitHub API fallback using client token
      if (effectiveToken) {
        let fileSha: string | undefined;
        try {
          const getRes = await fetch(`https://api.github.com/repos/${selectedRepo.trim()}/contents/${cleanPath}?ref=${selectedBranch}`, {
            headers: {
              "Authorization": `Bearer ${effectiveToken}`,
              "Accept": "application/vnd.github+json"
            }
          });
          if (getRes.ok) {
            const fileData: any = await getRes.json();
            fileSha = fileData.sha;
          }
        } catch {}

        const payload: any = {
          message: commitMessage.trim(),
          content: btoa(unescape(encodeURIComponent(fileContent))),
          branch: selectedBranch
        };
        if (fileSha) payload.sha = fileSha;

        const putRes = await fetch(`https://api.github.com/repos/${selectedRepo.trim()}/contents/${cleanPath}`, {
          method: "PUT",
          headers: {
            "Authorization": `Bearer ${effectiveToken}`,
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const putData: any = await putRes.json();
        if (!putRes.ok) {
          throw new Error(putData.message || `GitHub error HTTP ${putRes.status}`);
        }

        const shaShort = putData.commit?.sha ? putData.commit.sha.slice(0, 7) : "commit";
        setPushStatusMessage(`Pushed "${cleanPath}" to "${selectedBranch}" (${shaShort}) successfully!`);

        if (onInsertToChat) {
          onInsertToChat(`Pushed commit \`${shaShort}\` to \`${selectedRepo}\` (\`${selectedBranch}\`): "${commitMessage}"`);
        }
      } else {
        throw new Error("No GitHub token found. Please connect your GitHub account or have the repository owner share write permissions in chat.");
      }
    } catch (err: any) {
      setPushStatusMessage(`Push failed: ${err.message}`);
    } finally {
      setIsPushing(false);
    }
  };

  // Share in Chat with Team Push permissions enabled
  const handleShareToChat = async () => {
    if (!selectedRepo) return;
    
    // Register repo in Flub server if needed so teammates can access it
    if (activeServerId) {
      await createGitHubRepo(activeServerId, {
        repoName: selectedRepo.trim(),
        branch: selectedBranch,
        token: allowTeamPush ? (githubToken || null) : null,
        attachedTo: roomId ? "room" : "kanban",
        roomId: roomId || null
      });
    }

    if (onInsertToChat) {
      onInsertToChat(`*g ${selectedRepo.trim()}:${selectedBranch}`);
    }
    onClose();
  };

  // Attach to Kanban
  const handleAttachToKanban = async () => {
    if (!activeServerId || !selectedRepo) return;
    await createGitHubRepo(activeServerId, {
      repoName: selectedRepo.trim(),
      branch: selectedBranch,
      token: allowTeamPush ? (githubToken || null) : null,
      attachedTo: "kanban"
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Attach to Room
  const handleAttachToRoom = async () => {
    if (!activeServerId || !selectedRepo) return;
    const targetRoomId = roomId || activeRoomId;
    if (!targetRoomId) {
      alert("Please enter a Discussion Room first to attach this repository to it.");
      return;
    }
    await createGitHubRepo(activeServerId, {
      repoName: selectedRepo.trim(),
      branch: selectedBranch,
      token: allowTeamPush ? (githubToken || null) : null,
      attachedTo: "room",
      roomId: targetRoomId
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Filter user repos for search
  const filteredUserRepos = githubUserRepos.filter(r => 
    r.full_name.toLowerCase().includes(repoSearchQuery.toLowerCase()) ||
    r.name.toLowerCase().includes(repoSearchQuery.toLowerCase())
  );

  return (
    <div className={`w-full max-w-xl bg-card border border-border shadow-2xl rounded-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200 select-none ${anchorPosition === "top" ? "mb-2" : "my-2"}`}>
      
      {/* ─── 1. Top Header ─── */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-muted/40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-foreground text-background flex items-center justify-center shrink-0 shadow-xs">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-foreground tracking-tight">GitHub Integration (*g)</span>
              {githubUser && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1">
                  <Check className="w-2.5 h-2.5" />
                  @{githubUser.login}
                </span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground truncate">
              {selectedRepo ? selectedRepo : "Browse, pull, and push code directly from chat"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {githubUser && (
            <button
              onClick={() => disconnectGitHub()}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              title="Disconnect GitHub Account"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── 2. If Not Logged In & Not Bypassing: Show GitHub Login Form ─── */}
      {!githubUser && !isBypassingLogin ? (
        <div className="p-5 space-y-4">
          <div className="text-center space-y-1.5 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-foreground text-background flex items-center justify-center mx-auto shadow-md">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </div>
            <h3 className="text-sm font-bold text-foreground">Connect your GitHub Account</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Login to pull and push real repositories directly from Flub, create pull requests, and collaborate with your team in chat.
            </p>
          </div>

          <form onSubmit={handleConnectToken} className="space-y-3 max-w-md mx-auto">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-primary" />
                  GitHub Personal Access Token
                </label>
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo,read:user&description=Flub%20Chat%20Integration"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-primary hover:underline font-medium inline-flex items-center gap-0.5"
                >
                  Generate Token on GitHub ↗
                </a>
              </div>

              <div className="relative">
                <input
                  type={showToken ? "text" : "password"}
                  value={tokenInput}
                  onChange={e => setTokenInput(e.target.value)}
                  placeholder="ghp_... or github_pat_..."
                  className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary placeholder:text-muted-foreground pr-10 font-mono shadow-xs"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                Required scopes: <code className="font-mono text-primary font-semibold">repo</code> (for push/pull) and <code className="font-mono text-primary font-semibold">read:user</code>.
              </p>
            </div>

            {loginError && (
              <div className="p-2.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isGitHubConnecting || !tokenInput.trim()}
              className="w-full py-2.5 rounded-xl bg-foreground text-background font-semibold text-xs hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              {isGitHubConnecting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>{isGitHubConnecting ? "Connecting to GitHub..." : "Connect GitHub Account"}</span>
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setIsBypassingLogin(true)}
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                Or browse public repositories without logging in
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* ─── 3. Logged In or Browsing: Active Repo Interface ─── */
        <div>
          {/* Repo Selection Bar */}
          <div className="p-3 border-b border-border bg-muted/20 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={selectedRepo}
                  onChange={e => {
                    setSelectedRepo(e.target.value);
                    setIsSelectingRepo(false);
                  }}
                  onFocus={() => setIsSelectingRepo(true)}
                  placeholder="Select or type owner/repository (e.g. facebook/react)..."
                  className="w-full bg-background border border-border rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary placeholder:text-muted-foreground shadow-xs font-medium"
                />
              </div>

              {/* Branch Selector */}
              <div className="relative shrink-0">
                <select
                  value={selectedBranch}
                  onChange={e => {
                    setSelectedBranch(e.target.value);
                    setPrHead(e.target.value);
                  }}
                  className="appearance-none bg-background border border-border rounded-xl px-2.5 py-1.5 pr-7 text-xs font-mono text-foreground focus:outline-none focus:border-primary cursor-pointer shadow-xs"
                >
                  {branches.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-muted-foreground absolute right-2 top-2.5 pointer-events-none" />
              </div>

              {repoDetails?.html_url && (
                <a
                  href={repoDetails.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground shadow-xs transition-colors"
                  title="Open on GitHub"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {/* Quick Picker Dropdown for Authenticated User's Repos */}
            {isSelectingRepo && githubUserRepos.length > 0 && (
              <div className="max-h-48 overflow-y-auto bg-card border border-border rounded-xl p-1.5 shadow-lg space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 py-1 flex items-center justify-between">
                  <span>Your Repositories ({githubUserRepos.length})</span>
                  <button onClick={() => setIsSelectingRepo(false)} className="text-muted-foreground hover:text-foreground">✕</button>
                </div>
                {githubUserRepos.slice(0, 15).map(repo => (
                  <button
                    key={repo.id}
                    onClick={() => {
                      setSelectedRepo(repo.full_name);
                      setSelectedBranch(repo.default_branch || "main");
                      setPrHead(repo.default_branch || "main");
                      setPrBase(repo.default_branch || "main");
                      setIsSelectingRepo(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left ${
                      selectedRepo.toLowerCase() === repo.full_name.toLowerCase()
                        ? "bg-primary/10 text-primary font-semibold"
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <span className="font-medium truncate">{repo.full_name}</span>
                    <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
                      ★ {repo.stargazers_count}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center border-b border-border bg-muted/10 px-3">
            <button
              onClick={() => setActiveTab("actions")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === "actions"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Overview & Share
            </button>
            <button
              onClick={() => setActiveTab("pulls")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === "pulls"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <GitPullRequest className="w-3.5 h-3.5" />
              Pull Requests {pulls.length > 0 && `(${pulls.length})`}
            </button>
            <button
              onClick={() => setActiveTab("push")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === "push"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <GitCommit className="w-3.5 h-3.5" />
              Commit & Push
            </button>
            {isAdmin && (
              <button
                onClick={() => setActiveTab("access")}
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === "access"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Team Access
              </button>
            )}
          </div>

          {/* Tab 1: Overview & Share */}
          {activeTab === "actions" && (
            <div className="p-4 space-y-4">
              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-muted/40 border border-border flex items-center gap-2.5">
                  <Star className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-foreground">{repoDetails?.stargazers_count ?? 0}</div>
                    <div className="text-[10px] text-muted-foreground">Stars</div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border flex items-center gap-2.5">
                  <GitBranch className="w-4 h-4 text-primary shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-foreground font-mono">{branches.length}</div>
                    <div className="text-[10px] text-muted-foreground">Branches</div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-foreground">{repoDetails?.open_issues_count ?? 0}</div>
                    <div className="text-[10px] text-muted-foreground">Open Issues</div>
                  </div>
                </div>
              </div>

              {/* Share in Chat Card */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-foreground flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-primary" />
                    Share Repository in Chat
                  </h4>
                  <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={allowTeamPush}
                      onChange={e => setAllowTeamPush(e.target.checked)}
                      className="rounded text-primary focus:ring-primary w-3.5 h-3.5"
                    />
                    <span>Allow team to push commits</span>
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Post an interactive GitHub card into this chat. Team members can inspect branches, issues, and push code commits right from the conversation.
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleShareToChat}
                    className="flex-1 py-2 px-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Share in Chat (*g {selectedRepo})
                  </button>
                  <button
                    onClick={handleAttachToKanban}
                    className="py-2 px-3 rounded-xl bg-card border border-border hover:bg-muted text-foreground text-xs font-semibold transition-all shadow-xs cursor-pointer"
                    title="Link with server Kanban board"
                  >
                    Attach to Kanban
                  </button>
                </div>
              </div>

              {saveSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Repository attached successfully!
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Real Pull Requests */}
          {activeTab === "pulls" && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Pull Requests for {selectedRepo}</span>
                <button
                  onClick={() => setIsCreatingPR(!isCreatingPR)}
                  className="px-2.5 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  {isCreatingPR ? "Cancel" : "New Pull Request"}
                </button>
              </div>

              {/* Create PR Form */}
              {isCreatingPR && (
                <form onSubmit={handleCreatePR} className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase">Base (Target)</label>
                      <input
                        type="text"
                        value={prBase}
                        onChange={e => setPrBase(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg px-2.5 py-1 text-xs font-mono text-foreground focus:outline-none"
                        placeholder="main"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase">Head (Source)</label>
                      <input
                        type="text"
                        value={prHead}
                        onChange={e => setPrHead(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg px-2.5 py-1 text-xs font-mono text-foreground focus:outline-none"
                        placeholder="feature-branch"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    value={prTitle}
                    onChange={e => setPrTitle(e.target.value)}
                    placeholder="Pull request title..."
                    className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none placeholder:text-muted-foreground"
                    autoFocus
                  />

                  <textarea
                    value={prBody}
                    onChange={e => setPrBody(e.target.value)}
                    placeholder="Describe your changes..."
                    className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none placeholder:text-muted-foreground resize-none min-h-[60px]"
                  />

                  <button
                    type="submit"
                    disabled={isSubmittingPR || !prTitle.trim()}
                    className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    {isSubmittingPR && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isSubmittingPR ? "Submitting Pull Request..." : "Submit Pull Request to GitHub"}</span>
                  </button>
                </form>
              )}

              {prStatusMessage && (
                <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                  prStatusMessage.includes("Error") 
                    ? "bg-destructive/10 text-destructive border border-destructive/20" 
                    : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                }`}>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{prStatusMessage}</span>
                </div>
              )}

              {/* PR List */}
              <div className="max-h-60 overflow-y-auto space-y-2">
                {loadingPulls ? (
                  <div className="py-8 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
                    Fetching pull requests from GitHub...
                  </div>
                ) : pulls.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-xl">
                    No pull requests found in this repository.
                  </div>
                ) : (
                  pulls.map(pr => (
                    <a
                      key={pr.id}
                      href={pr.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-xl bg-card border border-border hover:border-primary/50 transition-all block group shadow-xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            pr.state === "open" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-purple-500/10 text-purple-500 border border-purple-500/20"
                          }`}>
                            {pr.state}
                          </span>
                          <span className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            #{pr.number} {pr.title}
                          </span>
                        </div>
                        <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-foreground shrink-0 ml-2" />
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-2">
                        <span>by {pr.user?.login || "contributor"}</span>
                        <span>•</span>
                        <span>{new Date(pr.created_at).toLocaleDateString()}</span>
                      </div>
                    </a>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Commit & Push (Real!) */}
          {activeTab === "push" && (
            <form onSubmit={handlePushCode} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-foreground">Commit & Push to {selectedRepo}</h4>
                  <p className="text-[10px] text-muted-foreground">Directly write files and push commits to branch: <code className="font-mono text-primary font-semibold">{selectedBranch}</code></p>
                </div>
                <button
                  type="button"
                  onClick={handleLoadExistingFile}
                  disabled={isLoadingExistingFile}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-border bg-background hover:bg-muted text-foreground transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                  title="Fetch current contents from GitHub"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingExistingFile ? "animate-spin" : ""}`} />
                  Load Current File
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase">File Path in Repository</label>
                <input
                  type="text"
                  value={filePath}
                  onChange={e => setFilePath(e.target.value)}
                  placeholder="e.g. README.md or src/index.ts"
                  className="w-full bg-background border border-border rounded-xl px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-primary shadow-xs"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Commit Message</label>
                <input
                  type="text"
                  value={commitMessage}
                  onChange={e => setCommitMessage(e.target.value)}
                  placeholder="feat: your commit message..."
                  className="w-full bg-background border border-border rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary shadow-xs"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase">File Content</label>
                <textarea
                  value={fileContent}
                  onChange={e => setFileContent(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl p-3 text-xs font-mono text-foreground focus:outline-none focus:border-primary resize-none min-h-[120px] leading-relaxed shadow-xs"
                  placeholder="// Paste or write file contents here..."
                />
              </div>

              {pushStatusMessage && (
                <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                  pushStatusMessage.includes("failed") || pushStatusMessage.includes("Error") 
                    ? "bg-destructive/10 text-destructive border border-destructive/20" 
                    : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium"
                }`}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{pushStatusMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isPushing || !filePath.trim() || !commitMessage.trim()}
                className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isPushing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isPushing ? "Pushing Commit to GitHub..." : `Commit & Push to ${selectedBranch}`}</span>
              </button>
            </form>
          )}

          {/* Tab 4: Team Access */}
          {activeTab === "access" && isAdmin && (
            <div className="p-4 space-y-3">
              <h4 className="text-xs font-bold text-foreground">Team Write & Push Permissions</h4>
              <p className="text-xs text-muted-foreground">
                Control which members in this server can push commits to <code className="font-mono text-foreground">{selectedRepo}</code>.
              </p>

              <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Team Push Status</span>
                  <span className="text-xs font-bold text-emerald-500">Enabled</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Team members can commit files directly through chat cards using the configured server connection.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
