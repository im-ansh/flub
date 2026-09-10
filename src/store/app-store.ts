import { create } from "zustand";

export interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: Date;
  channelId: string;
  edited?: boolean;
}

export interface Channel {
  id: string;
  name: string;
  type: "text" | "voice";
  description?: string;
  unread?: boolean;
  categoryId: string;
}

export interface Category {
  id: string;
  name: string;
  collapsed: boolean;
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "idle" | "dnd" | "offline";
  role?: string;
}

export interface Server {
  id: string;
  name: string;
  icon: string;
  categories: Category[];
  channels: Channel[];
  members: Member[];
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "idle" | "dnd" | "offline";
  mutualServers: number;
}

interface AppState {
  servers: Server[];
  activeServerId: string | null;
  activeChannelId: string | null;
  messages: Record<string, Message[]>;
  isMembersSidebarOpen: boolean;
  isCreateServerModalOpen: boolean;
  isCreateChannelModalOpen: boolean;
  isUserSettingsOpen: boolean;
  isServerSettingsOpen: boolean;
  createChannelCategoryId: string | null;
  typingUsers: string[];
  currentUser: Member;
  friends: Friend[];

  setActiveServer: (id: string | null) => void;
  setActiveChannel: (id: string) => void;
  addMessage: (channelId: string, content: string) => void;
  editMessage: (channelId: string, messageId: string, content: string) => void;
  deleteMessage: (channelId: string, messageId: string) => void;
  createServer: (name: string, icon?: string) => void;
  createChannel: (serverId: string, name: string, type: "text" | "voice", categoryId: string) => void;
  toggleMembersSidebar: () => void;
  toggleCategory: (categoryId: string) => void;
  setCreateServerModalOpen: (open: boolean) => void;
  setCreateChannelModalOpen: (open: boolean, categoryId?: string) => void;
  setUserSettingsOpen: (open: boolean) => void;
  setServerSettingsOpen: (open: boolean) => void;
  updateServerName: (serverId: string, name: string) => void;
  deleteServer: (serverId: string) => void;
}

const sampleMembers: Member[] = [
  { id: "u1", name: "Sarah Chen", avatar: "https://i.pravatar.cc/150?img=1", status: "online", role: "Admin" },
  { id: "u2", name: "Alex Rivera", avatar: "https://i.pravatar.cc/150?img=2", status: "online", role: "Mod" },
  { id: "u3", name: "Jordan Lee", avatar: "https://i.pravatar.cc/150?img=3", status: "online" },
  { id: "u4", name: "Morgan Blake", avatar: "https://i.pravatar.cc/150?img=4", status: "idle" },
  { id: "u5", name: "Casey Kim", avatar: "https://i.pravatar.cc/150?img=5", status: "dnd" },
  { id: "u6", name: "Riley Torres", avatar: "https://i.pravatar.cc/150?img=6", status: "offline" },
  { id: "u7", name: "Dakota Patel", avatar: "https://i.pravatar.cc/150?img=7", status: "offline" },
  { id: "u8", name: "Avery Quinn", avatar: "https://i.pravatar.cc/150?img=8", status: "offline" },
];

