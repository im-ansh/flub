"use client";

import { useAppStore, type ViewTab } from "@/store/app-store";
import { canUserAccessServerSettings } from "@/lib/permissions";
import { Hash, Plus, Settings, Volume2, BookOpen, MessageCircle, Mic, ListTodo, PanelLeftClose } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const VIEW_TABS: { id: ViewTab; label: string; icon: React.ElementType }[] = [
  { id: "chat", label: "Chat", icon: Hash },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "rooms", label: "Rooms", icon: MessageCircle },
  { id: "projects", label: "Projects", icon: ListTodo },
];

export function ChannelSidebar() {
  const {
    servers,
    activeServerId,
    activeChannelId,
    activeView,
    currentUser,
    setActiveChannel,
    setActiveView,
    setCreateChannelModalOpen,
    setServerSettingsOpen,
    setChannelSettingsOpen,
    readReceipts,
    setSidebarCollapsed,
  } = useAppStore();

  const activeServer = servers.find((s) => s.id === activeServerId);

  if (!activeServer) {
    return (
      <div className="w-60 bg-sidebar flex-shrink-0 border-r border-border p-4 flex items-center justify-center text-xs text-muted-foreground">
        No flub selected
      </div>
    );
  }

  const categories = activeServer.categories && activeServer.categories.length > 0
    ? activeServer.categories
    : [{ id: "cat-default", name: "Channels", collapsed: false }];

  return (
    <div className="w-60 bg-sidebar flex-shrink-0 border-r border-border flex flex-col select-none">
      {/* Flub Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
            {activeServer.icon ? <img src={activeServer.icon} alt="Icon" className="w-full h-full object-cover" /> : activeServer.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-xs sm:text-sm text-foreground truncate leading-tight">
              {activeServer.name}
            </h2>
            <div className="text-[10px] text-muted-foreground truncate leading-tight flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>{activeServer.members?.length || activeServer.memberCount || 0} {((activeServer.members?.length || activeServer.memberCount || 0) === 1) ? "member" : "members"}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {canUserAccessServerSettings(activeServer, currentUser).allowed && (
            <button
              onClick={() => setServerSettingsOpen(true)}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              title="Flub Settings"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => setSidebarCollapsed(true)}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors hidden md:flex"
            title="Collapse Sidebar"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex items-center gap-0.5 px-2 py-2 border-b border-border">
        {VIEW_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-md text-[10px] font-medium transition-all ${
                isActive
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Channel List (only when chat view is active) */}
      {activeView === "chat" && (
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-4 scrollbar-thin">
          {categories.map((category) => {
            const categoryChannels = activeServer.channels.filter(
              (ch) =>
                ch.categoryId === category.id ||
                (!activeServer.categories.some((c) => c.id === ch.categoryId) &&
                  category.id === categories[0].id)
            );

            return (
              <div key={category.id} className="space-y-0.5">
                <div className="flex items-center justify-between px-2 py-1">
                  <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {category.name}
                  </h3>
                  <Tooltip>
                    <TooltipTrigger
                      onClick={() => setCreateChannelModalOpen(true, category.id)}
                      className="w-4 h-4 rounded flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <Plus className="w-3 h-3" />
                    </TooltipTrigger>
                    <TooltipContent>Create Channel</TooltipContent>
                  </Tooltip>
                </div>

                <div className="space-y-px">
                  {categoryChannels.map((channel) => {
                    const isActive = channel.id === activeChannelId;
                    const isVoice = channel.type === "voice";
                    return (
                      <button
                        key={channel.id}
                        onClick={() => setActiveChannel(channel.id)}
                        className={`group w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left text-xs transition-all ${
                          isActive
                            ? "bg-foreground text-background font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent font-normal"
                        }`}
                      >
                        {isVoice ? (
                          <Volume2 className="w-3.5 h-3.5 shrink-0 opacity-60" />
                        ) : (
                          <Hash className="w-3.5 h-3.5 shrink-0 opacity-60" />
                        )}
                        <span className="truncate flex-1">{channel.name}</span>
                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setChannelSettingsOpen(channel.id); }}
                            className="p-1 text-muted-foreground hover:text-foreground rounded"
                          >
                            <Settings className="w-3 h-3" />
                          </button>
                        </div>
                        {(channel.last_message_id && readReceipts[channel.id] !== channel.last_message_id) && !isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-foreground shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {activeServer.channels.length === 0 && (
            <div className="text-center py-6 px-2">
              <p className="text-xs text-muted-foreground mb-2">No channels yet</p>
              <button
                onClick={() => setCreateChannelModalOpen(true)}
                className="w-full py-1.5 px-3 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3 h-3" />
                Create Channel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Placeholder for other views */}
      {activeView !== "chat" && (
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-xs text-muted-foreground text-center">
            {activeView === "courses" && "Select a course from the main area"}
            {activeView === "rooms" && "Discussion rooms shown in main area"}
          </p>
        </div>
      )}

      {/* Footer (Only visible if user has promotion/access rights) */}
      {canUserAccessServerSettings(activeServer, currentUser).allowed && (
        <div className="p-2 border-t border-border shrink-0">
          <button
            onClick={() => setServerSettingsOpen(true)}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <Settings className="w-3 h-3" />
            Flub Settings
          </button>
        </div>
      )}
    </div>
  );
}
