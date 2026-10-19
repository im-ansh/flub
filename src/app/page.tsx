"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TopNav } from "@/components/top-nav";
import { ChannelSidebar } from "@/components/channel-sidebar";
import { ServersSidebar } from "@/components/servers-sidebar";
import { ChatArea } from "@/components/chat-area";
import { MembersSidebar } from "@/components/members-sidebar";
import { ThreadSidebar } from "@/components/thread-sidebar";
import { KanbanBoard } from "@/components/projects/kanban-board";
import { DiscoverView } from "@/components/discover-view";
import { DMView } from "@/components/dm-view";
import { CoursesTab } from "@/components/courses/courses-tab";
import { RoomsList } from "@/components/discussion-rooms/rooms-list";
import { CreateServerModal } from "@/components/modals/create-server-modal";
import { CreateChannelModal } from "@/components/modals/create-channel-modal";
import { UserSettingsModal } from "@/components/modals/user-settings-modal";
import { UserProfilePanel } from "@/components/user-profile-panel";
import { FollowedSidebar } from "@/components/followed-sidebar";
import { ServerSettingsModal } from "@/components/modals/server-settings-modal";
import { ChannelSettingsModal } from "@/components/modals/channel-settings-modal";
import { JoinInviteModal } from "@/components/modals/join-invite-modal";
import { ShortcutsModal } from "@/components/modals/shortcuts-modal";
import { KeyboardShortcutsListener } from "@/components/keyboard-shortcuts-listener";
import { BookmarksView } from "@/components/bookmarks-view";
import { useAppStore } from "@/store/app-store";
import { LandingPage } from "@/components/landing/landing-page";
import { MobileDrawer } from "@/components/mobile-drawer";
import { MobileBottomBar } from "@/components/mobile-bottom-bar";

/* ─────────────────────────────── App Shell ─────────────────────────────── */
function AppShell() {
  const { activeServerId, activeView, activeThreadId, isSidebarCollapsed } = useAppStore();

  const renderActiveView = () => {
    switch (activeView) {
      case "chat": return <ChatArea />;
      case "courses": return <CoursesTab />;
      case "rooms": return <RoomsList />;
      case "projects": return <KanbanBoard />;
      case "bookmarks": return <BookmarksView />;
      default: return <ChatArea />;
    }
  };

  return (
    <>
      <MobileDrawer />
      <div className="flex h-screen overflow-hidden bg-background">
        <div className="hidden md:flex shrink-0">
          <ServersSidebar />
        </div>
        <div className="flex flex-col flex-1 overflow-hidden">
          <TopNav />
          <div className="flex flex-1 overflow-hidden pb-14 md:pb-0">
            {activeView === "bookmarks" ? (
              <main className="flex-1 flex min-w-0 bg-background relative overflow-hidden">
                <BookmarksView />
                <UserProfilePanel />
              </main>
            ) : !activeServerId ? (
              <main className="flex-1 flex min-w-0 bg-background relative overflow-hidden">
                {activeView === "dm" ? (
                  <div className="flex-1 flex min-w-0 h-full overflow-hidden">
                    <DMView />
                    {activeThreadId && (
                      <div className="hidden md:flex shrink-0">
                        <ThreadSidebar />
                      </div>
                    )}
                  </div>
                ) : activeView === "projects" ? (
                  <KanbanBoard />
                ) : (
                  <DiscoverView />
                )}
                <div className="hidden md:flex shrink-0">
                  <FollowedSidebar />
                </div>
                <UserProfilePanel />
              </main>
            ) : (
              <>
                {!isSidebarCollapsed && (
                  <div className="hidden md:flex shrink-0">
                    <ChannelSidebar />
                  </div>
                )}
                <main className="flex-1 flex min-w-0 bg-background relative overflow-hidden">
                  {renderActiveView()}
                  {(activeView === "chat" || activeView === "dm") && (
                    <div className="hidden md:flex shrink-0">
                      {activeThreadId ? <ThreadSidebar /> : <MembersSidebar />}
                    </div>
                  )}
                  <UserProfilePanel />
                </main>
              </>
            )}
          </div>
          <MobileBottomBar />
        </div>
      </div>
      <CreateServerModal />
      <CreateChannelModal />
      <UserSettingsModal />
      <ServerSettingsModal />
      <ChannelSettingsModal />
      <JoinInviteModal />
      <ShortcutsModal />
      <KeyboardShortcutsListener />
    </>
  );
}