const defaultServers: Server[] = [
  {
    id: "s1",
    name: "Next.js Community",
    icon: "https://i.pravatar.cc/150?img=10",
    categories: [
      { id: "c1-info", name: "Information", collapsed: false },
      { id: "c1-text", name: "Text Channels", collapsed: false },
      { id: "c1-voice", name: "Voice Channels", collapsed: false },
    ],
    channels: [
      { id: "ch-welcome", name: "welcome", type: "text", description: "Welcome to the community!", categoryId: "c1-info" },
      { id: "ch-rules", name: "rules", type: "text", description: "Community rules and guidelines", categoryId: "c1-info" },
      { id: "ch-general", name: "general", type: "text", description: "General discussion about anything", categoryId: "c1-text", unread: true },
      { id: "ch-help", name: "help", type: "text", description: "Get help with your Next.js projects", categoryId: "c1-text" },
      { id: "ch-showcase", name: "showcase", type: "text", description: "Show off your projects", categoryId: "c1-text" },
      { id: "ch-lounge", name: "Lounge", type: "voice", categoryId: "c1-voice" },
      { id: "ch-gaming", name: "Gaming", type: "voice", categoryId: "c1-voice" },
    ],
    members: sampleMembers,
  },
  {
    id: "s2",
    name: "Design Hub",
    icon: "https://i.pravatar.cc/150?img=11",
    categories: [
      { id: "c2-text", name: "Text Channels", collapsed: false },
      { id: "c2-voice", name: "Voice Channels", collapsed: false },
    ],
    channels: [
      { id: "ch-design-general", name: "general", type: "text", description: "Design discussions", categoryId: "c2-text" },
      { id: "ch-feedback", name: "feedback", type: "text", description: "Share your work for feedback", categoryId: "c2-text" },
      { id: "ch-resources", name: "resources", type: "text", description: "Design resources & tools", categoryId: "c2-text" },
      { id: "ch-design-vc", name: "Design Talk", type: "voice", categoryId: "c2-voice" },
    ],
    members: sampleMembers.slice(0, 5),
  },
  {
    id: "s3",
    name: "Gaming Zone",
    icon: "https://i.pravatar.cc/150?img=12",
    categories: [
      { id: "c3-text", name: "Chat", collapsed: false },
      { id: "c3-voice", name: "Voice Rooms", collapsed: false },
    ],
    channels: [
      { id: "ch-gaming-general", name: "general", type: "text", description: "General gaming chat", categoryId: "c3-text" },
      { id: "ch-lfg", name: "looking-for-group", type: "text", description: "Find teammates", categoryId: "c3-text" },
      { id: "ch-clips", name: "clips", type: "text", description: "Share your best clips", categoryId: "c3-text" },
      { id: "ch-gaming-vc1", name: "Game Room 1", type: "voice", categoryId: "c3-voice" },
      { id: "ch-gaming-vc2", name: "Game Room 2", type: "voice", categoryId: "c3-voice" },
    ],
    members: sampleMembers.slice(2, 8),
  },
  {
    id: "s4",
    name: "Study Group",
    icon: "https://i.pravatar.cc/150?img=13",
    categories: [
      { id: "c4-text", name: "Academics", collapsed: false },
      { id: "c4-voice", name: "Study Rooms", collapsed: false },
    ],
    channels: [
      { id: "ch-study-general", name: "general", type: "text", description: "General study discussion", categoryId: "c4-text" },
      { id: "ch-math", name: "math", type: "text", description: "Math help and resources", categoryId: "c4-text" },
      { id: "ch-cs", name: "computer-science", type: "text", description: "CS topics and projects", categoryId: "c4-text" },
      { id: "ch-quiet-room", name: "Quiet Room", type: "voice", categoryId: "c4-voice" },
    ],
    members: sampleMembers.slice(0, 6),
  },
];

