"use client";

import { useAppStore } from "@/store/app-store";
import { X, Trash2, Shield, Settings, Users as UsersIcon, Plus, UserPlus, Image as ImageIcon } from "lucide-react";
import { useState, useEffect, useRef } from "react";
const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function ServerSettingsModal() {
  const { isServerSettingsOpen, setServerSettingsOpen, servers, activeServerId, updateServer, deleteServer, createRole, updateRole, deleteRole, assignRole } = useAppStore();
  const activeServer = servers.find((s) => s.id === activeServerId);
  const [activeTab, setActiveTab] = useState<"overview" | "roles" | "members" | "integrations">("overview");
  
  // Overview state
  const [name, setName] = useState(activeServer?.name || "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const iconInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  
  // Roles state
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [newRoleName, setNewRoleName] = useState("");

  useEffect(() => {
    if (activeServer) {
      setName(activeServer.name);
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
    
    await updateServer(activeServerId, { name: name.trim(), banner: bannerUrl, icon: iconUrl });
    setSaving(false);
    setBannerFile(null);
    setIconFile(null);
  };

  const handleDelete = () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    if (activeServerId) deleteServer(activeServerId);
    setServerSettingsOpen(false);
    setConfirmDelete(false);
  };
  
  const handleCreateRole = () => {
    if (newRoleName.trim() && activeServerId) {
      createRole(activeServerId, newRoleName.trim(), "#99aab5", { MANAGE_SERVER: false, SEND_MESSAGES: true });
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

  const PERMISSIONS_LIST = [
    { key: "MANAGE_SERVER", label: "Manage Server" },
    { key: "MANAGE_ROLES", label: "Manage Roles" },
    { key: "MANAGE_CHANNELS", label: "Manage Channels" },
    { key: "KICK_MEMBERS", label: "Kick Members" },
    { key: "BAN_MEMBERS", label: "Ban Members" },
    { key: "SEND_MESSAGES", label: "Send Messages" },
    { key: "MANAGE_MESSAGES", label: "Manage Messages" }
  ];

  const currentRole = activeServer.roles?.find(r => r.id === selectedRole);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => { setServerSettingsOpen(false); setConfirmDelete(false); }}>
      <div className="w-full max-w-4xl h-[80vh] bg-background border border-border rounded-xl shadow-2xl flex overflow-hidden" onClick={(e) => e.stopPropagation()}>
        
        {/* Sidebar */}
        <div className="w-64 bg-muted/30 border-r border-border flex flex-col p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4 px-2">{activeServer.name}</h2>
          
          <div className="space-y-1 flex-1">
            <button onClick={() => setActiveTab("overview")} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "overview" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`}>
              <Settings className="w-4 h-4" /> Overview
            </button>
            <button onClick={() => setActiveTab("roles")} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "roles" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`}>
              <Shield className="w-4 h-4" /> Roles
            </button>
            <button onClick={() => setActiveTab("members")} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "members" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`}>
              <UsersIcon className="w-4 h-4" /> Members
            </button>
            <button onClick={() => setActiveTab("integrations")} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "integrations" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`}>
              <Settings className="w-4 h-4" /> Integrations
            </button>
          </div>
          
          <div className="mt-auto pt-4 border-t border-border space-y-1">
            <button onClick={handleDelete} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${confirmDelete ? "bg-destructive text-destructive-foreground" : "text-destructive hover:bg-destructive/10"}`}>
              <Trash2 className="w-4 h-4" />
              {confirmDelete ? "Confirm Delete" : "Delete Server"}
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col bg-background relative overflow-y-auto">
          {/* Close button */}
          <div className="absolute top-4 right-4">
            <button onClick={() => setServerSettingsOpen(false)} className="p-2 flex flex-col items-center justify-center text-muted-foreground hover:text-foreground group">
              <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center group-hover:bg-muted transition-colors">
                <X className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-semibold uppercase mt-1">ESC</span>
            </button>
          </div>

          <div className="p-10 max-w-2xl">
            {activeTab === "overview" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                <h3 className="text-2xl font-bold text-foreground">Server Overview</h3>
                <div className="space-y-4">
                  <div className="flex gap-6 mb-6">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2">Server Logo</label>
                      <div 
                        className="w-20 h-20 rounded-xl bg-muted border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden hover:border-foreground/50 transition-colors"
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
                      <input type="file" ref={iconInputRef} className="hidden" accept="image/*" onChange={(e) => e.target.files && setIconFile(e.target.files[0])} />
                    </div>
                    
                    <div className="flex-1">
                      <label className="block text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2">Server Banner</label>
                      <div 
                        className="w-full max-w-sm h-20 rounded-xl bg-muted border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden hover:border-foreground/50 transition-colors"
                        onClick={() => bannerInputRef.current?.click()}
                      >
                        {bannerFile ? (
                          <img src={URL.createObjectURL(bannerFile)} alt="Preview" className="w-full h-full object-cover" />
                        ) : activeServer.banner ? (
                          <img src={activeServer.banner} alt="Banner" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                      <input type="file" ref={bannerInputRef} className="hidden" accept="image/*" onChange={(e) => e.target.files && setBannerFile(e.target.files[0])} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2">Server Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full max-w-md bg-muted/50 border border-border px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-foreground/30 focus:ring-2 focus:ring-ring/20 transition-all" />
                  </div>
                  <button onClick={handleSaveOverview} disabled={saving} className="px-5 py-2 rounded-lg text-sm font-medium bg-foreground text-background hover:opacity-90 transition-opacity shadow-md disabled:opacity-50">
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            )}

            {activeTab === "roles" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 flex h-full">
                <div className="flex-1 space-y-6">
                  <h3 className="text-2xl font-bold text-foreground">Roles</h3>
                  <div className="flex gap-2 mb-4">
                    <input type="text" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} placeholder="New role name" className="flex-1 bg-muted/50 border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 transition-all" />
                    <button onClick={handleCreateRole} disabled={!newRoleName.trim()} className="px-3 py-2 rounded-md bg-foreground text-background text-sm font-medium disabled:opacity-50 flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Create
                    </button>
                  </div>
                  <div className="space-y-1">
                    {activeServer.roles?.map(role => (
                      <button key={role.id} onClick={() => setSelectedRole(role.id)} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm transition-colors ${selectedRole === role.id ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`}>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }}></div>
                          {role.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedRole && currentRole && (
                  <div className="w-72 ml-8 pl-8 border-l border-border space-y-6">
                    <div>
                      <h4 className="text-sm font-bold text-foreground mb-4">Permissions for <span style={{ color: currentRole.color }}>{currentRole.name}</span></h4>
                      <div className="space-y-4">
                        {PERMISSIONS_LIST.map(perm => (
                          <div key={perm.key} className="flex items-center justify-between">
                            <span className="text-sm text-foreground/80">{perm.label}</span>
                            <button 
                              onClick={() => handleTogglePermission(currentRole.id, perm.key, currentRole.permissions[perm.key] || false)}
                              className={`w-10 h-5 rounded-full relative transition-colors ${currentRole.permissions[perm.key] ? "bg-emerald-500" : "bg-muted"}`}
                            >
                              <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${currentRole.permissions[perm.key] ? "translate-x-5" : ""}`}></div>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-border">
                       <button onClick={() => deleteRole(activeServerId!, currentRole.id)} className="text-sm text-destructive hover:underline">Delete Role</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "integrations" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <h3 className="text-2xl font-bold text-foreground">Integrations (Coming Soon)</h3>
                <p className="text-sm text-muted-foreground mb-4 max-w-2xl">Connect your favorite tools to this server. Integrations can automatically post updates, sync issues, and let you take actions directly from your channels.</p>

                <div className="space-y-4 max-w-2xl">
                  {[
                    { name: "Slack", desc: "Two-way message sync for specific channels", icon: "💬", status: "Available", color: "text-zinc-400" },
                    { name: "GitHub", desc: "Receive PR & Issue notifications directly in a channel", icon: "🐙", status: "Available", color: "text-foreground" },
                    { name: "Jira", desc: "Track agile board updates and create tickets from messages", icon: "📊", status: "In Progress", color: "text-zinc-400" },
                    { name: "Google Drive", desc: "Rich previews for docs and sheets, plus file search", icon: "📁", status: "Planned", color: "text-green-500" },
                    { name: "Notion", desc: "Unfurl Notion pages and sync tasks", icon: "📝", status: "Planned", color: "text-foreground" },
                  ].map(integration => (
                    <div key={integration.name} className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                      <div className="flex items-center gap-4">
                        <div className={`text-3xl ${integration.color}`}>{integration.icon}</div>
                        <div>
                          <h4 className="font-semibold text-foreground flex items-center gap-2">
                            {integration.name}
                            {integration.status === "Available" ? 
                              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">New</span> : 
                              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">{integration.status}</span>
                            }
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5">{integration.desc}</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 rounded-md bg-foreground hover:bg-foreground/90 text-background text-sm font-medium transition-colors">
                        Connect
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "members" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <h3 className="text-2xl font-bold text-foreground">Members</h3>
                <div className="border border-border rounded-xl overflow-hidden bg-card shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-muted/50 border-b border-border">
                      <tr>
                        <th className="px-4 py-3 text-xs font-semibold uppercase text-muted-foreground">User</th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase text-muted-foreground">Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeServer.members.map(member => (
                        <tr key={member.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-xs overflow-hidden">{member.avatar ? <img src={member.avatar} alt="Avatar" className="w-full h-full object-cover" /> : member.name.charAt(0)}</div>
                              <span className="text-sm font-medium text-foreground">{member.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <select 
                              className="bg-muted border border-border rounded-md text-sm px-2 py-1 focus:outline-none"
                              value={member.roleId || ""}
                              onChange={(e) => assignRole(activeServerId!, member.id, e.target.value)}
                            >
                              <option value="">No Role</option>
                              {activeServer.roles?.map(r => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
