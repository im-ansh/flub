with open('src/store/app-store.ts', 'r') as f:
    content = f.read()

import re

# Insert the API_URL at the top
content = content.replace(
    "export const useAppStore = create<AppState>((set, get) => ({",
    """
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

export const useAppStore = create<AppState>((set, get) => ({"""
)

# Add ws, fetchServers, fetchChannels, fetchMessages, connectWebSocket to AppState interface
content = content.replace(
    "  friends: Friend[];\n",
    """  friends: Friend[];
  ws: WebSocket | null;
  fetchServers: () => Promise<void>;
  fetchChannels: (serverId: string) => Promise<void>;
  fetchMessages: (channelId: string) => Promise<void>;
  connectWebSocket: (channelId: string) => void;
"""
)

# Add them to the store implementation
content = content.replace(
    "  friends: sampleFriends,\n",
    """  friends: sampleFriends,
  ws: null,
  
  fetchServers: async () => {
    try {
      const res = await fetch(`${API_URL}/api/servers`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          const mappedServers = data.map((s: any) => ({
            ...s,
            categories: [{ id: `${s.id}-c1`, name: 'Channels', collapsed: false }],
            channels: [],
            members: sampleMembers,
          }));
          set({ servers: mappedServers });
        }
      }
    } catch (err) {}
  },

  fetchChannels: async (serverId) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/channels`);
      if (res.ok) {
        const channels = await res.json();
        set((state) => ({
          servers: state.servers.map((s) => 
            s.id === serverId 
              ? { ...s, channels: channels.length > 0 ? channels : s.channels } 
              : s
          )
        }));
      }
    } catch (err) {}
  },

  fetchMessages: async (channelId) => {
    try {
      const res = await fetch(`${API_URL}/api/channels/${channelId}/messages`);
      if (res.ok) {
        const msgs = await res.json();
        set((state) => ({
          messages: {
            ...state.messages,
            [channelId]: msgs,
          }
        }));
      }
    } catch (err) {}
  },

  connectWebSocket: (channelId) => {
    const state = get();
    if (state.ws) state.ws.close();
    
    try {
      const wsUrl = API_URL.replace('http', 'ws');
      const ws = new WebSocket(`${wsUrl}/ws/${channelId}`);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          const currentMsgs = get().messages[channelId] || [];
          if (!currentMsgs.find(m => m.id === msg.id)) {
             set((s) => ({
               messages: {
                 ...s.messages,
                 [channelId]: [...(s.messages[channelId] || []), msg]
               }
             }));
          }
        } catch (e) {}
      };
      set({ ws });
    } catch (e) {}
  },
"""
)

# Update setActiveServer
content = content.replace(
    """        activeChannelId: firstTextChannel?.id || null,
      });
    }
  },""",
    """        activeChannelId: firstTextChannel?.id || null,
      });
      get().fetchChannels(id);
    }
  },"""
)

# Update setActiveChannel
content = content.replace(
    """  setActiveChannel: (id) => {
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
  },""",
    """  setActiveChannel: (id) => {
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
      get().fetchMessages(id);
      get().connectWebSocket(id);
    }
  },"""
)

with open('src/store/app-store.ts', 'w') as f:
    f.write(content)

print("Store updated")
