"use client";

import { useAppStore } from "@/store/app-store";
import { 
  X, Trash2, Shield, Settings, Users as UsersIcon, Plus, UserPlus, Image as ImageIcon,
  GitBranch, Link2, Bell, AlertTriangle, Check, Search, Radio, Sliders, Eye, Lock,
  History, Copy, RefreshCw, ChevronRight, Hash, Sparkles, Layers, ExternalLink, Activity, FileText, Database
} from "lucide-react";
import { useState, useEffect, useRef } from "react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL 
  ? process.env.NEXT_PUBLIC_API_URL 
  : "https://flub-api.anshbhardwaj-student.workers.dev";

export function ServerSettingsModal() {
  const { 
    isServerSettingsOpen, 
    setServerSettingsOpen, 
    servers, 
    activeServerId, 
    updateServer, 
    deleteServer, 
    createRole, 
    updateRole, 
    deleteRole, 
    assignRole,
    githubRepos,
    linearIntegration,
    linearSyncLogs,
    isLinearSyncing,
    fetchLinearIntegration,
    fetchLinearLogs,
    syncLinearKanban,
    retryLinearSync,
    disconnectLinear,
    connectLinearApiKey,
    notionIntegration,
    notionDatabases,
    notionSyncLogs,
    isNotionSyncing,
    fetchNotionIntegration,
    fetchNotionDatabases,
    fetchNotionLogs,
    syncNotionKanban,
    retryNotionSync,
    disconnectNotion,
    connectNotionApiKey,
    updateNotionConfig
  } = useAppStore();

  const activeServer = servers.find((s) => s.id === activeServerId);
  const [activeTab, setActiveTab] = useState<"overview" | "roles" | "members" | "safety" | "integrations" | "audit">("overview");
  
  // Overview state
  const [name, setName] = useState(activeServer?.name || "");
  const [description, setDescription] = useState(activeServer?.description || "");
  const [defaultNotif, setDefaultNotif] = useState<"all" | "mentions">("mentions");
  const [systemChannelId, setSystemChannelId] = useState<string>("");
  const [afkTimeout, setAfkTimeout] = useState<number>(300);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteInputName, setDeleteInputName] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const iconInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  
  // Roles state
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleColor, setNewRoleColor] = useState("#86efac");
  const [rolePermSearch, setRolePermSearch] = useState("");

  // Members state
  const [memberSearch, setMemberSearch] = useState("");
  const [memberFilterRole, setMemberFilterRole] = useState<string>("all");

  // Safety state
  const [verificationLevel, setVerificationLevel] = useState<"none" | "low" | "medium" | "high">("low");
  const [contentFilter, setContentFilter] = useState<"disabled" | "unverified" | "all">("unverified");
  const [slowmode, setSlowmode] = useState<number>(0);

  // Integrations state
  const [webhookName, setWebhookName] = useState("");
  const [webhookChannel, setWebhookChannel] = useState("");
  const [createdWebhookUrl, setCreatedWebhookUrl] = useState<string | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Linear integration state
  const [linearApiKeyInput, setLinearApiKeyInput] = useState("");
  const [isConnectingLinearKey, setIsConnectingLinearKey] = useState(false);
  const [linearKeyError, setLinearKeyError] = useState<string | null>(null);
  const [linearSyncSuccess, setLinearSyncSuccess] = useState<string | null>(null);
  const [copiedLinearWebhook, setCopiedLinearWebhook] = useState(false);
  const [copiedLinearCallback, setCopiedLinearCallback] = useState(false);
  const [copiedLinearFrontend, setCopiedLinearFrontend] = useState(false);
  const [showLinearAdvancedUri, setShowLinearAdvancedUri] = useState(false);
  const [customLinearRedirectUri, setCustomLinearRedirectUri] = useState("");
  const LINEAR_CALLBACK_URL = `${API_URL}/api/linear/callback`;
  const LINEAR_FRONTEND_URL = typeof window !== "undefined"
    ? `${window.location.origin}/linear-callback`
    : "http://localhost:3000/linear-callback";
  const [notionTokenInput, setNotionTokenInput] = useState("");
  const [isConnectingNotionToken, setIsConnectingNotionToken] = useState(false);
  const [notionTokenError, setNotionTokenError] = useState<string | null>(null);
  const [notionSyncSuccess, setNotionSyncSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (activeServer) {
      setName(activeServer.name || "");
      setDescription(activeServer.description || "");
      if (activeServer.channels && activeServer.channels.length > 0 && !systemChannelId) {
        setSystemChannelId(activeServer.channels[0].id);
        setWebhookChannel(activeServer.channels[0].id);
      }
      if (activeServer.roles && activeServer.roles.length > 0 && !selectedRole) {
        setSelectedRole(activeServer.roles[0].id);
      }
      if (activeServerId) {
        fetchLinearIntegration(activeServerId);
        fetchLinearLogs(activeServerId);
        fetchNotionIntegration(activeServerId);
        fetchNotionLogs(activeServerId);
      }
    }
  }, [activeServer, activeServerId, fetchLinearIntegration, fetchLinearLogs]);

  useEffect(() => {
    function handleOAuthMsg(event: MessageEvent) {
      if (event.data?.type === "LINEAR_AUTH_SUCCESS" && activeServerId) {
        fetchLinearIntegration(activeServerId);
        fetchLinearLogs(activeServerId);
      }
      if (event.data?.type === "NOTION_AUTH_SUCCESS" && activeServerId) {
        fetchNotionIntegration(activeServerId);
        fetchNotionLogs(activeServerId);
      }
    }
    window.addEventListener("message", handleOAuthMsg);
    return () => window.removeEventListener("message", handleOAuthMsg);
  }, [activeServerId, fetchLinearIntegration, fetchLinearLogs]);

  if (!isServerSettingsOpen || !activeServer) return null;

  const handleSaveOverview = async () => {
    if (!activeServerId || !name.trim()) return;
    setSaving(true);
    let bannerUrl = activeServer.banner;
    if (bannerFile) {
      const formData = new FormData();
      formData.append("file", bannerFile);
      const res = await fetch(`${API_URL}/api/upload`, { method: "POST", body: formData });
      if (res.ok) bannerUrl = (await res.json()).url;
    }
    
    let iconUrl = activeServer.icon;
    if (iconFile) {
      const formData = new FormData();
      formData.append("file", iconFile);
      const res = await fetch(`${API_URL}/api/upload`, { method: "POST", body: formData });
      if (res.ok) iconUrl = (await res.json()).url;
    }
    
    await updateServer(activeServerId, { 
      name: name.trim(), 
      description: description.trim(),
      banner: bannerUrl, 
      icon: iconUrl 
    });
    setSaving(false);
    setBannerFile(null);
    setIconFile(null);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDelete = () => {
    if (deleteInputName !== activeServer.name) return;
    if (activeServerId) deleteServer(activeServerId);
    setServerSettingsOpen(false);
    setConfirmDelete(false);
  };
  
  const handleCreateRole = () => {
    if (newRoleName.trim() && activeServerId) {
      createRole(activeServerId, newRoleName.trim(), newRoleColor, { 
        MANAGE_SERVER: false, 
        SEND_MESSAGES: true,
        ACCESS_GITHUB: true,
        ATTACH_FILES: true
      });
      setNewRoleName("");
    }
  };

  const handleTogglePermission = (roleId: string, perm: string, currentVal: boolean) => {
    if (!activeServerId) return;
    const role = activeServer.roles?.find(r => r.id === roleId);
    if (role) {
      const newPerms = { ...role.permissions, [perm]: !currentVal };
      updateRole(activeServerId, roleId, { permissions: newPerms });
    }
  };

  const PERMISSIONS_CATEGORIES = [
    {
      category: "Anti-Spam & Integrations Guard",
      highlight: true,
      items: [
        { 
          key: "SYNC_INTEGRATIONS", 
          label: "Sync External Integrations (GitHub, Linear, Notion)",
          description: "Allows members with this role to trigger 2-way sync with Linear, sync Notion databases, and pull GitHub issues into the Kanban board. When disabled, members cannot sync to prevent board spam.",
          badge: "Anti-Spam"
        },
        { 
          key: "MANAGE_INTEGRATIONS", 
          label: "Connect & Disconnect Workspaces",
          description: "Allows connecting OAuth integrations (Linear, Notion) and linking GitHub repositories to this server.",
          badge: "Config"
        },
        { 
          key: "PUSH_REPOSITORIES", 
          label: "Push Commits & PRs to Shared GitHub Repos",
          description: "Allows members to push code commits and open pull requests to repositories shared in discussions.",
          badge: "Code Write"
        },
      ]
    },
    {
      category: "General Permissions",
      items: [
        { key: "MANAGE_SERVER", label: "Manage Flub Overview & Settings", description: "Edit server name, icon, banner, and general configurations." },
        { key: "MANAGE_ROLES", label: "Create & Edit Member Roles", description: "Create new roles and modify role permission assignments." },
        { key: "MANAGE_CHANNELS", label: "Create, Edit & Delete Channels", description: "Manage discussion rooms, categories, and stages." },
        { key: "VIEW_AUDIT_LOG", label: "View Administrative Audit Logs", description: "View recent moderation and server setting changes." },
      ]
    },
    {
      category: "Membership & Moderation",
      items: [
        { key: "KICK_MEMBERS", label: "Kick Members from Flub", description: "Remove members from the server." },
        { key: "BAN_MEMBERS", label: "Ban Members from Flub", description: "Permanently ban members from re-joining." },
        { key: "CREATE_INVITE", label: "Create & Share Server Invites", description: "Generate invite links for new participants." },
      ]
    },
    {
      category: "Text, Media & GitHub Permissions",
      items: [
        { key: "SEND_MESSAGES", label: "Send Messages in Channels", description: "Post text messages in discussion channels." },
        { key: "MANAGE_MESSAGES", label: "Delete & Pin Member Messages", description: "Moderate room chats by pinning or deleting messages." },
        { key: "ATTACH_FILES", label: "Upload Images, Videos & Docs", description: "Upload file attachments and screenshots." },
        { key: "ACCESS_GITHUB", label: "Access GitHub Shortcuts (*g commands)", description: "Use inline GitHub lookup commands in chat." },
      ]
    },
    {
      category: "Voice Stage Permissions",
      items: [
        { key: "CONNECT_VOICE", label: "Connect to Voice & Spatial Rooms", description: "Join audio channels and live stages." },
        { key: "SPEAK_VOICE", label: "Speak & Broadcast on Stages", description: "Transmit microphone audio to listeners." },
        { key: "MUTE_MEMBERS", label: "Mute Other Participants", description: "Server-mute members during voice sessions." },
      ]
    }
  ];

  const currentRole = activeServer.roles?.find(r => r.id === selectedRole) || activeServer.roles?.[0];

  const filteredMembers = (activeServer.members || []).filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(memberSearch.toLowerCase());
    const matchesRole = memberFilterRole === "all" || m.roleId === memberFilterRole;
    return matchesSearch && matchesRole;
  });

  const serverGitHubRepos = (githubRepos || []).filter(r => r.serverId === activeServerId);

  const mockAuditLogs = [
    { id: "1", action: "Updated Server Overview", user: "Admin", timestamp: "10 mins ago" },
    { id: "2", action: "Created Role: Core Contributor", user: "Admin", timestamp: "1 hour ago" },
    { id: "3", action: "Linked GitHub Repository flub/main", user: "Admin", timestamp: "2 hours ago" },
    { id: "4", action: "Created Channel: #dev-announcements", user: "Admin", timestamp: "Yesterday" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => { setServerSettingsOpen(false); setConfirmDelete(false); }}>
      <div className="w-full max-w-4xl h-[84vh] bg-background border border-border rounded-2xl shadow-2xl flex overflow-hidden" onClick={(e) => e.stopPropagation()}>
        
        {/* Sidebar */}
        <div className="w-64 bg-muted/30 border-r border-border flex flex-col p-4 shrink-0 select-none">
          <div className="px-2 mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground truncate">{activeServer.name}</h2>
            <p className="text-[10px] text-muted-foreground mt-0.5">Flub Management</p>
          </div>
          
          <div className="space-y-1 flex-1 overflow-y-auto">
            <button 
              onClick={() => setActiveTab("overview")} 
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "overview" ? "bg-card text-foreground border border-border shadow-xs" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <Settings className="w-3.5 h-3.5" /> Overview
            </button>
            <button 
              onClick={() => setActiveTab("roles")} 
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "roles" ? "bg-card text-foreground border border-border shadow-xs" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <Shield className="w-3.5 h-3.5" /> Roles & Permissions
            </button>
            <button 
              onClick={() => setActiveTab("members")} 
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "members" ? "bg-card text-foreground border border-border shadow-xs" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <UsersIcon className="w-3.5 h-3.5" /> Members ({activeServer.members?.length || 0})
            </button>
            <button 
              onClick={() => setActiveTab("safety")} 
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "safety" ? "bg-card text-foreground border border-border shadow-xs" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <Lock className="w-3.5 h-3.5" /> Safety & Moderation
            </button>
            <button 
              onClick={() => setActiveTab("integrations")} 
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "integrations" ? "bg-card text-foreground border border-border shadow-xs" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" /> GitHub & Webhooks
            </button>
            <button 
              onClick={() => setActiveTab("audit")} 
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "audit" ? "bg-card text-foreground border border-border shadow-xs" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <History className="w-3.5 h-3.5" /> Audit Log
            </button>
          </div>
          
          <div className="mt-auto pt-3 border-t border-border">
            <button 
              onClick={() => setConfirmDelete(true)} 
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Flub
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col bg-background relative overflow-y-auto">
          {/* Close button */}
          <div className="absolute top-4 right-4 z-20">
            <button 
              onClick={() => setServerSettingsOpen(false)} 
              className="p-1.5 rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-8 max-w-2xl">
            {/* ─────────────────── TAB: OVERVIEW ─────────────────── */}
            {activeTab === "overview" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div>
                  <h3 className="text-xl font-bold text-foreground">Flub Overview</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Customize your flub's identity, branding, and default channels.</p>
                </div>

                <div className="space-y-5">
                  {/* Icon & Banner */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">Flub Logo</label>
                      <div 
                        className="w-20 h-20 rounded-2xl bg-card border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden hover:border-primary transition-all shadow-xs"
                        onClick={() => iconInputRef.current?.click()}
                      >
                        {iconFile ? (
                          <img src={URL.createObjectURL(iconFile)} alt="Preview" className="w-full h-full object-cover" />
                        ) : activeServer.icon ? (
                          <img src={activeServer.icon} alt="Icon" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                      <input ref={iconInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => setIconFile(e.target.files?.[0] || null)} />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-2">Flub Header Banner</label>
                      <div 
                        className="h-20 rounded-2xl bg-card border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden hover:border-primary transition-all shadow-xs"
                        onClick={() => bannerInputRef.current?.click()}
                      >
                        {bannerFile ? (
                          <img src={URL.createObjectURL(bannerFile)} alt="Preview" className="w-full h-full object-cover" />
                        ) : activeServer.banner ? (
                          <img src={activeServer.banner} alt="Banner" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <ImageIcon className="w-4 h-4" /> Upload Banner Image
                          </span>
                        )}
                      </div>
                      <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} />
                    </div>
                  </div>

                  {/* Name & Topic */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Flub Name</label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Description / Topic</label>
                    <textarea 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                      placeholder="What is this flub about? Mention courses, research, or projects..."
                      className="w-full bg-card border border-border px-3.5 py-2 rounded-lg text-sm focus:outline-none focus:border-primary resize-none h-20"
                    />
                  </div>

                  {/* System Channel & Default Notifications */}
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">System Messages Channel</label>
                      <select 
                        value={systemChannelId} 
                        onChange={(e) => setSystemChannelId(e.target.value)}
                        className="w-full bg-card border border-border px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-primary"
                      >
                        {activeServer.channels?.map(ch => (
                          <option key={ch.id} value={ch.id}>#{ch.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">Default Notification Level</label>
                      <select 
                        value={defaultNotif} 
                        onChange={(e) => setDefaultNotif(e.target.value as any)}
                        className="w-full bg-card border border-border px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-primary"
                      >
                        <option value="mentions">Only @mentions</option>
                        <option value="all">All Messages</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <div>
                      {savedSuccess && (
                        <span className="text-emerald-500 font-semibold text-xs flex items-center gap-1.5 animate-in fade-in">
                          <Check className="w-3.5 h-3.5" /> Flub overview updated!
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={handleSaveOverview} 
                      disabled={saving} 
                      className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-95 transition-all shadow-xs"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ─────────────────── TAB: ROLES & GRANULAR PERMISSIONS ─────────────────── */}
            {activeTab === "roles" && (
              <div className="flex gap-6 animate-in fade-in slide-in-from-bottom-2">
                {/* Roles list */}
                <div className="w-56 shrink-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Roles</span>
                    <button 
                      onClick={handleCreateRole} 
                      className="p-1 rounded-md text-primary hover:bg-primary/10 transition-colors flex items-center text-xs font-semibold gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> New
                    </button>
                  </div>

                  {/* Create input */}
                  <div className="flex gap-1.5 items-center">
                    <input 
                      type="text" 
                      placeholder="Role name..." 
                      value={newRoleName} 
                      onChange={(e) => setNewRoleName(e.target.value)} 
                      className="w-full bg-card border border-border px-2.5 py-1.5 rounded-lg text-xs focus:outline-none focus:border-primary"
                    />
                    <input 
                      type="color" 
                      value={newRoleColor} 
                      onChange={(e) => setNewRoleColor(e.target.value)}
                      className="w-7 h-7 rounded border border-border cursor-pointer bg-transparent"
                    />
                  </div>

                  <div className="space-y-1 max-h-[50vh] overflow-y-auto pr-1">
                    {activeServer.roles?.map(role => (
                      <button 
                        key={role.id} 
                        onClick={() => setSelectedRole(role.id)} 
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          (selectedRole === role.id || (!selectedRole && activeServer.roles?.[0]?.id === role.id))
                            ? "bg-card text-foreground border border-border shadow-xs" 
                            : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: role.color }}></div>
                          <span className="truncate">{role.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Permissions editor */}
                {currentRole && (
                  <div className="flex-1 pl-4 border-l border-border space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 rounded-full shadow-xs" style={{ backgroundColor: currentRole.color }} />
                          <h4 className="text-base font-bold text-foreground">{currentRole.name}</h4>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-muted-foreground bg-muted border border-border">
                            {Object.values(currentRole.permissions || {}).filter(Boolean).length} granted
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Configure permissions for this role across server management, channels, and external integrations.
                        </p>
                      </div>
                      <button 
                        onClick={() => deleteRole(activeServerId!, currentRole.id)} 
                        className="text-xs text-rose-400 hover:text-rose-300 hover:underline px-2 py-1"
                      >
                        Delete Role
                      </button>
                    </div>

                    {/* Permissions search */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={rolePermSearch}
                        onChange={(e) => setRolePermSearch(e.target.value)}
                        placeholder="Search permissions (e.g. sync, github, manage, voice)..."
                        className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>

                    {/* Permissions Categories List */}
                    <div className="space-y-4 max-h-[52vh] overflow-y-auto pr-2">
                      {PERMISSIONS_CATEGORIES.map(cat => {
                        const matchingItems = cat.items.filter(p => 
                          !rolePermSearch.trim() ||
                          p.label.toLowerCase().includes(rolePermSearch.toLowerCase()) ||
                          p.description?.toLowerCase().includes(rolePermSearch.toLowerCase()) ||
                          p.key.toLowerCase().includes(rolePermSearch.toLowerCase())
                        );

                        if (matchingItems.length === 0) return null;

                        const isHighlighted = (cat as any).highlight;

                        return (
                          <div key={cat.category} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h5 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                {isHighlighted && <Shield className="w-3.5 h-3.5 text-amber-400" />}
                                <span>{cat.category}</span>
                              </h5>
                              {isHighlighted && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                  Anti-Spam Controls
                                </span>
                              )}
                            </div>

                            <div className={`p-3 rounded-2xl border space-y-1.5 ${
                              isHighlighted 
                                ? "bg-amber-500/5 border-amber-500/30 shadow-xs" 
                                : "bg-card border-border shadow-xs"
                            }`}>
                              {matchingItems.map(perm => {
                                const permsObj = typeof currentRole.permissions === "object" && currentRole.permissions !== null ? currentRole.permissions : {};
                                const isChecked = !!permsObj[perm.key];

                                return (
                                  <div 
                                    key={perm.key} 
                                    className="flex items-start justify-between gap-3 py-2 px-1 rounded-xl hover:bg-muted/30 transition-colors border-b border-border/30 last:border-0"
                                  >
                                    <div className="flex-1 min-w-0 pr-2">
                                      <div className="flex items-center gap-2">
                                        <span className="text-foreground font-semibold text-xs leading-none">
                                          {perm.label}
                                        </span>
                                        {(perm as any).badge && (
                                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                            {(perm as any).badge}
                                          </span>
                                        )}
                                      </div>
                                      {perm.description && (
                                        <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                                          {perm.description}
                                        </p>
                                      )}
                                    </div>

                                    <button 
                                      type="button"
                                      onClick={() => handleTogglePermission(currentRole.id, perm.key, isChecked)}
                                      className={`w-9 h-5 rounded-full relative transition-colors shrink-0 mt-0.5 ${
                                        isChecked ? "bg-emerald-500" : "bg-muted border border-border"
                                      }`}
                                      title={isChecked ? "Click to Revoke" : "Click to Grant"}
                                    >
                                      <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                                        isChecked ? "translate-x-4" : ""
                                      }`} />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ─────────────────── TAB: MEMBERS & MODERATION ─────────────────── */}
            {activeTab === "members" && (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                <div>
                  <h3 className="text-xl font-bold text-foreground">Flub Members</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Manage member roles, permissions, and moderation.</p>
                </div>

                {/* Filter and Search */}
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-muted-foreground" />
                    <input 
                      type="text" 
                      placeholder="Search members..." 
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      className="w-full bg-card border border-border pl-8 pr-3 py-1.5 rounded-lg text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <select 
                    value={memberFilterRole} 
                    onChange={(e) => setMemberFilterRole(e.target.value)}
                    className="bg-card border border-border px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:border-primary"
                  >
                    <option value="all">All Roles</option>
                    {activeServer.roles?.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                {/* Members list */}
                <div className="border border-border rounded-xl overflow-hidden bg-card shadow-xs">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-muted/40 border-b border-border">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold text-muted-foreground">User</th>
                        <th className="px-4 py-2.5 font-semibold text-muted-foreground">Role</th>
                        <th className="px-4 py-2.5 font-semibold text-muted-foreground text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMembers.map(member => (
                        <tr key={member.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20">
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
                                {member.avatar ? <img src={member.avatar} alt="Avatar" className="w-full h-full object-cover" /> : member.name.charAt(0)}
                              </div>
                              <span className="font-medium text-foreground">{member.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <select 
                              className="bg-muted/60 border border-border rounded-md px-2 py-1 text-xs focus:outline-none"
                              value={member.roleId || ""}
                              onChange={(e) => assignRole(activeServerId!, member.id, e.target.value)}
                            >
                              <option value="">Member</option>
                              {activeServer.roles?.map(r => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button 
                              onClick={() => alert(`Kicked member ${member.name} from flub.`)} 
                              className="text-xs text-destructive hover:underline"
                            >
                              Kick
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ─────────────────── TAB: SAFETY & MODERATION ─────────────────── */}
            {activeTab === "safety" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div>
                  <h3 className="text-xl font-bold text-foreground">Safety & Moderation</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Automated screening and anti-spam protection for this flub.</p>
                </div>

                <div className="space-y-4">
                  {/* Verification Levels */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">Community Verification Level</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "none", title: "None (Unrestricted)", desc: "Anyone can join and post immediately." },
                        { id: "low", title: "Low (Verified Email)", desc: "Members must have a verified email on Flub." },
                        { id: "medium", title: "Medium (Registered > 5m)", desc: "Must be registered for longer than 5 minutes." },
                        { id: "high", title: "High (Member > 10m)", desc: "Must be a member for 10m before posting." },
                      ].map(lvl => (
                        <div 
                          key={lvl.id}
                          onClick={() => setVerificationLevel(lvl.id as any)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all ${
                            verificationLevel === lvl.id 
                              ? "border-primary bg-card shadow-xs ring-1 ring-primary" 
                              : "border-border bg-card/60 hover:bg-card"
                          }`}
                        >
                          <div className="text-xs font-bold text-foreground">{lvl.title}</div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">{lvl.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Explicit Media Filter */}
                  <div className="p-4 rounded-xl border border-border bg-card space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Explicit Media & Link Filter</div>
                    <div className="space-y-1.5 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="contentFilter" checked={contentFilter === "all"} onChange={() => setContentFilter("all")} className="accent-primary" />
                        <span>Scan media & links from all members</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="contentFilter" checked={contentFilter === "unverified"} onChange={() => setContentFilter("unverified")} className="accent-primary" />
                        <span>Scan media from members without a role</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ─────────────────── TAB: LINEAR, GITHUB & WEBHOOKS ─────────────────── */}
            {activeTab === "integrations" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div>
                  <h3 className="text-xl font-bold text-foreground">Linear, GitHub & Webhook Integrations</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Manage 2-way Linear issue synchronization, push/pull error diagnostics, and GitHub repositories.</p>
                </div>

                {/* ANTI-SPAM & ROLE-BASED SYNC GUARD */}
                <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 shadow-sm">
                        <Shield className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-foreground">Anti-Spam & Role-Based Sync Guard</h4>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            Active Protection
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Control which member roles have permission to sync GitHub issues, Linear tickets, and Notion databases to prevent spam.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Roles List for Sync Permission */}
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Member Roles Permitted to Sync External Services:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {/* Admins & Owner (Always enabled) */}
                      <div className="p-2.5 rounded-xl border border-border bg-card/60 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                          <span className="text-xs font-bold text-foreground">Admin & Server Owner</span>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Always Allowed
                        </span>
                      </div>

                      {/* Dynamic Roles */}
                      {activeServer.roles && activeServer.roles.length > 0 ? (
                        activeServer.roles.map(role => {
                          const hasSyncPerm = role.permissions?.SYNC_INTEGRATIONS === true;
                          return (
                            <div key={role.id} className="p-2.5 rounded-xl border border-border bg-card flex items-center justify-between">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: role.color }} />
                                <span className="text-xs font-semibold text-foreground truncate">{role.name}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleTogglePermission(role.id, "SYNC_INTEGRATIONS", hasSyncPerm)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                                  hasSyncPerm
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 font-bold"
                                    : "bg-muted text-muted-foreground border border-border hover:text-foreground"
                                }`}
                              >
                                {hasSyncPerm ? "Permitted" : "Restricted"}
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-3 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground sm:col-span-2">
                          No custom roles created yet. Go to <strong className="text-foreground">Roles & Permissions</strong> tab to create specific roles (e.g. Developer, Contributor).
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* LINEAR INTEGRATION & DIAGNOSTICS */}
                <div className="p-4 rounded-2xl border border-[#5E6AD2]/30 bg-[#5E6AD2]/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#5E6AD2] flex items-center justify-center text-white shadow-sm">
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                          <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
                          <path d="M12 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8zm0 14a6 6 0 1 1 6-6 6 6 0 0 1-6 6z" opacity=".3" />
                        </svg>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-foreground">Linear Workspace & 2-Way Sync</h4>
                          {linearIntegration?.connected && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              linearIntegration.syncStatus === "error" || linearIntegration.lastSyncError
                                ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            }`}>
                              {linearIntegration.syncStatus === "error" || linearIntegration.lastSyncError ? "Push/Pull Error" : "Connected & Synced"}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Direct OAuth 2.0 integration &bull; 2-way Kanban syncing &bull; Chat command <code className="text-[#5E6AD2] font-mono">*l</code>
                        </p>
                      </div>
                    </div>

                    {linearIntegration?.connected && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={async () => {
                            if (!activeServerId) return;
                            setLinearSyncSuccess(null);
                            const res = await syncLinearKanban(activeServerId, "both");
                            if (res.success) {
                              setLinearSyncSuccess(`Synced: ${res.pulledCount} pulled, ${res.pushedCount} pushed`);
                              setTimeout(() => setLinearSyncSuccess(null), 4000);
                            }
                          }}
                          disabled={isLinearSyncing}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#5E6AD2] text-white hover:bg-[#5E6AD2]/90 transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isLinearSyncing ? "animate-spin" : ""}`} />
                          {isLinearSyncing ? "Syncing..." : "2-Way Sync"}
                        </button>
                        <button
                          onClick={async () => {
                            if (!activeServerId) return;
                            if (confirm("Disconnect Linear from this server?")) {
                              await disconnectLinear(activeServerId);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-colors"
                        >
                          Disconnect
                        </button>
                      </div>
                    )}
                  </div>

                  {linearSyncSuccess && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      {linearSyncSuccess}
                    </div>
                  )}

                  {!linearIntegration?.connected ? (
                    <div className="space-y-4 pt-2">
                      <div className="p-4 rounded-xl border border-border bg-card text-center space-y-4">
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                          Connect Linear to automatically synchronize tickets with your Flub Kanban board, report push/pull diagnostics, and create issues directly inside discussion rooms.
                        </p>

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
                            <div className="font-semibold text-foreground">💡 Important if Linear shows "Invalid URL":</div>
                            <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                              <li><strong>Developer URL field:</strong> Put <code className="font-mono text-foreground">{typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}</code> (root domain only).</li>
                              <li><strong>Callback URLs field:</strong> Paste one of the URLs below and press <kbd className="px-1 py-0.2 rounded bg-muted font-mono">Enter</kbd> (ensure no spaces).</li>
                            </ul>
                          </div>

                          {/* Option 1: Worker Callback */}
                          <div className="space-y-1">
                            <div className="text-[10px] font-semibold text-foreground">Option 1: Cloudflare Worker Callback (Recommended)</div>
                            <div className="flex items-center gap-2 bg-background border border-border rounded-lg p-1.5 pl-2.5 font-mono text-[11px] text-foreground select-all">
                              <span className="flex-1 truncate">{LINEAR_CALLBACK_URL}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(LINEAR_CALLBACK_URL.trim());
                                  setCopiedLinearCallback(true);
                                  setTimeout(() => setCopiedLinearCallback(false), 2000);
                                }}
                                className="px-2 py-1 rounded bg-[#5E6AD2]/10 hover:bg-[#5E6AD2]/20 text-[#5E6AD2] font-sans font-medium text-xs flex items-center gap-1 transition-colors shrink-0"
                              >
                                {copiedLinearCallback ? (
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

                          {/* Option 2: Frontend App Callback */}
                          <div className="space-y-1">
                            <div className="text-[10px] font-semibold text-foreground">Option 2: Local / App Callback (If Linear flags .workers.dev)</div>
                            <div className="flex items-center gap-2 bg-background border border-border rounded-lg p-1.5 pl-2.5 font-mono text-[11px] text-foreground select-all">
                              <span className="flex-1 truncate">{LINEAR_FRONTEND_URL}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(LINEAR_FRONTEND_URL.trim());
                                  setCopiedLinearFrontend(true);
                                  setTimeout(() => setCopiedLinearFrontend(false), 2000);
                                }}
                                className="px-2 py-1 rounded bg-secondary hover:bg-secondary/80 text-foreground font-sans font-medium text-xs flex items-center gap-1 transition-colors shrink-0"
                              >
                                {copiedLinearFrontend ? (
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
                              onClick={() => setShowLinearAdvancedUri(!showLinearAdvancedUri)}
                              className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                            >
                              <ChevronRight className={`w-3 h-3 transition-transform ${showLinearAdvancedUri ? "rotate-90" : ""}`} />
                              {showLinearAdvancedUri ? "Hide custom redirect URI override" : "Custom URI override (if you saved Option 2 or another URI in Linear)"}
                            </button>
                            {showLinearAdvancedUri && (
                              <div className="mt-2 space-y-1">
                                <div className="flex gap-1.5">
                                  <input
                                    type="text"
                                    value={customLinearRedirectUri}
                                    onChange={(e) => setCustomLinearRedirectUri(e.target.value)}
                                    placeholder={LINEAR_FRONTEND_URL}
                                    className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-[#5E6AD2] font-mono text-foreground placeholder:text-muted-foreground"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setCustomLinearRedirectUri(LINEAR_FRONTEND_URL)}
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

                        <div>
                          <button
                            onClick={() => {
                              let authUrl = `${API_URL}/api/linear/authorize?serverId=${encodeURIComponent(
                                activeServerId || "default"
                              )}&returnTo=${encodeURIComponent(window.location.origin)}`;
                              if (customLinearRedirectUri.trim()) {
                                authUrl += `&redirectUri=${encodeURIComponent(customLinearRedirectUri.trim())}`;
                              }
                              const width = 600, height = 700;
                              const left = window.screen.width / 2 - width / 2;
                              const top = window.screen.height / 2 - height / 2;
                              window.open(authUrl, "Linear OAuth", `width=${width},height=${height},top=${top},left=${left}`);
                            }}
                            className="px-5 py-2.5 rounded-xl bg-[#5E6AD2] hover:bg-[#5E6AD2]/90 text-white font-semibold text-xs transition-all shadow-md inline-flex items-center gap-2"
                          >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                              <path d="M2.84 8.7a10.87 10.87 0 0 1 12.46-5.86 1 1 0 1 1-.44 1.95 8.87 8.87 0 0 0-10.17 4.79 1 1 0 1 1-1.85-.88zm18.32 6.6a10.87 10.87 0 0 1-12.46 5.86 1 1 0 1 1 .44-1.95 8.87 8.87 0 0 0 10.17-4.79 1 1 0 1 1 1.85.88z" />
                            </svg>
                            Authorize Linear Workspace (OAuth)
                          </button>
                        </div>
                      </div>

                      {/* API Key Fallback */}
                      <div className="pt-2 border-t border-border/50">
                        <div className="text-[11px] font-semibold text-muted-foreground mb-2">Or connect via Personal API Key:</div>
                        <div className="flex gap-2">
                          <input
                            type="password"
                            placeholder="lin_api_..."
                            value={linearApiKeyInput}
                            onChange={(e) => setLinearApiKeyInput(e.target.value)}
                            className="flex-1 bg-card border border-border px-3 py-1.5 rounded-xl text-xs font-mono text-foreground focus:outline-none focus:border-[#5E6AD2]"
                          />
                          <button
                            onClick={async () => {
                              if (!linearApiKeyInput.trim() || !activeServerId) return;
                              setIsConnectingLinearKey(true);
                              setLinearKeyError(null);
                              try {
                                const ok = await connectLinearApiKey(activeServerId, linearApiKeyInput.trim());
                                if (ok) setLinearApiKeyInput("");
                                else setLinearKeyError("Failed to connect with provided key");
                              } catch (err: any) {
                                setLinearKeyError(err.message || "Connection error");
                              } finally {
                                setIsConnectingLinearKey(false);
                              }
                            }}
                            disabled={isConnectingLinearKey || !linearApiKeyInput.trim()}
                            className="px-4 py-1.5 rounded-xl bg-secondary text-secondary-foreground text-xs font-medium hover:bg-secondary/80 transition-colors disabled:opacity-50"
                          >
                            {isConnectingLinearKey ? "Verifying..." : "Connect Key"}
                          </button>
                        </div>
                        {linearKeyError && (
                          <p className="text-[10px] text-rose-400 mt-1">{linearKeyError}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 pt-1">
                      {/* Workspace metadata */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3 rounded-xl border border-border bg-card">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Workspace</div>
                          <div className="font-bold text-xs text-foreground mt-0.5 truncate">{linearIntegration.workspaceName}</div>
                          {linearIntegration.workspaceUrl && (
                            <a href={linearIntegration.workspaceUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#5E6AD2] hover:underline flex items-center gap-1 mt-1">
                              View in Linear <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>

                        <div className="p-3 rounded-xl border border-border bg-card">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Active Team</div>
                          <div className="font-bold text-xs text-foreground mt-0.5 flex items-center gap-1.5">
                            <span>{linearIntegration.teamName || "Primary Team"}</span>
                            {linearIntegration.teamKey && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#5E6AD2]/10 text-[#5E6AD2]">
                                {linearIntegration.teamKey}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-1">
                            {linearIntegration.states?.length || 0} workflow states
                          </div>
                        </div>

                        <div className="p-3 rounded-xl border border-border bg-card">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Sync Health</div>
                          <div className="font-bold text-xs text-foreground mt-0.5 flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${linearIntegration.syncStatus === "error" ? "bg-rose-500 animate-pulse" : "bg-emerald-400"}`} />
                            <span className="capitalize">{linearIntegration.syncStatus || "Healthy"}</span>
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-1">
                            {linearIntegration.lastSyncAt ? new Date(linearIntegration.lastSyncAt).toLocaleTimeString() : "Never"}
                          </div>
                        </div>
                      </div>

                      {/* Push/Pull Diagnostics Table */}
                      <div className="space-y-2 pt-2 border-t border-border">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-[#5E6AD2]" />
                            Push & Pull Error Diagnostics
                          </h5>
                          <button
                            onClick={async () => {
                              if (!activeServerId) return;
                              await retryLinearSync(activeServerId);
                            }}
                            className="px-2 py-1 text-[10px] font-semibold rounded-lg bg-card border border-border hover:bg-muted text-foreground transition-colors flex items-center gap-1"
                          >
                            <RefreshCw className="w-2.5 h-2.5" />
                            Retry Failed Sync
                          </button>
                        </div>

                        {linearIntegration.lastSyncError && (
                          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs space-y-1">
                            <div className="font-bold flex items-center gap-1 text-rose-400">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Active Sync Alert
                            </div>
                            <div className="font-mono text-[10px] break-all">{linearIntegration.lastSyncError}</div>
                          </div>
                        )}

                        <div className="max-h-48 overflow-y-auto space-y-1 pr-1 font-mono text-[10px]">
                          {linearSyncLogs.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground font-sans text-xs border border-dashed border-border rounded-xl">
                              No push/pull errors recorded. Sync pipeline operating smoothly.
                            </div>
                          ) : (
                            linearSyncLogs.map((log) => (
                              <div
                                key={log.id}
                                className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                                  log.status === "error"
                                    ? "bg-rose-500/5 border-rose-500/20 text-rose-300"
                                    : log.status === "warning"
                                    ? "bg-amber-500/5 border-amber-500/20 text-amber-300"
                                    : "bg-card border-border text-foreground"
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="uppercase font-bold tracking-wider px-1 py-0.2 rounded bg-muted/60 text-muted-foreground text-[9px] shrink-0">
                                    {log.action}
                                  </span>
                                  <span className="truncate font-sans font-medium text-xs">{log.message}</span>
                                </div>
                                <span className="text-muted-foreground shrink-0 text-[9px]">
                                  {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Realtime Cloudflare Webhook Endpoint */}
                      <div className="p-3 bg-muted/40 border border-border rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="text-[11px] font-semibold text-foreground flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#5E6AD2]" />
                            Cloudflare Realtime Webhook Route
                          </div>
                          <span className="text-[10px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            Live Sync Active
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          Add this webhook in Linear (Settings &rarr; API &rarr; Webhooks) for instant zero-latency syncing when tickets are created, updated, or removed:
                        </p>
                        <div className="flex items-center justify-between gap-2 bg-card p-2 rounded-lg border border-border">
                          <code className="text-[10px] font-mono text-muted-foreground truncate">{`${API_URL}/api/linear/webhook`}</code>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(`${API_URL}/api/linear/webhook`);
                              setCopiedLinearWebhook(true);
                              setTimeout(() => setCopiedLinearWebhook(false), 2000);
                            }}
                            className="text-xs text-[#5E6AD2] hover:text-[#5E6AD2]/80 flex items-center gap-1 shrink-0 font-medium"
                          >
                            {copiedLinearWebhook ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedLinearWebhook ? "Copied" : "Copy"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* NOTION INTEGRATION & 2-WAY SYNC */}
                <div className="p-4 rounded-2xl border border-border bg-card space-y-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-foreground text-background flex items-center justify-center font-bold shadow-sm">
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                          <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
                        </svg>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-foreground">Notion Workspace & Kanban Sync</h4>
                          {notionIntegration?.connected && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              notionIntegration.syncStatus === "error" || notionIntegration.lastSyncError
                                ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            }`}>
                              {notionIntegration.syncStatus === "error" || notionIntegration.lastSyncError ? "Sync Error" : "Connected & Synced"}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Direct OAuth 2.0 &bull; Database Kanban 2-Way Sync &bull; Chat command <code className="text-foreground font-mono font-semibold">*n</code>
                        </p>
                      </div>
                    </div>

                    {notionIntegration?.connected && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={async () => {
                            if (!activeServerId) return;
                            setNotionSyncSuccess(null);
                            const res = await syncNotionKanban(activeServerId, "both");
                            if (res.success) {
                              setNotionSyncSuccess(`Synced: ${res.pulledCount} pulled, ${res.pushedCount} pushed`);
                              setTimeout(() => setNotionSyncSuccess(null), 4000);
                            }
                          }}
                          disabled={isNotionSyncing}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-foreground text-background hover:opacity-90 transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isNotionSyncing ? "animate-spin" : ""}`} />
                          {isNotionSyncing ? "Syncing..." : "Notion Sync"}
                        </button>
                        <button
                          onClick={async () => {
                            if (!activeServerId) return;
                            if (confirm("Disconnect Notion from this server?")) {
                              await disconnectNotion(activeServerId);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-colors"
                        >
                          Disconnect
                        </button>
                      </div>
                    )}
                  </div>

                  {notionSyncSuccess && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      {notionSyncSuccess}
                    </div>
                  )}

                  {!notionIntegration?.connected ? (
                    <div className="space-y-4 pt-2">
                      <div className="p-4 rounded-xl border border-border bg-card text-center space-y-3">
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                          Connect your Notion workspace to search docs in chat, pull roadmaps and tasks into Kanban, and sync project cards both ways.
                        </p>
                        <button
                          onClick={() => {
                            // Seamless Cloudflare Worker route for Notion OAuth
                            const authUrl = `${API_URL}/api/notion/authorize?serverId=${encodeURIComponent(
                              activeServerId || "default"
                            )}&returnTo=${encodeURIComponent(window.location.origin)}`;
                            const width = 600, height = 700;
                            const left = window.screen.width / 2 - width / 2;
                            const top = window.screen.height / 2 - height / 2;
                            window.open(authUrl, "Notion OAuth", `width=${width},height=${height},top=${top},left=${left}`);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-foreground hover:opacity-90 text-background font-semibold text-xs transition-all shadow-md inline-flex items-center gap-2"
                        >
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
                          </svg>
                          Authorize Notion Workspace (OAuth)
                        </button>
                      </div>

                      {/* Internal Token fallback */}
                      <div className="pt-2 border-t border-border/50">
                        <div className="text-[11px] font-semibold text-muted-foreground mb-2">Or connect via Internal Integration Token:</div>
                        <div className="flex gap-2">
                          <input
                            type="password"
                            placeholder="secret_... or ntn_..."
                            value={notionTokenInput}
                            onChange={(e) => setNotionTokenInput(e.target.value)}
                            className="flex-1 bg-background border border-border px-3 py-1.5 rounded-xl text-xs font-mono text-foreground focus:outline-none focus:border-foreground"
                          />
                          <button
                            onClick={async () => {
                              if (!notionTokenInput.trim() || !activeServerId) return;
                              setIsConnectingNotionToken(true);
                              setNotionTokenError(null);
                              try {
                                const ok = await connectNotionApiKey(activeServerId, notionTokenInput.trim());
                                if (ok) setNotionTokenInput("");
                                else setNotionTokenError("Failed to connect with provided Notion token");
                              } catch (err: any) {
                                setNotionTokenError(err.message || "Connection error");
                              } finally {
                                setIsConnectingNotionToken(false);
                              }
                            }}
                            disabled={isConnectingNotionToken || !notionTokenInput.trim()}
                            className="px-4 py-1.5 rounded-xl bg-secondary text-secondary-foreground text-xs font-medium hover:bg-secondary/80 transition-colors disabled:opacity-50"
                          >
                            {isConnectingNotionToken ? "Verifying..." : "Connect Token"}
                          </button>
                        </div>
                        {notionTokenError && (
                          <p className="text-[10px] text-rose-400 mt-1">{notionTokenError}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3 rounded-xl border border-border bg-card">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Workspace</div>
                          <div className="font-bold text-xs text-foreground mt-0.5 truncate">{notionIntegration.workspaceName}</div>
                          <div className="text-[10px] text-muted-foreground mt-1">Connected via OAuth</div>
                        </div>

                        <div className="p-3 rounded-xl border border-border bg-card">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Active Database</div>
                          <div className="font-bold text-xs text-foreground mt-0.5 truncate">
                            {notionIntegration.selectedDatabaseName || "None selected"}
                          </div>
                          {notionDatabases.length > 0 && (
                            <select
                              value={notionIntegration.selectedDatabaseId || ""}
                              onChange={async (e) => {
                                const selected = notionDatabases.find(d => d.id === e.target.value);
                                if (selected && activeServerId) {
                                  await updateNotionConfig(activeServerId, { databaseId: selected.id, databaseName: selected.title });
                                }
                              }}
                              className="mt-1 text-[10px] bg-background border border-border rounded px-1.5 py-0.5 text-foreground w-full"
                            >
                              <option value="">Select Database...</option>
                              {notionDatabases.map(db => (
                                <option key={db.id} value={db.id}>{db.title}</option>
                              ))}
                            </select>
                          )}
                        </div>

                        <div className="p-3 rounded-xl border border-border bg-card">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Sync Health</div>
                          <div className="font-bold text-xs text-foreground mt-0.5 flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${notionIntegration.syncStatus === "error" ? "bg-rose-500 animate-pulse" : "bg-emerald-400"}`} />
                            <span className="capitalize">{notionIntegration.syncStatus || "Healthy"}</span>
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-1">
                            {notionIntegration.lastSyncAt ? new Date(notionIntegration.lastSyncAt).toLocaleTimeString() : "Never"}
                          </div>
                        </div>
                      </div>

                      {/* Notion Diagnostics Logs */}
                      <div className="space-y-2 pt-2 border-t border-border">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-primary" />
                            Notion Sync Diagnostics
                          </h5>
                          <button
                            onClick={async () => {
                              if (!activeServerId) return;
                              await retryNotionSync(activeServerId);
                            }}
                            className="px-2 py-1 text-[10px] font-semibold rounded-lg bg-card border border-border hover:bg-muted text-foreground transition-colors flex items-center gap-1"
                          >
                            <RefreshCw className="w-2.5 h-2.5" />
                            Retry Sync
                          </button>
                        </div>

                        {notionIntegration.lastSyncError && (
                          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs space-y-1">
                            <div className="font-bold flex items-center gap-1 text-rose-400">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Active Sync Alert
                            </div>
                            <div className="font-mono text-[10px] break-all">{notionIntegration.lastSyncError}</div>
                          </div>
                        )}

                        <div className="max-h-40 overflow-y-auto space-y-1 pr-1 font-mono text-[10px]">
                          {notionSyncLogs.length === 0 ? (
                            <div className="p-3 text-center text-muted-foreground font-sans text-xs border border-dashed border-border rounded-xl">
                              No Notion sync errors recorded.
                            </div>
                          ) : (
                            notionSyncLogs.map((log) => (
                              <div
                                key={log.id}
                                className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                                  log.status === "error"
                                    ? "bg-rose-500/5 border-rose-500/20 text-rose-300"
                                    : log.status === "warning"
                                    ? "bg-amber-500/5 border-amber-500/20 text-amber-300"
                                    : "bg-card border-border text-foreground"
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="uppercase font-bold tracking-wider px-1 py-0.2 rounded bg-muted/60 text-muted-foreground text-[9px] shrink-0">
                                    {log.action}
                                  </span>
                                  <span className="truncate font-sans font-medium text-xs">{log.message}</span>
                                </div>
                                <span className="text-muted-foreground shrink-0 text-[9px]">
                                  {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Connected GitHub Repositories */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Connected GitHub Repositories</h4>
                  </div>
                  
                  {serverGitHubRepos.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-border bg-card text-center text-xs text-muted-foreground">
                      No GitHub repository attached yet. Type <code className="text-primary font-mono">*gRepo/Branch</code> in chat to connect one!
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {serverGitHubRepos.map(repo => (
                        <div key={repo.id} className="p-3 rounded-xl border border-border bg-card flex items-center justify-between shadow-xs">
                          <div className="flex items-center gap-2.5">
                            <GitBranch className="w-4 h-4 text-primary" />
                            <div>
                              <div className="text-xs font-bold text-foreground">{repo.repoName}</div>
                              <div className="text-[10px] text-muted-foreground font-mono">Branch: {repo.branch || "main"}</div>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20">
                            Connected
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Incoming Webhooks */}
                <div className="space-y-3 pt-4 border-t border-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Create Channel Webhook</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      type="text" 
                      placeholder="Webhook name (e.g. GitHub CI)" 
                      value={webhookName}
                      onChange={(e) => setWebhookName(e.target.value)}
                      className="bg-card border border-border px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:border-primary"
                    />
                    <select 
                      value={webhookChannel} 
                      onChange={(e) => setWebhookChannel(e.target.value)}
                      className="bg-card border border-border px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:border-primary"
                    >
                      {activeServer.channels?.map(ch => (
                        <option key={ch.id} value={ch.id}>#{ch.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <button 
                    onClick={() => {
                      if (!webhookName.trim()) return;
                      const url = `${API_URL}/api/webhooks/${activeServerId}/${webhookChannel}?token=flub_${Math.random().toString(36).slice(2, 10)}`;
                      setCreatedWebhookUrl(url);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-95 shadow-xs"
                  >
                    Generate Webhook URL
                  </button>

                  {createdWebhookUrl && (
                    <div className="p-3 bg-muted/60 border border-border rounded-xl flex items-center justify-between gap-2 mt-2">
                      <code className="text-[11px] font-mono text-muted-foreground truncate">{createdWebhookUrl}</code>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(createdWebhookUrl);
                          setCopiedWebhook(true);
                          setTimeout(() => setCopiedWebhook(false), 2000);
                        }}
                        className="px-2 py-1 bg-card border border-border rounded text-[10px] font-semibold text-foreground hover:bg-muted flex items-center gap-1"
                      >
                        {copiedWebhook ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        {copiedWebhook ? "Copied" : "Copy"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ─────────────────── TAB: AUDIT LOG ─────────────────── */}
            {activeTab === "audit" && (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                <div>
                  <h3 className="text-xl font-bold text-foreground">Flub Audit Log</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Chronological record of administrative updates and member actions.</p>
                </div>

                <div className="space-y-2">
                  {mockAuditLogs.map(log => (
                    <div key={log.id} className="p-3 rounded-xl border border-border bg-card flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                          <History className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-foreground">{log.action}</div>
                          <div className="text-[10px] text-muted-foreground">Triggered by {log.user}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-60 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-bold text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Delete Flub: {activeServer.name}
            </h4>
            <p className="text-xs text-muted-foreground">
              This action is permanent and cannot be undone. All messages, channels, discussions, and Kanban tasks will be permanently removed.
            </p>
            <div>
              <label className="block text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1.5">
                Type the flub name <span className="text-foreground font-mono">"{activeServer.name}"</span> to confirm:
              </label>
              <input 
                type="text" 
                value={deleteInputName} 
                onChange={(e) => setDeleteInputName(e.target.value)} 
                placeholder={activeServer.name}
                className="w-full bg-muted/60 border border-border px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-destructive"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button 
                onClick={() => setConfirmDelete(false)} 
                className="px-4 py-1.5 rounded-lg border border-border text-xs font-semibold text-muted-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                disabled={deleteInputName !== activeServer.name}
                className="px-4 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
