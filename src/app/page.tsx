"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { ChannelSidebar } from "@/components/channel-sidebar";
import { ServersSidebar } from "@/components/servers-sidebar";
import { ChatArea } from "@/components/chat-area";
import { MembersSidebar } from "@/components/members-sidebar";
import { FriendsView } from "@/components/friends-view";
import { CoursesTab } from "@/components/courses/courses-tab";
import { RoomsList } from "@/components/discussion-rooms/rooms-list";
import { VoiceRoomsList } from "@/components/voice/voice-rooms-list";
import { CreateServerModal } from "@/components/modals/create-server-modal";
import { CreateChannelModal } from "@/components/modals/create-channel-modal";
import { UserSettingsModal } from "@/components/modals/user-settings-modal";
import { ServerSettingsModal } from "@/components/modals/server-settings-modal";
import { useAppStore } from "@/store/app-store";

export default function Home() {
  const { activeServerId, servers, setActiveServer, activeView } = useAppStore();
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    useAppStore.getState().fetchServers().then(() => {
      const state = useAppStore.getState();
      if (!state.activeServerId && state.servers.length > 0) {
        state.setActiveServer(state.servers[0].id);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login");
      } else {
        useAppStore.getState().setCurrentUser({
          id: session.user.id,
          name: session.user.email?.split("@")[0] || "User",
        });
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push("/login");
      } else {
        useAppStore.getState().setCurrentUser({
          id: session.user.id,
          name: session.user.email?.split("@")[0] || "User",
        });
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-foreground text-background flex items-center justify-center font-bold text-lg animate-pulse">
            F
          </div>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Loading Flub...</div>
        </div>
      </div>
    );
  }

  const renderActiveView = () => {
    switch (activeView) {
      case "chat":
        return <ChatArea />;
      case "courses":
        return <CoursesTab />;
      case "rooms":
        return <RoomsList />;
      case "voice":
        return <VoiceRoomsList />;
      default:
        return <ChatArea />;
    }
  };

  return (
    <>
      <div className="flex h-screen overflow-hidden bg-background">
        <ServersSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <TopNav />
          <div className="flex flex-1 overflow-hidden">
          {!activeServerId ? (
            <FriendsView />
          ) : (
            <>
              <ChannelSidebar />
              <main className="flex-1 flex min-w-0 bg-background relative">
                {renderActiveView()}
                {activeView === "chat" && <MembersSidebar />}
              </main>
            </>
          )}
        </div>
        </div>
      </div>

      {/* Modals */}
      <CreateServerModal />
      <CreateChannelModal />
      <UserSettingsModal />
      <ServerSettingsModal />
    </>
  );
}
