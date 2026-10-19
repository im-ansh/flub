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

  // Group members by role
  const membersByRole: Record<string, any[]> = {};
  
  if (activeServer.members && activeServer.members.length > 0) {
    activeServer.members.forEach(member => {
      const roleName = member.role || "Member";
      if (!membersByRole[roleName]) membersByRole[roleName] = [];
      membersByRole[roleName].push(member);
    });
  }

  return (
    <div className="w-60 bg-card flex flex-col shrink-0 hidden xl:flex border-l border-border select-none">
      <div className="h-14 border-b border-border px-4 flex items-center justify-between shrink-0">
        <span className="font-semibold text-xs text-foreground uppercase tracking-wider">Members</span>
        <span className="text-[11px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          {activeServer.members?.length || activeServer.memberCount || 0}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 scrollbar-thin">
        {Object.entries(membersByRole).map(([role, members]) => (
          <div key={role}>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 mb-2 flex items-center justify-between">
              {role} — {members.length}
            </h3>
            <div className="space-y-px">
              {members.map((member) => {
                const color = member.roleColor || "var(--foreground)";
                return (
                <div
                  key={member.id}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-accent cursor-pointer transition-colors group"
                >
                  <div className="relative shrink-0">
                    <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-xs shadow-sm overflow-hidden">
                      {member.avatar ? <img src={member.avatar} alt="Avatar" loading="lazy" decoding="async" className="w-full h-full object-cover" /> : member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-card rounded-full ${
                      statusColors[member.status] || statusColors.offline
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate transition-colors" style={{ color: color }}>
                      {member.name}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate group-hover:text-foreground/70 transition-colors flex items-center gap-1">
                      {member.custom_status_emoji && <span>{member.custom_status_emoji}</span>}
                      {member.custom_status_text ? (
                        <span>{member.custom_status_text}</span>
                      ) : (
                        member.status === "offline" ? "Offline" : ""
                      )}
                    </div>
                  </div>
                </div>
              )})}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
