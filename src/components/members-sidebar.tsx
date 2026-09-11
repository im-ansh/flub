"use client";

import { useAppStore } from "@/store/app-store";

export function MembersSidebar() {
  const { servers, activeServerId } = useAppStore();
  const activeServer = servers.find((s) => s.id === activeServerId);

  if (!activeServer) return null;

  const statusColors: Record<string, string> = {
    online: "bg-emerald-500",
    idle: "bg-amber-400",
    dnd: "bg-red-500",
    offline: "bg-zinc-300",
  };

  return (
    <div className="w-56 bg-card flex flex-col shrink-0 hidden xl:flex border-l border-border select-none">
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-4 scrollbar-thin">
        <div>
          <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-2">
            Members — {activeServer.members.length}
          </h3>
          <div className="space-y-px">
            {activeServer.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-accent cursor-pointer transition-colors"
              >
                <div className="relative shrink-0">
                  <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center font-medium text-[10px]">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-2 border-card rounded-full ${
                    statusColors[member.status] || statusColors.offline
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs text-foreground truncate">{member.name}</div>
                  <div className="text-[10px] text-muted-foreground">{member.role || "Member"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