const sampleMessages: Record<string, Message[]> = {
  "ch-general": [
    { id: "m1", userId: "u1", userName: "Sarah Chen", userAvatar: "https://i.pravatar.cc/150?img=1", content: "Hey everyone! 👋 Welcome to the Next.js community server!", timestamp: new Date(Date.now() - 3600000 * 5), channelId: "ch-general" },
    { id: "m2", userId: "u2", userName: "Alex Rivera", userAvatar: "https://i.pravatar.cc/150?img=2", content: "Thanks for setting this up! Really excited to collaborate with everyone here.", timestamp: new Date(Date.now() - 3600000 * 4.5), channelId: "ch-general" },
    { id: "m3", userId: "u3", userName: "Jordan Lee", userAvatar: "https://i.pravatar.cc/150?img=3", content: "Just shipped my first Next.js app with App Router. The server components are incredible for performance!", timestamp: new Date(Date.now() - 3600000 * 3), channelId: "ch-general" },
    { id: "m4", userId: "u1", userName: "Sarah Chen", userAvatar: "https://i.pravatar.cc/150?img=1", content: "That's awesome Jordan! Would love to see a demo. Drop it in #showcase when you're ready!", timestamp: new Date(Date.now() - 3600000 * 2.5), channelId: "ch-general" },
    { id: "m5", userId: "u4", userName: "Morgan Blake", userAvatar: "https://i.pravatar.cc/150?img=4", content: "Has anyone tried the new streaming SSR features? Getting some wild improvements in TTFB.", timestamp: new Date(Date.now() - 3600000 * 2), channelId: "ch-general" },
    { id: "m6", userId: "u2", userName: "Alex Rivera", userAvatar: "https://i.pravatar.cc/150?img=2", content: "Yeah! Combined with Suspense boundaries it's a game changer. Our LCP went from 2.4s to 0.8s 🚀", timestamp: new Date(Date.now() - 3600000 * 1.5), channelId: "ch-general" },
    { id: "m7", userId: "u5", userName: "Casey Kim", userAvatar: "https://i.pravatar.cc/150?img=5", content: "Quick question — what's everyone using for state management these days? Zustand? Jotai?", timestamp: new Date(Date.now() - 3600000), channelId: "ch-general" },
    { id: "m8", userId: "u3", userName: "Jordan Lee", userAvatar: "https://i.pravatar.cc/150?img=3", content: "Zustand all the way. Minimal boilerplate, works great with server components. Highly recommend it.", timestamp: new Date(Date.now() - 1800000), channelId: "ch-general" },
  ],
  "ch-welcome": [
    { id: "mw1", userId: "u1", userName: "Sarah Chen", userAvatar: "https://i.pravatar.cc/150?img=1", content: "Welcome to the Next.js Community! 🎉\n\nPlease read the #rules channel and introduce yourself here!", timestamp: new Date(Date.now() - 86400000), channelId: "ch-welcome" },
  ],
};

const sampleFriends: Friend[] = [
  { id: "u1", name: "Sarah Chen", avatar: "https://i.pravatar.cc/150?img=1", status: "online", mutualServers: 3 },
  { id: "u2", name: "Alex Rivera", avatar: "https://i.pravatar.cc/150?img=2", status: "online", mutualServers: 2 },
  { id: "u3", name: "Jordan Lee", avatar: "https://i.pravatar.cc/150?img=3", status: "idle", mutualServers: 1 },
  { id: "u4", name: "Morgan Blake", avatar: "https://i.pravatar.cc/150?img=4", status: "dnd", mutualServers: 2 },
  { id: "u5", name: "Casey Kim", avatar: "https://i.pravatar.cc/150?img=5", status: "offline", mutualServers: 1 },
  { id: "u6", name: "Riley Torres", avatar: "https://i.pravatar.cc/150?img=6", status: "offline", mutualServers: 1 },
];