/* ─────────────────────────────── Home (router) ─────────────────────────────── */
export default function Home() {
  const [authState, setAuthState] = useState<"loading" | "authed" | "guest">("loading");
  const router = useRouter();

  useEffect(() => {
    async function initUser(session: any) {
      if (!session) {
        setAuthState("guest");
        useAppStore.getState().setCurrentUser({ id: "", name: "Guest User" });
        return;
      }
      const meta = session.user.user_metadata;
      if (!meta?.onboardingComplete) {
        router.push("/onboarding");
        return;
      }

      const prevUid = useAppStore.getState().currentUser?.id;
      if (prevUid && prevUid !== session.user.id) {
        useAppStore.setState({
          joinedServerIds: [],
          servers: [],
          activeServerId: null,
          activeChannelId: null,
        });
      }
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://flub-api.anshbhardwaj-student.workers.dev";
      const displayName = meta?.displayName || session.user.email?.split("@")[0] || "User";
      const customAvatar = meta?.custom_avatar || null;
      try {
        await fetch(`${API_URL}/api/users/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: session.user.id,
            name: displayName,
            avatar: customAvatar || meta?.avatar_url || null,
            custom_avatar: customAvatar,
          })
        });

        const res = await fetch(`${API_URL}/api/users/${session.user.id}`);
        if (res.ok) {
          const userData = await res.json();
          let socialLinks = userData.social_links || {};
          if (typeof socialLinks === "string") {
            try { socialLinks = JSON.parse(socialLinks); } catch (e) { socialLinks = {}; }
          }
          const chosenAvatar = userData.avatar || meta?.custom_avatar || meta?.avatar_url || meta?.picture || "";
          useAppStore.getState().setCurrentUser({
            id: session.user.id,
            name: userData.name || meta?.displayName || session.user.email?.split("@")[0] || "User",
            avatar: chosenAvatar,
            bio: userData.bio,
            status: userData.status || "offline",
            institution: userData.institution || "",
            website: userData.website || "",
            public_profile: userData.public_profile === 1 || userData.public_profile === true,
            social_links: socialLinks,
          });

          // Sync back to Supabase metadata if custom_avatar was not set yet
          if (userData.avatar && !meta?.custom_avatar) {
            supabase.auth.updateUser({
              data: {
                custom_avatar: userData.avatar,
              }
            }).catch(() => {});
          }
        } else {
          throw new Error("Failed to fetch user");
        }
      } catch (e) {
        useAppStore.getState().setCurrentUser({
          id: session.user.id,
          name: meta?.displayName || session.user.email?.split("@")[0] || "User",
          avatar: meta?.custom_avatar || meta?.avatar_url || meta?.picture || "",
        });
      } finally {
        useAppStore.getState().fetchBookmarks();
        useAppStore.getState().fetchReadReceipts();
        useAppStore.getState().fetchDiscoverServers();
        useAppStore.getState().fetchDMs(session.user.id);
        useAppStore.getState().fetchServers(session.user.id).then(() => {
          const state = useAppStore.getState();
          const savedView = state.activeView;
          const savedServerId = state.activeServerId;
          const savedChannelId = state.activeChannelId;
          const savedDmId = state.activeDmId;

          // 1. If user was on a standalone view without a server (DM, Discover, Bookmarks, Projects)
          if (!savedServerId && (savedView === "dm" || savedView === "discover" || savedView === "bookmarks" || savedView === "projects")) {
            state.setActiveView(savedView);
            if (savedView === "dm" && savedDmId) {
              state.setActiveDmId(savedDmId);
            }
            return;
          }

          // 2. If user was on a server that exists in their joined servers, restore server, view, and channel
          if (savedServerId && state.servers.some(s => s.id === savedServerId)) {
            state.setActiveServer(savedServerId, {
              preserveView: true,
              preserveChannel: true,
              targetView: savedView,
              targetChannelId: savedChannelId,
            });
            return;
          }

          // 3. If they had a standalone view preserved but savedServerId was dangling:
          if (savedView === "dm" || savedView === "discover" || savedView === "bookmarks" || savedView === "projects") {
            state.setActiveServer(null, { preserveView: true });
            state.setActiveView(savedView);
            return;
          }

          // 4. Default fallback for first-time or clean-slate users:
          if (state.servers.length > 0) {
            state.setActiveServer(state.servers[0].id);
          } else {
            state.setActiveServer(null);
            state.setActiveView("discover");
          }
        });
        setAuthState("authed");
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      initUser(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        setAuthState("guest");
        useAppStore.setState({
          currentUser: { id: "", name: "Guest User", avatar: "", status: "online", role: "Member" },
          servers: [],
          joinedServerIds: [],
          activeServerId: null,
          activeChannelId: null,
          activeView: "discover",
        });
        useAppStore.getState().fetchDiscoverServers();
      } else if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        initUser(session);
      }
    });

    const dmInterval = setInterval(() => {
      const u = useAppStore.getState().currentUser;
      if (u.id && u.id !== "pending") {
        useAppStore.getState().fetchDMs(u.id);
      }
    }, 30000);

    return () => {
      subscription.unsubscribe();
      clearInterval(dmInterval);
    };
  }, [router]);

  if (authState === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img src="/flub-icon.png" alt="Flub" className="w-16 h-16 object-contain animate-pulse" />
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest animate-pulse">Initializing...</div>
        </div>
      </div>
    );
  }

  if (authState === "guest") return <LandingPage />;
  return <AppShell />;
}
