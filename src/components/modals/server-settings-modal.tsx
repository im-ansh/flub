"use client";

import { useAppStore } from "@/store/app-store";
import { 
  X, Trash2, Shield, Settings, Users as UsersIcon, Plus, UserPlus, Image as ImageIcon,
  GitBranch, Link2, Bell, AlertTriangle, Check, Search, Radio, Sliders, Eye, EyeOff, Key, AlertCircle, Lock,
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
    transferOwnership,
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
  const [showLinearApiKeyText, setShowLinearApiKeyText] = useState(false);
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
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 pb-12">
                {/* Header */}
                <div className="pb-6 border-b border-border/40">
                  <h3 className="text-[28px] font-bold text-[#222222] dark:text-zinc-100 tracking-tight leading-[1.18]">Integrations</h3>
                  <p className="text-base font-medium text-[#6a6a6a] dark:text-zinc-400 mt-2">Connect your team's tools to sync tasks, issues, and repositories seamlessly.</p>
                </div>

                {/* Notion Integration Card */}
                <div className="bg-card rounded-[20px] border border-border shadow-[0_2px_6px_rgba(0,0,0,0.04),_0_4px_8px_rgba(0,0,0,0.02)] overflow-hidden">
                  <div className="p-6 md:p-8 space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-[14px] bg-white border border-[#dddddd] shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
                          <img src="https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png" alt="Notion" className="w-8 h-8 object-contain" />
                        </div>
                        <div>
                          <h4 className="text-[20px] font-semibold text-[#222222] dark:text-zinc-100 tracking-[-0.18px]">Notion Workspace</h4>
                          <p className="text-[14px] font-medium text-[#6a6a6a] dark:text-zinc-400 mt-1 max-w-sm leading-[1.43]">
                            Connect your workspace to search docs, sync Kanban boards, and share pages directly in chat.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-start md:items-end gap-2">
                        {!notionIntegration?.connected ? (
                          <button
                            onClick={() => {
                              const authUrl = `${API_URL}/api/notion/authorize?serverId=${encodeURIComponent(activeServerId || 'default')}&returnTo=${encodeURIComponent(window.location.origin)}`;
                              window.open(authUrl, "Notion OAuth", "width=600,height=700");
                            }}
                            className="px-6 py-3 rounded-[8px] bg-[#ff385c] hover:bg-[#e00b41] text-white text-[14px] font-medium transition-transform hover:scale-[0.98] focus:ring-2 focus:ring-[#222222] focus:ring-offset-2"
                          >
                            Connect Notion
                          </button>
                        ) : (
                          <div className="flex items-center gap-3">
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
                              className="px-4 py-2.5 rounded-[8px] border border-[#dddddd] hover:bg-[#f7f7f7] dark:border-zinc-800 dark:hover:bg-zinc-800 text-[#222222] dark:text-zinc-200 text-[14px] font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                              <RefreshCw className={`w-4 h-4 ${isNotionSyncing ? 'animate-spin' : ''}`} />
                              {isNotionSyncing ? 'Syncing...' : 'Sync Now'}
                            </button>
                            <button
                              onClick={async () => {
                                if (!activeServerId) return;
                                if (confirm("Disconnect Notion from this server?")) await disconnectNotion(activeServerId);
                              }}
                              className="p-2.5 rounded-[8px] text-[#c13515] hover:bg-[#c13515]/10 transition-colors"
                              title="Disconnect Notion"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                        {notionIntegration?.connected && (
                          <span className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Connected & Synced
                          </span>
                        )}
                      </div>
                    </div>

                    {notionIntegration?.connected && (
                      <div className="pt-6 border-t border-[#dddddd] dark:border-zinc-800">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[12px] font-bold text-[#6a6a6a] dark:text-zinc-500 uppercase tracking-wider mb-2">Active Database</label>
                            {notionDatabases.length > 0 ? (
                              <select
                                value={notionIntegration.selectedDatabaseId || ""}
                                onChange={async (e) => {
                                  const selected = notionDatabases.find(d => d.id === e.target.value);
                                  if (selected && activeServerId) await updateNotionConfig(activeServerId, { databaseId: selected.id, databaseName: selected.title });
                                }}
                                className="w-full bg-[#f7f7f7] dark:bg-zinc-900 border border-[#dddddd] dark:border-zinc-800 rounded-[8px] px-4 py-3 text-[14px] font-medium text-[#222222] dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#222222]"
                              >
                                <option value="">Select Database...</option>
                                {notionDatabases.map(db => (
                                  <option key={db.id} value={db.id}>{db.title}</option>
                                ))}
                              </select>
                            ) : (
                              <div className="text-[14px] font-medium text-[#222222] dark:text-zinc-300 px-4 py-3 bg-[#f7f7f7] dark:bg-zinc-900 rounded-[8px] border border-[#dddddd] dark:border-zinc-800">
                                {notionIntegration.selectedDatabaseName || "No database selected"}
                              </div>
                            )}
                          </div>
                          <div>
                            <label className="block text-[12px] font-bold text-[#6a6a6a] dark:text-zinc-500 uppercase tracking-wider mb-2">Workspace Name</label>
                            <div className="text-[14px] font-medium text-[#222222] dark:text-zinc-300 px-4 py-3 bg-[#f7f7f7] dark:bg-zinc-900 rounded-[8px] border border-[#dddddd] dark:border-zinc-800 truncate">
                              {notionIntegration.workspaceName}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Linear Integration Card */}
                <div className="bg-card rounded-[20px] border border-border shadow-[0_2px_6px_rgba(0,0,0,0.04),_0_4px_8px_rgba(0,0,0,0.02)] overflow-hidden">
                  <div className="p-6 md:p-8 space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-[14px] bg-white border border-[#dddddd] shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
                          <img src="https://upload.wikimedia.org/wikipedia/commons/a/ab/Linear_app_logo.png" alt="Linear" className="w-9 h-9 object-contain" />
                        </div>
                        <div>
                          <h4 className="text-[20px] font-semibold text-[#222222] dark:text-zinc-100 tracking-[-0.18px]">Linear Workspace</h4>
                          <p className="text-[14px] font-medium text-[#6a6a6a] dark:text-zinc-400 mt-1 max-w-sm leading-[1.43]">
                            Manage 2-way issue synchronization and connect your ticketing workflow natively into chat.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-start md:items-end gap-2">
                        {!linearIntegration?.connected ? (
                          <button
                            onClick={() => {
                              // Focus the input
                              document.getElementById('linear-api-key')?.focus();
                            }}
                            className="px-6 py-3 rounded-[8px] bg-[#ff385c] hover:bg-[#e00b41] text-white text-[14px] font-medium transition-transform hover:scale-[0.98] focus:ring-2 focus:ring-[#222222] focus:ring-offset-2"
                          >
                            Connect Linear
                          </button>
                        ) : (
                          <div className="flex items-center gap-3">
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
                              className="px-4 py-2.5 rounded-[8px] border border-[#dddddd] hover:bg-[#f7f7f7] dark:border-zinc-800 dark:hover:bg-zinc-800 text-[#222222] dark:text-zinc-200 text-[14px] font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                              <RefreshCw className={`w-4 h-4 ${isLinearSyncing ? 'animate-spin' : ''}`} />
                              {isLinearSyncing ? 'Syncing...' : 'Sync Now'}
                            </button>
                            <button
                              onClick={async () => {
                                if (!activeServerId) return;
                                if (confirm("Disconnect Linear from this server?")) await disconnectLinear(activeServerId);
                              }}
                              className="p-2.5 rounded-[8px] text-[#c13515] hover:bg-[#c13515]/10 transition-colors"
                              title="Disconnect Linear"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                        {linearIntegration?.connected && (
                          <span className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Connected & Synced
                          </span>
                        )}
                      </div>
                    </div>

                    {!linearIntegration?.connected && (
                      <div className="pt-6 border-t border-[#dddddd] dark:border-zinc-800">
                        <label className="block text-[14px] font-bold text-[#222222] dark:text-zinc-200 mb-2">Personal API Key</label>
                        <p className="text-[14px] text-[#6a6a6a] dark:text-zinc-400 mb-4">
                          Generate a key in <a href="https://linear.app/settings/api" target="_blank" rel="noreferrer" className="text-[#5E6AD2] hover:underline font-semibold">Linear API Settings</a> and paste it below.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <div className="relative flex-1">
                            <input
                              id="linear-api-key"
                              type={showLinearApiKeyText ? "text" : "password"}
                              placeholder="lin_api_..."
                              value={linearApiKeyInput}
                              onChange={(e) => setLinearApiKeyInput(e.target.value)}
                              className="w-full bg-[#f7f7f7] dark:bg-zinc-900 border border-[#dddddd] dark:border-zinc-800 pl-4 pr-12 py-3 rounded-[8px] text-[14px] font-mono text-[#222222] dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#222222]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowLinearApiKeyText(!showLinearApiKeyText)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6a6a6a] hover:text-[#222222] dark:hover:text-zinc-200 transition-colors"
                            >
                              {showLinearApiKeyText ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                          <button
                            onClick={async () => {
                              if (!linearApiKeyInput.trim() || !activeServerId) return;
                              setIsConnectingLinearKey(true);
                              setLinearKeyError(null);
                              try {
                                const ok = await connectLinearApiKey(activeServerId, linearApiKeyInput.trim());
                                if (ok) setLinearApiKeyInput("");
                                else setLinearKeyError("Failed to connect.");
                              } catch (err: any) {
                                setLinearKeyError(err.message || "Connection error.");
                              } finally {
                                setIsConnectingLinearKey(false);
                              }
                            }}
                            disabled={isConnectingLinearKey || !linearApiKeyInput.trim()}
                            className="px-6 py-3 rounded-[8px] bg-[#222222] dark:bg-zinc-100 dark:text-zinc-900 text-white font-medium text-[14px] disabled:opacity-50 whitespace-nowrap"
                          >
                            {isConnectingLinearKey ? "Verifying..." : "Verify & Connect"}
                          </button>
                        </div>
                        {linearKeyError && <p className="text-[#c13515] text-[13px] mt-2">{linearKeyError}</p>}
                      </div>
                    )}
                  </div>
                </div>

                {/* GitHub & Webhooks Card */}
                <div className="bg-card rounded-[20px] border border-border shadow-[0_2px_6px_rgba(0,0,0,0.04),_0_4px_8px_rgba(0,0,0,0.02)] overflow-hidden">
                  <div className="p-6 md:p-8 space-y-6">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="w-14 h-14 rounded-[14px] bg-white border border-[#dddddd] shadow-sm flex items-center justify-center shrink-0">
                        <img src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" alt="GitHub" className="w-9 h-9 object-contain" />
                      </div>
                      <div>
                        <h4 className="text-[20px] font-semibold text-[#222222] dark:text-zinc-100 tracking-[-0.18px]">GitHub & Webhooks</h4>
                        <p className="text-[14px] font-medium text-[#6a6a6a] dark:text-zinc-400 mt-1 max-w-sm leading-[1.43]">
                          Connect GitHub repositories to track PRs and commits, or create generic webhooks for other services.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t border-[#dddddd] dark:border-zinc-800">
                      <label className="block text-[14px] font-bold text-[#222222] dark:text-zinc-200">Connected Repositories</label>
                      {serverGitHubRepos.length === 0 ? (
                        <div className="p-4 rounded-[14px] border border-dashed border-[#dddddd] dark:border-zinc-700 bg-[#f7f7f7] dark:bg-zinc-900 text-center text-[14px] text-[#6a6a6a] dark:text-zinc-400 font-medium">
                          No repositories attached. Type <code className="font-mono font-semibold text-[#222222] dark:text-zinc-200">*gRepo/Branch</code> in chat to connect!
                        </div>
                      ) : (
                        <div className="grid gap-3">
                          {serverGitHubRepos.map(repo => (
                            <div key={repo.id} className="p-4 rounded-[14px] border border-[#dddddd] dark:border-zinc-800 bg-[#f7f7f7] dark:bg-zinc-900 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <GitBranch className="w-5 h-5 text-[#222222] dark:text-zinc-300" />
                                <div>
                                  <div className="text-[14px] font-semibold text-[#222222] dark:text-zinc-100">{repo.repoName}</div>
                                  <div className="text-[13px] text-[#6a6a6a] dark:text-zinc-500 font-medium">Branch: {repo.branch || "main"}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-4 pt-6 border-t border-[#dddddd] dark:border-zinc-800">
                      <label className="block text-[14px] font-bold text-[#222222] dark:text-zinc-200">Create Channel Webhook</label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input 
                          type="text" 
                          placeholder="Webhook name (e.g. CI/CD)" 
                          value={webhookName}
                          onChange={(e) => setWebhookName(e.target.value)}
                          className="flex-1 bg-[#f7f7f7] dark:bg-zinc-900 border border-[#dddddd] dark:border-zinc-800 px-4 py-3 rounded-[8px] text-[14px] font-medium text-[#222222] dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#222222]"
                        />
                        <select 
                          value={webhookChannel} 
                          onChange={(e) => setWebhookChannel(e.target.value)}
                          className="flex-1 bg-[#f7f7f7] dark:bg-zinc-900 border border-[#dddddd] dark:border-zinc-800 px-4 py-3 rounded-[8px] text-[14px] font-medium text-[#222222] dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#222222]"
                        >
                          {activeServer.channels?.map(ch => (
                            <option key={ch.id} value={ch.id}>#{ch.name}</option>
                          ))}
                        </select>
                        <button 
                          onClick={() => {
                            if (!webhookName.trim()) return;
                            const url = `${API_URL}/api/webhooks/${activeServerId}/${webhookChannel}?token=flub_${Math.random().toString(36).slice(2, 10)}`;
                            setCreatedWebhookUrl(url);
                          }}
                          className="px-6 py-3 rounded-[8px] bg-[#222222] dark:bg-zinc-100 dark:text-zinc-900 text-white font-medium text-[14px] hover:bg-[#222222]/90 whitespace-nowrap"
                        >
                          Generate
                        </button>
                      </div>
                      
                      {createdWebhookUrl && (
                        <div className="mt-4 p-4 rounded-[14px] border border-[#dddddd] dark:border-zinc-800 bg-[#f7f7f7] dark:bg-zinc-900 flex items-center justify-between gap-3">
                          <code className="text-[13px] font-mono text-[#6a6a6a] dark:text-zinc-400 truncate flex-1">{createdWebhookUrl}</code>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(createdWebhookUrl);
                              setCopiedWebhook(true);
                              setTimeout(() => setCopiedWebhook(false), 2000);
                            }}
                            className="p-2 text-[#222222] dark:text-zinc-200 hover:bg-[#dddddd] dark:hover:bg-zinc-800 rounded-[8px] transition-colors shrink-0"
                          >
                            {copiedWebhook ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}{activeTab === "audit" && (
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