export const useAppStore = create<AppState>((set, get) => ({
  servers: defaultServers,
  activeServerId: "s1",
  activeChannelId: "ch-general",
  messages: sampleMessages,
  isMembersSidebarOpen: true,
  isCreateServerModalOpen: false,
  isCreateChannelModalOpen: false,
  isUserSettingsOpen: false,
  isServerSettingsOpen: false,
  createChannelCategoryId: null,
  typingUsers: [],
  currentUser: {
    id: "current",
    name: "You",
    avatar: "https://i.pravatar.cc/150?img=68",
    status: "online",
    role: "Member",
  },
  friends: sampleFriends,

  setActiveServer: (id) => {
    if (id === null) {
      set({ activeServerId: null, activeChannelId: null });
      return;
    }
    const server = get().servers.find((s) => s.id === id);
    if (server) {
      const firstTextChannel = server.channels.find((ch) => ch.type === "text");
      set({
        activeServerId: id,
        activeChannelId: firstTextChannel?.id || null,
      });
    }
  },

  setActiveChannel: (id) => {
    const state = get();
    const server = state.servers.find((s) => s.id === state.activeServerId);
    if (server) {
      set({
        activeChannelId: id,
        servers: state.servers.map((s) =>
          s.id === state.activeServerId
            ? { ...s, channels: s.channels.map((ch) => (ch.id === id ? { ...ch, unread: false } : ch)) }
            : s
        ),
      });
    }
  },

  addMessage: (channelId, content) => {
    const user = get().currentUser;
    const newMsg: Message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      content,
      timestamp: new Date(),
      channelId,
    };
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: [...(state.messages[channelId] || []), newMsg],
      },
    }));
  },

  editMessage: (channelId, messageId, content) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).map((m) =>
          m.id === messageId ? { ...m, content, edited: true } : m
        ),
      },
    }));
  },

  deleteMessage: (channelId, messageId) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).filter((m) => m.id !== messageId),
      },
    }));
  },

  createServer: (name, icon) => {
    const id = `s-${Date.now()}`;
    const newServer: Server = {
      id,
      name,
      icon: icon || `https://i.pravatar.cc/150?u=${id}`,
      categories: [
        { id: `${id}-text`, name: "Text Channels", collapsed: false },
        { id: `${id}-voice`, name: "Voice Channels", collapsed: false },
      ],
      channels: [
        { id: `${id}-general`, name: "general", type: "text", description: "General discussion", categoryId: `${id}-text` },
        { id: `${id}-welcome`, name: "welcome", type: "text", description: "Say hello!", categoryId: `${id}-text` },
        { id: `${id}-vc`, name: "General", type: "voice", categoryId: `${id}-voice` },
      ],
      members: [get().currentUser],
    };
    set((state) => ({
      servers: [...state.servers, newServer],
      activeServerId: id,
      activeChannelId: `${id}-general`,
      isCreateServerModalOpen: false,
    }));
  },

  createChannel: (serverId, name, type, categoryId) => {
    const channelId = `ch-${Date.now()}`;
    set((state) => ({
      servers: state.servers.map((s) =>
        s.id === serverId
          ? { ...s, channels: [...s.channels, { id: channelId, name, type, categoryId, description: "" }] }
          : s
      ),
      isCreateChannelModalOpen: false,
      createChannelCategoryId: null,
    }));
  },

  toggleMembersSidebar: () => set((state) => ({ isMembersSidebarOpen: !state.isMembersSidebarOpen })),

  toggleCategory: (categoryId) => {
    set((state) => ({
      servers: state.servers.map((s) =>
        s.id === state.activeServerId
          ? { ...s, categories: s.categories.map((c) => (c.id === categoryId ? { ...c, collapsed: !c.collapsed } : c)) }
          : s
      ),
    }));
  },

  setCreateServerModalOpen: (open) => set({ isCreateServerModalOpen: open }),
  setCreateChannelModalOpen: (open, categoryId) => set({ isCreateChannelModalOpen: open, createChannelCategoryId: categoryId || null }),
  setUserSettingsOpen: (open) => set({ isUserSettingsOpen: open }),
  setServerSettingsOpen: (open) => set({ isServerSettingsOpen: open }),

  updateServerName: (serverId, name) => {
    set((state) => ({
      servers: state.servers.map((s) => (s.id === serverId ? { ...s, name } : s)),
    }));
  },

  deleteServer: (serverId) => {
    set((state) => {
      const remaining = state.servers.filter((s) => s.id !== serverId);
      return {
        servers: remaining,
        activeServerId: remaining.length > 0 ? remaining[0].id : null,
        activeChannelId: remaining.length > 0 ? remaining[0].channels.find((c) => c.type === "text")?.id || null : null,
        isServerSettingsOpen: false,
      };
    });
  },
}));
