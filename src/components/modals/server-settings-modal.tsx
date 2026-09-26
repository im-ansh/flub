"use client";

import { useAppStore } from "@/store/app-store";
import { 
  X, Trash2, Shield, Settings, Users as UsersIcon, Plus, UserPlus, Image as ImageIcon,
  GitBranch, Link2, Bell, AlertTriangle, Check, Search, Radio, Sliders, Eye, Lock,
  History, Copy, RefreshCw, ChevronRight, Hash, Sparkles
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
    githubRepos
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
    }
  }, [activeServer]);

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
      category: "General Permissions",
      items: [
        { key: "MANAGE_SERVER", label: "Manage Flub Overview & Settings" },
        { key: "MANAGE_ROLES", label: "Create & Edit Member Roles" },
        { key: "MANAGE_CHANNELS", label: "Create, Edit & Delete Channels" },
        { key: "VIEW_AUDIT_LOG", label: "View Administrative Audit Logs" },
      ]
    },
    {
      category: "Membership & Moderation",
      items: [
        { key: "KICK_MEMBERS", label: "Kick Members from Flub" },
        { key: "BAN_MEMBERS", label: "Ban Members from Flub" },
        { key: "CREATE_INVITE", label: "Create & Share Server Invites" },
      ]
    },
    {
      category: "Text, Media & GitHub Permissions",
      items: [
        { key: "SEND_MESSAGES", label: "Send Messages in Channels" },
        { key: "MANAGE_MESSAGES", label: "Delete & Pin Member Messages" },
        { key: "ATTACH_FILES", label: "Upload Images, Videos & Docs" },
        { key: "ACCESS_GITHUB", label: "Access GitHub Shortcuts (*g commands)" },
      ]
    },
    {
      category: "Voice Stage Permissions",
      items: [
        { key: "CONNECT_VOICE", label: "Connect to Voice & Spatial Rooms" },
        { key: "SPEAK_VOICE", label: "Speak & Broadcast on Stages" },
        { key: "MUTE_MEMBERS", label: "Mute Other Participants" },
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
                  <div className="flex-1 pl-4 border-l border-border space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: currentRole.color }} />
                          {currentRole.name}
                        </h4>
                        <p className="text-[11px] text-muted-foreground">Adjust permissions assigned to this role.</p>
                      </div>
                      <button 
                        onClick={() => deleteRole(activeServerId!, currentRole.id)} 
                        className="text-xs text-destructive hover:underline"
                      >
                        Delete Role
                      </button>
                    </div>

                    <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-2">
                      {PERMISSIONS_CATEGORIES.map(cat => (
                        <div key={cat.category} className="space-y-2">
                          <h5 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{cat.category}</h5>
                          <div className="space-y-2 bg-card p-3 rounded-xl border border-border shadow-xs">
                            {cat.items.map(perm => (
                              <div key={perm.key} className="flex items-center justify-between text-xs py-1">
                                <span className="text-foreground/90 font-medium">{perm.label}</span>
                                <button 
                                  onClick={() => handleTogglePermission(currentRole.id, perm.key, currentRole.permissions[perm.key] || false)}
                                  className={`w-8 h-4 rounded-full relative transition-colors ${currentRole.permissions[perm.key] ? "bg-primary" : "bg-muted"}`}
                                >
                                  <div className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${currentRole.permissions[perm.key] ? "translate-x-4" : ""}`} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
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

            {/* ─────────────────── TAB: GITHUB & WEBHOOKS ─────────────────── */}
            {activeTab === "integrations" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div>
                  <h3 className="text-xl font-bold text-foreground">GitHub & Webhook Integrations</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Manage connected GitHub repositories and outgoing channel webhooks.</p>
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
