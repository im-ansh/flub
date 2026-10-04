import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ViewTab = "chat" | "courses" | "rooms" | "voice" | "discover" | "dm" | "projects" | "bookmarks";

export interface Attachment {
  url: string;
  type: string;
  name: string;
}

export interface Reaction {
  emoji: string;
  userId: string;
  userName: string;
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: Date;
  channelId: string;
  edited?: boolean;
  attachments?: Attachment[];
  reply_to_id?: string;
  is_pinned?: boolean;
  reactions?: Reaction[];
}

export interface UserProfile extends Member {
  followers_count?: number;
  following_count?: number;
}

export interface Channel {
  id: string;
  name: string;
  type: "text" | "voice";
  description?: string;
  unread?: boolean;
  categoryId: string;
  last_message_id?: string;
}

export interface Category {
  id: string;
  name: string;
  collapsed: boolean;
}

export interface TypingUser {
  userId: string;
  userName: string;
  userAvatar: string;
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "idle" | "dnd" | "offline";
  custom_status_text?: string;
  custom_status_emoji?: string;
  role?: string;
  roleId?: string;
  roleColor?: string;
  bio?: string;
  institution?: string;
  website?: string;
  public_profile?: boolean;
  social_links?: any;
  org_name?: string;
  org_email?: string;
  google_calendar_connected?: boolean;
}

export interface Server {
  id: string;
  name: string;
  icon: string | null;
  banner?: string | null;
  description?: string | null;
  categories: Category[];
  channels: Channel[];
  members: Member[];
  roles?: Role[];
  memberCount?: number;
}

export interface Follower {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "idle" | "dnd" | "offline";
  custom_status_text?: string;
  custom_status_emoji?: string;
  bio?: string;
  institution?: string;
  website?: string;
  public_profile?: boolean | number;
  social_links?: any;
  followers_count?: number;
  following_count?: number;
  follow_status?: "pending" | "accepted";
}

export interface DMChannel {
  id: string;
  user1_id: string;
  user2_id: string;
  user1_name: string;
  user1_avatar: string | null;
  user1_status: string;
  user2_name: string;
  user2_avatar: string | null;
  user2_status: string;
  created_at: string;
}

export interface FollowerRequest {
  id: string;
  from_user_id: string;
  to_user_id: string;
  status: string;
  from_name: string;
  from_avatar: string;
  to_name: string;
  to_avatar: string;
}

export interface Role {
  id: string;
  serverId: string;
  name: string;
  color: string;
  position: number;
  permissions: Record<string, boolean>;
}

export interface Course {
  id: string;
  serverId: string;
  creatorId: string;
  title: string;
  description: string;
  lectureCount: number;
  createdAt: string;
}

export interface Lecture {
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string | null;
  sortOrder: number;
  testCount: number;
}

export interface TestQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseTest {
  id: string;
  lectureId: string;
  title: string;
  questions: TestQuestion[];
}

export interface CoursePlayable {
  id: string;
  courseId: string;
  lectureId?: string | null;
  title: string;
  description?: string;
  code: string;
  language: "html" | "javascript" | "python";
  createdAt?: string;
}

export interface DiscussionRoom {
  id: string;
  serverId: string;
  name: string;
  topic: string;
  maxCapacity: number;
  currentCount: number;
  creatorId: string;
  isPrivate?: boolean;
  allowedMembers?: string[];
  attachedRepo?: string | { repo: string; branch: string; repoId?: string } | null;
  hasAccess?: boolean;
}

export interface GitHubUser {
  login: string;
  id: number;
  name: string;
  avatar_url: string;
  html_url: string;
  public_repos: number;
}

export interface GitHubUserRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  default_branch: string;
  description: string;
  html_url: string;
  stargazers_count: number;
}

export interface GitHubRepository {
  id: string;
  serverId: string;
  roomId?: string | null;
  repoName: string;
  branch: string;
  token?: string | null;
  hasToken?: boolean;
  description?: string | null;
  attachedTo: 'kanban' | 'room' | 'both';
  abstainedUsers: string[];
  userPermissions: Record<string, { can_pull: boolean; can_push: boolean }>;
  createdBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SetActiveServerOptions {
  preserveView?: boolean;
  preserveChannel?: boolean;
  targetView?: ViewTab;
  targetChannelId?: string | null;
}

export interface VoiceRoom {
  id: string;
  serverId: string;
  name: string;
  maxParticipants: number;
  participants: string[];
  meetingId?: string;
  creatorId?: string;
}

export interface LinearTeamState {
  id: string;
  name: string;
  type: string; // "triage" | "backlog" | "unstarted" | "started" | "completed" | "canceled"
  color: string;
  position: number;
}

export interface LinearTeam {
  id: string;
  name: string;
  key: string;
  description?: string;
  states?: { nodes: LinearTeamState[] };
}

export interface LinearIntegration {
  id?: string;
  serverId?: string;
  connected: boolean;
  workspaceId?: string;
  workspaceName?: string;
  workspaceKey?: string;
  workspaceUrl?: string;
  teamId?: string;
  teamName?: string;
  teamKey?: string;
  syncStatus: "synced" | "syncing" | "error";
  lastSyncError?: string | null;
  lastSyncAt?: string | null;
  teams?: LinearTeam[];
  states?: LinearTeamState[];
}

export interface LinearIssue {
  id: string;
  identifier: string;
  title: string;
  description?: string;
  priority: number;
  priorityLabel?: string;
  url: string;
  state?: {
    id: string;
    name: string;
    type: string;
    color: string;
  };
  assignee?: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface LinearSyncLog {
  id: string;
  server_id: string;
  action: string;
  status: "success" | "error" | "warning";
  message: string;
  error_details?: string;
  created_at: string;
}

export interface NotionDatabase {
  id: string;
  title: string;
  url: string;
  icon?: string | null;
  lastEditedTime?: string;
}

export interface NotionPageItem {
  id: string;
  object: "page" | "database";
  title: string;
  url: string;
  icon?: string | null;
  lastEditedTime?: string;
}

export interface NotionIntegration {
  id?: string;
  serverId?: string;
  connected: boolean;
  workspaceId?: string;
  workspaceName?: string;
  workspaceIcon?: string;
  selectedDatabaseId?: string;
  selectedDatabaseName?: string;
  syncStatus: "synced" | "syncing" | "error";
  lastSyncError?: string | null;
  lastSyncAt?: string | null;
}

export interface NotionSyncLog {
  id: string;
  server_id: string;
  action: string;
  status: "success" | "error" | "warning";
  message: string;
  error_details?: string;
  created_at: string;
}

export interface KanbanTask {
  id: string;
  server_id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  created_at: string;
  linear_issue_id?: string;
  linear_identifier?: string;
  linear_url?: string;
  linear_priority?: number;
  notion_page_id?: string;
  notion_page_url?: string;
}

interface AppState {
  servers: Server[];
  joinedServerIds: string[];
  activeServerId: string | null;
  activeChannelId: string | null;
  activeView: ViewTab;
  activeThreadId: string | null;
  messageReplies: Record<string, string>;
  deletedMessageIds: string[];
  editedMessages: Record<string, string>;
  messageReactions: Record<string, Reaction[]>;
  replyDrafts: Record<string, { id: string; userName: string; content: string } | null>;
  setReplyDraft: (channelId: string, reply: { id: string; userName: string; content: string } | null) => void;
  kanbanTasks: KanbanTask[];
  messages: Record<string, Message[]>;
  isMembersSidebarOpen: boolean;
  isCreateServerModalOpen: boolean;
  isCreateChannelModalOpen: boolean;
  isUserSettingsOpen: boolean;
  profilePanelUserId: string | null;
  isServerSettingsOpen: boolean;
  channelSettingsOpenId: string | null;
  createChannelCategoryId: string | null;
  typingUsers: TypingUser[];
  sendTypingIndicator: (isTyping: boolean, isDm?: boolean) => void;
  clearTypingUser: (userId: string) => void;
  currentUser: Member;
  followers: Follower[];
  following: Follower[];
  discoverUsers: Follower[];
  dms: DMChannel[];
  activeDmId: string | null;
  
  ws: WebSocket | null;

  // Courses
  courses: Course[];
  activeCourseId: string | null;
  lectures: Lecture[];
  activeLectureId: string | null;

  // Discussion rooms
  discussionRooms: DiscussionRoom[];
  activeRoomId: string | null;
  roomMessages: Record<string, Message[]>;
  roomWs: WebSocket | null;

  // Voice rooms
  voiceRooms: VoiceRoom[];

  // Actions
  fetchServers: (userId?: string) => Promise<void>;
  fetchMembers: (serverId: string) => Promise<void>;
  fetchRoles: (serverId: string) => Promise<void>;
  fetchChannels: (serverId: string) => Promise<void>;
  fetchFollowers: (userId: string) => Promise<void>;
  fetchFollowing: (userId: string) => Promise<void>;
  fetchDiscoverUsers: (query?: string) => Promise<void>;
  followUser: (userId: string, targetId: string) => Promise<void>;
  unfollowUser: (userId: string, targetId: string) => Promise<void>;
  followRequests: any[];
  fetchFollowRequests: (userId: string) => Promise<void>;
  acceptFollowRequest: (userId: string, requesterId: string) => Promise<void>;
  rejectFollowRequest: (userId: string, requesterId: string) => Promise<void>;
  fetchMessages: (channelId: string) => Promise<void>;
  connectWebSocket: (channelId: string) => void;
  setCurrentUser: (user: Partial<Member>) => void;
  updateProfile: (updates: Partial<Member>) => Promise<void>;

  setActiveServer: (id: string | null, options?: SetActiveServerOptions) => void;
  setActiveServerId: (id: string | null, options?: SetActiveServerOptions) => void;
  setActiveChannel: (id: string | null) => void;
  setActiveChannelId: (id: string | null) => void;
  setActiveDmId: (id: string | null) => void;
  setActiveView: (view: ViewTab) => void;
  setActiveThreadId: (id: string | null) => void;
  fetchKanbanTasks: (serverId: string) => Promise<void>;
  createKanbanTask: (serverId: string, title: string, description?: string, status?: KanbanTask["status"]) => Promise<void>;
  updateKanbanTaskStatus: (taskId: string, status: KanbanTask["status"]) => Promise<void>;
  deleteKanbanTask: (taskId: string) => Promise<void>;

  sendMessage: (channelId: string, content: string, attachments?: Attachment[], replyToId?: string) => void;
  bookmarkedMessages: Message[];
  fetchBookmarks: () => Promise<void>;
  toggleBookmark: (messageId: string) => Promise<void>;
  readReceipts: Record<string, string>; // channelId -> last_read_message_id
  fetchReadReceipts: () => Promise<void>;
  markChannelAsRead: (channelId: string, messageId: string) => Promise<void>;
  addMessage: (channelId: string, content: string) => void;
  editMessage: (channelId: string, messageId: string, content: string) => void;
  deleteMessage: (channelId: string, messageId: string) => void;
  toggleReaction: (channelId: string, messageId: string, emoji: string) => Promise<void>;

  createServer: (name: string, icon?: string, banner?: string) => Promise<Server>;
  importDiscordServer: (serverData: any) => Promise<void>;
  transferOwnership: (serverId: string, newOwnerId: string) => Promise<void>;
  addServer: (serverData: Partial<Server>) => Promise<Server>;
  createChannel: (serverId: string, name: string, type: "text" | "voice", categoryId?: string) => Promise<void>;
  updateChannel: (channelId: string, updates: Partial<Channel>) => Promise<void>;
  deleteChannel: (channelId: string) => Promise<void>;

  toggleMembersSidebar: () => void;
  toggleCategory: (categoryId: string) => void;
  setCreateServerModalOpen: (open: boolean) => void;
  setCreateChannelModalOpen: (open: boolean, categoryId?: string) => void;
  setUserSettingsOpen: (open: boolean) => void;
  isBookmarksModalOpen: boolean;
  setBookmarksModalOpen: (open: boolean) => void;
  setProfilePanelUserId: (id: string | null) => void;
  setServerSettingsOpen: (open: boolean) => void;
  setChannelSettingsOpen: (id: string | null) => void;
  updateServer: (serverId: string, updates: any) => void;
  deleteServer: (serverId: string) => void;

  createRole: (serverId: string, name: string, color: string, permissions: any) => Promise<void>;
  updateRole: (serverId: string, roleId: string, updates: any) => Promise<void>;
  deleteRole: (serverId: string, roleId: string) => Promise<void>;
  assignRole: (serverId: string, userId: string, roleId: string) => Promise<void>;

  sendFollowerRequest: (fromUserId: string, toEmailOrUsername: string) => Promise<void>;
  acceptFollowerRequest: (requestId: string) => Promise<void>;
  rejectFollowerRequest: (requestId: string) => Promise<void>;
  fetchDMs: (userId: string) => Promise<void>;
  openDM: (friendId: string) => Promise<void>;
  dmWs: WebSocket | null;
  connectDmWebSocket: (dmId: string) => void;



  // Courses actions
  fetchCourses: (serverId: string) => Promise<void>;
  setActiveCourseId: (id: string | null) => void;
  fetchLectures: (courseId: string) => Promise<void>;
  setActiveLectureId: (id: string | null) => void;
  playables: CoursePlayable[];
  activePlayableId: string | null;
  fetchPlayables: (courseId: string) => Promise<void>;
  setActivePlayableId: (id: string | null) => void;
  createPlayable: (courseId: string, data: Partial<CoursePlayable>) => Promise<void>;
  updatePlayable: (courseId: string, playableId: string, updates: Partial<CoursePlayable>) => Promise<void>;
  deletePlayable: (courseId: string, playableId: string) => Promise<void>;
  deleteCourse: (courseId: string) => Promise<void>;
  updateCourse: (courseId: string, updates: { title?: string; description?: string }) => Promise<void>;
  editingCourseId: string | null;
  setEditingCourseId: (id: string | null) => void;

  // Server membership & Marketplace
  discoverServers: Server[];
  fetchDiscoverServers: () => Promise<void>;
  joinServer: (serverId: string) => Promise<boolean>;
  leaveServer: (serverId: string) => Promise<boolean>;
  isJoinInviteModalOpen: boolean;
  setJoinInviteModalOpen: (open: boolean) => void;
  isShortcutsModalOpen: boolean;
  setShortcutsModalOpen: (open: boolean) => void;

  // Theme
  theme: "dark" | "light" | "system";
  setTheme: (theme: "dark" | "light" | "system") => void;
  accentColor: "mint" | "lavender" | "sky" | "peach" | "amber";
  setAccentColor: (accent: "mint" | "lavender" | "sky" | "peach" | "amber") => void;

  // Mobile Navigation
  isMobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  isMobileMembersOpen: boolean;
  setMobileMembersOpen: (open: boolean) => void;

  // Sidebar Collapse
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;

  // GitHub Repositories
  githubRepos: GitHubRepository[];
  activeGitHubRepo: GitHubRepository | null;
  fetchGitHubRepos: (serverId: string, roomId?: string) => Promise<void>;
  createGitHubRepo: (serverId: string, data: Partial<GitHubRepository>) => Promise<GitHubRepository | null>;
  updateGitHubRepoPermissions: (repoId: string, abstainedUsers: string[], userPermissions?: Record<string, { can_pull: boolean; can_push: boolean }>) => Promise<boolean>;
  updateGitHubRepo: (repoId: string, updates: Partial<GitHubRepository>) => Promise<boolean>;
  deleteGitHubRepo: (repoId: string) => Promise<boolean>;
  setActiveGitHubRepo: (repo: GitHubRepository | null) => void;

  // GitHub User Authentication & Repositories (*g)
  githubToken: string | null;
  githubUser: GitHubUser | null;
  githubUserRepos: GitHubUserRepo[];
  isGitHubConnecting: boolean;
  connectGitHub: (token: string) => Promise<{ success: boolean; user?: GitHubUser; error?: string }>;
  disconnectGitHub: () => void;
  fetchUserGitHubRepos: () => Promise<void>;

  // Linear Integration
  linearIntegration: LinearIntegration | null;
  linearIssues: LinearIssue[];
  linearSyncLogs: LinearSyncLog[];
  isLinearSyncing: boolean;
  fetchLinearIntegration: (serverId: string) => Promise<void>;
  connectLinearOAuth: (serverId: string, code: string, redirectUri: string) => Promise<boolean>;
  connectLinearApiKey: (serverId: string, apiKey: string, teamId?: string) => Promise<boolean>;
  disconnectLinear: (serverId: string) => Promise<boolean>;
  updateLinearConfig: (serverId: string, updates: { teamId: string; teamName: string; teamKey: string }) => Promise<boolean>;
  fetchLinearIssues: (serverId: string) => Promise<LinearIssue[]>;
  createLinearIssue: (serverId: string, data: { title: string; description?: string; priority?: number; stateId?: string; taskId?: string }) => Promise<LinearIssue | null>;
  updateLinearIssueState: (serverId: string, issueId: string, stateId: string) => Promise<boolean>;
  syncLinearKanban: (serverId: string, direction?: "both" | "pull" | "push") => Promise<{ success: boolean; pulledCount: number; pushedCount: number; errors: string[] }>;
  fetchLinearLogs: (serverId: string) => Promise<LinearSyncLog[]>;
  retryLinearSync: (serverId: string) => Promise<boolean>;

  // Notion Integration
  notionIntegration: NotionIntegration | null;
  notionDatabases: NotionDatabase[];
  notionPages: NotionPageItem[];
  notionSyncLogs: NotionSyncLog[];
  isNotionSyncing: boolean;
  fetchNotionIntegration: (serverId: string) => Promise<void>;
  connectNotionApiKey: (serverId: string, apiKey: string) => Promise<boolean>;
  disconnectNotion: (serverId: string) => Promise<boolean>;
  updateNotionConfig: (serverId: string, updates: { databaseId: string; databaseName: string }) => Promise<boolean>;
  searchNotion: (serverId: string, query?: string) => Promise<NotionPageItem[]>;
  fetchNotionDatabases: (serverId: string) => Promise<NotionDatabase[]>;
  syncNotionKanban: (serverId: string, direction?: "both" | "pull" | "push", databaseId?: string) => Promise<{ success: boolean; pulledCount: number; pushedCount: number; errors: string[] }>;
  fetchNotionLogs: (serverId: string) => Promise<NotionSyncLog[]>;
  retryNotionSync: (serverId: string) => Promise<boolean>;

  // Discussion rooms actions
  fetchDiscussionRooms: (serverId: string) => Promise<void>;
  setActiveRoomId: (id: string | null) => void;
  connectRoomWebSocket: (roomId: string) => void;
  disconnectRoomWebSocket: () => void;
  fetchRoomMessages: (roomId: string) => Promise<void>;
  sendRoomMessage: (roomId: string, content: string, replyToId?: string) => Promise<void>;
  deleteDiscussionRoom: (serverId: string, roomId: string) => Promise<void>;

  // Voice rooms actions
  fetchVoiceRooms: (serverId: string) => Promise<void>;
  deleteVoiceRoom: (serverId: string, roomId: string) => Promise<void>;
  voiceRoomWs: WebSocket | null;
  voiceRoomParticipants: any[];
  localPeerId: string | null;
  connectVoiceRoomWebSocket: (roomId: string) => void;
  sendVoiceSignaling: (message: any) => void;
  disconnectVoiceRoom: () => void;
}

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
  // No placeholder data — everything from API
  servers: [],
  joinedServerIds: [],
  activeServerId: null,
  activeChannelId: null,
  activeView: "chat",
  activeThreadId: null,
  messageReplies: {},
  deletedMessageIds: [],
  editedMessages: {},
  messageReactions: {},
  replyDrafts: {},
  setReplyDraft: (channelId, reply) => set((s) => ({
    replyDrafts: { ...s.replyDrafts, [channelId]: reply }
  })),
  kanbanTasks: [],
  messages: {},
  isMembersSidebarOpen: true,
  isCreateServerModalOpen: false,
  isCreateChannelModalOpen: false,
  isUserSettingsOpen: false,
  profilePanelUserId: null,
  isServerSettingsOpen: false,
  channelSettingsOpenId: null,
  createChannelCategoryId: null,
  typingUsers: [],
  clearTypingUser: (userId) => set((state) => ({ typingUsers: state.typingUsers.filter(u => u.userId !== userId) })),
  sendTypingIndicator: (isTyping, isDm = false) => {
    const state = get();
    const targetWs = isDm ? state.dmWs : state.ws;
    if (targetWs && targetWs.readyState === WebSocket.OPEN) {
      targetWs.send(JSON.stringify({
        type: "USER_TYPING",
        isTyping,
        userId: state.currentUser.id,
        userName: state.currentUser.name,
        userAvatar: state.currentUser.avatar
      }));
    }
  },
  currentUser: {
    id: "pending",
    name: "User",
    avatar: "",
    status: "online",
    role: "Member",
  },
  friends: [],
  dms: [],
  activeDmId: null,
  followers: [],
  following: [],
  discoverUsers: [],
  followRequests: [],
  ws: null,
  dmWs: null,

  updateProfile: async (updates) => {
    const user = get().currentUser;
    if (user.id === "pending") return;
    try {
      await fetch(`${API_URL}/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      set({ currentUser: { ...user, ...updates } });
    } catch (e) {}
  },
  bookmarkedMessages: [],
  fetchBookmarks: async () => {
    const user = get().currentUser;
    if (!user || !user.id || user.id === "pending") return;
    try {
      const res = await fetch(`${API_URL}/api/users/${user.id}/bookmarks`);
      if (res.ok) {
        const data = await res.json();
        const formatted: Message[] = (data || []).map((m: any) => ({
          id: m.id,
          userId: m.userId || m.user_id || "user",
          userName: m.userName || m.user_name || "User",
          userAvatar: m.userAvatar || m.user_avatar || "",
          content: m.content,
          timestamp: new Date(m.created_at || m.timestamp || Date.now()),
          channelId: m.channelId || m.channel_id || "",
          attachments: m.attachments ? (typeof m.attachments === 'string' ? JSON.parse(m.attachments) : m.attachments) : undefined,
          edited: m.edited === 1 || m.edited === true,
          reply_to_id: m.reply_to_id || undefined,
          reactions: m.reactions ? (typeof m.reactions === 'string' ? JSON.parse(m.reactions) : m.reactions) : [],
        }));
        set({ bookmarkedMessages: formatted });
      }
    } catch (e) {}
  },
  toggleBookmark: async (messageId) => {
    const user = get().currentUser;
    if (!user || !user.id || user.id === "pending") return;
    try {
      const current = get().bookmarkedMessages || [];
      const isBookmarked = current.some(b => b.id === messageId);
      let targetMsg: Message | null = null;
      if (isBookmarked) {
        set({ bookmarkedMessages: current.filter(b => b.id !== messageId) });
      } else {
        for (const ch of Object.values(get().messages)) {
           const found = ch.find(m => m.id === messageId);
           if (found) { targetMsg = found; break; }
        }
        if (!targetMsg) {
           for (const ch of Object.values(get().roomMessages)) {
              const found = ch.find(m => m.id === messageId);
              if (found) { targetMsg = found; break; }
           }
        }
        if (targetMsg) set({ bookmarkedMessages: [targetMsg, ...current] });
      }
      
      const res = await fetch(`${API_URL}/api/messages/${messageId}/bookmark`, { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          userId: user.id,
          content: targetMsg?.content,
          channelId: targetMsg?.channelId,
          authorId: targetMsg?.userId,
          authorName: targetMsg?.userName,
          authorAvatar: targetMsg?.userAvatar,
        })
      });
      if (res.ok) {
        get().fetchBookmarks();
      }
    } catch (e) {}
  },
  readReceipts: {},
  fetchReadReceipts: async () => {
    const user = get().currentUser;
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/api/users/${user.id}/read_receipts`);
      const data = await res.json();
      const map: Record<string, string> = {};
      data.forEach((r: any) => map[r.channel_id] = r.last_read_message_id);
      set({ readReceipts: map });
    } catch (e) {}
  },
  markChannelAsRead: async (channelId, messageId) => {
    const user = get().currentUser;
    if (!user) return;
    set(state => ({ readReceipts: { ...state.readReceipts, [channelId]: messageId } }));
    try {
      await fetch(`${API_URL}/api/channels/${channelId}/read`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, messageId })
      });
    } catch (e) {}
  },

  setProfilePanelUserId: (id) => set({ profilePanelUserId: id }),


  courses: [],
  activeCourseId: null,
  lectures: [],
  activeLectureId: null,
  playables: [],
  activePlayableId: null,
  editingCourseId: null,
  discoverServers: [],
  isJoinInviteModalOpen: false,
  setJoinInviteModalOpen: (open: boolean) => set({ isJoinInviteModalOpen: open }),
  isShortcutsModalOpen: false,
  setShortcutsModalOpen: (open: boolean) => set({ isShortcutsModalOpen: open }),

  theme: (typeof window !== "undefined" ? (localStorage.getItem("flub-theme") as any) || "dark" : "dark"),
  accentColor: (typeof window !== "undefined" ? (localStorage.getItem("flub-accent") as any) || "mint" : "mint"),
  setAccentColor: (accent: "mint" | "lavender" | "sky" | "peach" | "amber") => {
    if (typeof window !== "undefined") {
      localStorage.setItem("flub-accent", accent);
      document.documentElement.setAttribute("data-accent", accent);
    }
    set({ accentColor: accent });
  },
  setTheme: (theme: "dark" | "light" | "system") => {
    if (typeof window !== "undefined") {
      localStorage.setItem("flub-theme", theme);
      const isLight = theme === "light" || (theme === "system" && window.matchMedia("(prefers-color-scheme: light)").matches);
      if (isLight) {
        document.documentElement.classList.remove("dark");
        document.documentElement.classList.add("light");
        document.documentElement.setAttribute("data-theme", "light");
      } else {
        document.documentElement.classList.remove("light");
        document.documentElement.classList.add("dark");
        document.documentElement.setAttribute("data-theme", "dark");
      }
    }
    set({ theme });
  },

  isMobileNavOpen: false,
  setMobileNavOpen: (open: boolean) => set({ isMobileNavOpen: open }),
  isMobileMembersOpen: false,
  setMobileMembersOpen: (open: boolean) => set({ isMobileMembersOpen: open }),

  isSidebarCollapsed: false,
  setSidebarCollapsed: (collapsed: boolean) => set({ isSidebarCollapsed: collapsed }),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setEditingCourseId: (id: string | null) => set({ editingCourseId: id }),
  setActivePlayableId: (id: string | null) => set({ activePlayableId: id }),

  discussionRooms: [],
  githubRepos: [],
  activeGitHubRepo: null,
  githubToken: typeof window !== "undefined" ? localStorage.getItem("flub_github_token") : null,
  githubUser: typeof window !== "undefined" && localStorage.getItem("flub_github_user") ? (() => {
    try { return JSON.parse(localStorage.getItem("flub_github_user") || "null"); } catch { return null; }
  })() : null,
  githubUserRepos: [],
  isGitHubConnecting: false,
  linearIntegration: null,
  linearIssues: [],
  linearSyncLogs: [],
  isLinearSyncing: false,
  notionIntegration: null,
  notionDatabases: [],
  notionPages: [],
  notionSyncLogs: [],
  isNotionSyncing: false,
  activeRoomId: null,
  roomMessages: {},
  roomWs: null,

  voiceRooms: [],
  voiceRoomWs: null,
  voiceRoomParticipants: [],
  localPeerId: null,

  fetchServers: async (userId?: string) => {
    try {
      let allServers: any[] = [];
      try {
        const res = await fetch(`${API_URL}/api/servers`);
        if (res.ok) {
          allServers = await res.json();
        }
      } catch (e) {
        console.warn("fetch /api/servers error:", e);
      }

      if (!Array.isArray(allServers)) allServers = [];

      // Always populate discoverServers so marketplace is never empty
      const discoverMapped: Server[] = allServers.map((s: any) => ({
        id: s.id,
        name: s.name,
        icon: s.icon || null,
        banner: s.banner || null,
        categories: [],
        channels: [],
        members: [],
        memberCount: s.member_count || 1,
        roles: [],
        channelCount: s.channel_count || 1,
        courseCount: s.course_count || 0,
      }));
      set({ discoverServers: discoverMapped });

      const uid = userId || get().currentUser?.id;
      let joinedIds: string[] = get().joinedServerIds || [];

      // If backend has user membership records, merge them
      if (uid && uid !== "pending") {
        try {
          const userRes = await fetch(`${API_URL}/api/users/${uid}/servers`);
          if (userRes.ok) {
            const userServers = await userRes.json();
            if (Array.isArray(userServers) && userServers.length > 0) {
              const apiIds = userServers.map((s: any) => s.id);
              joinedIds = Array.from(new Set([...joinedIds, ...apiIds]));
            }
          }
        } catch (_) {}
      }

      const joinedServers = allServers.filter((s: any) => joinedIds.includes(s.id));
      const mapped: Server[] = joinedServers.map((s: any) => {
        const defaultCatId = `${s.id}-c1`;
        return {
          id: s.id,
          name: s.name,
          icon: s.icon || null,
          banner: s.banner || null,
          categories: [{ id: defaultCatId, name: "Channels", collapsed: false }],
          channels: [],
          members: [],
          memberCount: s.member_count || 1,
          roles: [],
        };
      });

      set({ servers: mapped, joinedServerIds: joinedIds });
    } catch (err) {
      console.warn("fetchServers error:", err);
    }
  },

  fetchDiscoverServers: async () => {
    try {
      let data = null;
      try {
        const res = await fetch(`${API_URL}/api/servers/discover`);
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length > 0) {
            data = json;
          }
        }
      } catch (_) {}

      if (!data) {
        const res = await fetch(`${API_URL}/api/servers`);
        if (res.ok) {
          data = await res.json();
        }
      }

      if (Array.isArray(data)) {
        const mapped: Server[] = data.map((s: any) => ({
          id: s.id,
          name: s.name,
          icon: s.icon || null,
          banner: s.banner || null,
          categories: [],
          channels: [],
          members: [],
          memberCount: s.member_count || 1,
          roles: [],
          channelCount: s.channel_count || 1,
          courseCount: s.course_count || 0,
        }));
        set({ discoverServers: mapped });
      }
    } catch (err) {
      console.warn("fetchDiscoverServers error:", err);
    }
  },

  joinServer: async (serverIdOrName: string) => {
    const user = get().currentUser;
    let target = get().discoverServers.find(s => s.id === serverIdOrName || s.name.toLowerCase() === serverIdOrName.toLowerCase());

    if (!target) {
      try {
        const res = await fetch(`${API_URL}/api/servers`);
        if (res.ok) {
          const all = await res.json();
          if (Array.isArray(all)) {
            const found = all.find((s: any) => s.id === serverIdOrName || s.name.toLowerCase() === serverIdOrName.toLowerCase());
            if (found) {
              target = {
                id: found.id,
                name: found.name,
                icon: found.icon || null,
                banner: found.banner || null,
                categories: [],
                channels: [],
                members: [],
                roles: [],
                memberCount: found.member_count || 1,
              };
            }
          }
        }
      } catch (e) {}
    }

    const actualId = target ? target.id : serverIdOrName;
    const currentJoined = get().joinedServerIds || [];
    const newJoined = Array.from(new Set([...currentJoined, actualId]));

    if (target && !get().servers.some(s => s.id === actualId)) {
      const defaultCatId = `${actualId}-c1`;
      const newServer: Server = {
        ...target,
        id: actualId,
        categories: [{ id: defaultCatId, name: "Channels", collapsed: false }],
        channels: [],
        members: [],
        roles: [],
      };
      set(state => ({
        joinedServerIds: newJoined,
        servers: [...state.servers, newServer],
      }));
    } else {
      set({ joinedServerIds: newJoined });
    }

    get().setActiveServer(actualId);

    if (user && user.id && user.id !== "pending") {
      try {
        await fetch(`${API_URL}/api/servers/${actualId}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatar,
          })
        });
      } catch (e) {}
    }

    return true;
  },

  leaveServer: async (serverId: string) => {
    const user = get().currentUser;
    const currentJoined = get().joinedServerIds || [];
    const newJoined = currentJoined.filter(id => id !== serverId);

    set((state) => ({
      joinedServerIds: newJoined,
      servers: state.servers.filter(s => s.id !== serverId),
      activeServerId: state.activeServerId === serverId ? null : state.activeServerId,
      activeChannelId: state.activeServerId === serverId ? null : state.activeChannelId,
      activeView: state.activeServerId === serverId ? "discover" : state.activeView,
    }));

    if (user && user.id && user.id !== "pending") {
      try {
        await fetch(`${API_URL}/api/servers/${serverId}/leave`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id })
        });
      } catch (e) {}
    }

    return true;
  },

  fetchMembers: async (serverId) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/members`);
      if (res.ok) {
        const members = await res.json();
        set((state) => ({
          servers: state.servers.map((s) => s.id === serverId ? { ...s, members: members.map((m: any) => ({
            id: m.id, name: m.name, avatar: m.avatar, status: m.status, custom_status_text: m.custom_status_text, custom_status_emoji: m.custom_status_emoji, role: m.role_name || m.role, roleId: m.role_id, roleColor: m.role_color
          })) } : s)
        }));
      }
    } catch (err) {}
  },

  fetchRoles: async (serverId) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/roles`);
      if (res.ok) {
        const roles = await res.json();
        set((state) => ({
          servers: state.servers.map((s) => s.id === serverId ? { ...s, roles: roles.map((r: any) => ({
            ...r, permissions: typeof r.permissions === "string" ? JSON.parse(r.permissions) : r.permissions
          })) } : s)
        }));
      }
    } catch (err) {}
  },

  fetchChannels: async (serverId) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/channels`);
      if (res.ok) {
        const channels = await res.json();
        if (channels && channels.length > 0) {
          set((state) => ({
            servers: state.servers.map((s) => {
              if (s.id !== serverId) return s;
              const catId = s.categories[0]?.id || `${serverId}-c1`;
              const mappedChannels: Channel[] = channels.map((c: any) => ({
                id: c.id,
                name: c.name,
                type: c.type || "text",
                categoryId: c.category_id || catId,
                description: c.description || "",
              }));
              return { ...s, channels: mappedChannels };
            }),
          }));
        }
      }
    } catch (err) {}
  },

  fetchMessages: async (channelId) => {
    if (!channelId) return;
    try {
      const res = await fetch(`${API_URL}/api/channels/${channelId}/messages`, { cache: 'no-store' });
      if (res.ok) {
        const msgs = await res.json();
        const currentReplies = get().messageReplies || {};
        const newReplies: Record<string, string> = { ...currentReplies };
        const newReactionsMap: Record<string, Reaction[]> = { ...(get().messageReactions || {}) };

        const deletedIds = get().deletedMessageIds || [];
        const formatted: Message[] = (msgs || [])
          .filter((m: any) => !deletedIds.includes(m.id))
          .map((m: any) => {
          let replyId = m.reply_to_id || m.replyToId || currentReplies[m.id];
          let cleanContent = m.content || "";

          // Check for embedded invisible reply trailer <!--reply_to:MSG_ID-->
          const match = cleanContent.match(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/);
          if (match) {
            replyId = match[1];
            cleanContent = cleanContent.replace(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/, "");
          }

          // Restore persistent edited content if available
          const editedMap = get().editedMessages || {};
          let isEdited = m.edited === 1 || m.edited === true;
          if (editedMap[m.id] !== undefined) {
            cleanContent = editedMap[m.id];
            isEdited = true;
          }

          if (replyId) {
            newReplies[m.id] = replyId;
          }

          // Restore persistent reactions if available, or merge with DB reactions
          let dbReactions: Reaction[] = [];
          if (m.reactions) {
            dbReactions = typeof m.reactions === 'string' ? JSON.parse(m.reactions) : m.reactions;
          }
          const localReactions = newReactionsMap[m.id];
          let combinedReactions: Reaction[] = dbReactions;
          if (localReactions && localReactions.length > 0) {
            const reactionMap = new Map<string, Reaction>();
            dbReactions.forEach(r => reactionMap.set(`${r.emoji}:${r.userId}`, r));
            localReactions.forEach(r => reactionMap.set(`${r.emoji}:${r.userId}`, r));
            combinedReactions = Array.from(reactionMap.values());
          }
          if (combinedReactions.length > 0) {
            newReactionsMap[m.id] = combinedReactions;
          }

          return {
            id: m.id,
            userId: m.user_id || m.userId || "user",
            userName: m.user_name || m.userName || "User",
            userAvatar: m.user_avatar || m.userAvatar || "",
            content: cleanContent,
            timestamp: new Date(m.timestamp || Date.now()),
            channelId,
            attachments: m.attachments ? (typeof m.attachments === 'string' ? JSON.parse(m.attachments) : m.attachments) : undefined,
            is_pinned: m.is_pinned === 1 || m.is_pinned === true,
            edited: isEdited,
            reply_to_id: replyId || undefined,
            reactions: combinedReactions,
          };
        });

        // Persist discovered replies and reactions to state so they are saved
        set({ messageReplies: newReplies, messageReactions: newReactionsMap });

        const currentMsgs = get().messages[channelId] || [];
        // Preserve optimistic messages sent within the last 5 seconds that haven't appeared in DB yet
        const pendingOptimistic = currentMsgs.filter(m => 
          typeof m.id === 'string' && m.id.startsWith("msg-") && 
          (Date.now() - new Date(m.timestamp).getTime() < 5000) &&
          !formatted.some(f => f.content === m.content && f.userId === m.userId)
        );

        const merged = [...formatted, ...pendingOptimistic];

        const hasChanged = currentMsgs.length !== merged.length ||
          (merged.length > 0 && currentMsgs[currentMsgs.length - 1]?.id !== merged[merged.length - 1]?.id);

        if (hasChanged || currentMsgs.length === 0) {
          set((state) => ({
            messages: { ...state.messages, [channelId]: merged },
          }));
        }
      }
    } catch (err) {}
  },

  setCurrentUser: (user) => {
    set((state) => ({ currentUser: { ...state.currentUser, ...user } }));
  },

  connectWebSocket: (channelId) => {
    const state = get();
    if (state.ws) { try { state.ws.close(); } catch (e) {} }
    try {
      const wsUrl = API_URL.replace("http://", "ws://").replace("https://", "wss://");
      const ws = new WebSocket(`${wsUrl}/ws/${channelId}`);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === "USER_TYPING") {
            const { userId, userName, userAvatar, isTyping } = msg;
            if (userId === get().currentUser.id) return; // ignore self
            set((s) => {
              const currentTyping = s.typingUsers || [];
              if (isTyping) {
                if (!currentTyping.find(u => u.userId === userId)) {
                  return { typingUsers: [...currentTyping, { userId, userName, userAvatar }] };
                }
                return {};
              } else {
                return { typingUsers: currentTyping.filter(u => u.userId !== userId) };
              }
            });
            return;
          }

          if (msg.type === "MESSAGE_EDIT") {
            const chId = msg.channelId;
            const mId = msg.messageId;
            const newContent = msg.content;
            const currentEdits = get().editedMessages || {};
            set((s) => ({
              editedMessages: { ...currentEdits, [mId]: newContent },
              messages: {
                ...s.messages,
                [chId]: (s.messages[chId] || []).map((m) =>
                  m.id === mId ? { ...m, content: newContent, edited: true } : m
                ),
              },
              roomMessages: {
                ...s.roomMessages,
                [chId]: (s.roomMessages[chId] || []).map((m) =>
                  m.id === mId ? { ...m, content: newContent, edited: true } : m
                ),
              },
            }));
            return;
          }

          if (msg.type === "MESSAGE_DELETE") {
            const chId = msg.channelId;
            const mId = msg.messageId;
            const currentDeleted = get().deletedMessageIds || [];
            set((s) => ({
              deletedMessageIds: Array.from(new Set([...currentDeleted, mId])),
              messages: {
                ...s.messages,
                [chId]: (s.messages[chId] || []).filter((m) => m.id !== mId),
              },
              roomMessages: {
                ...s.roomMessages,
                [chId]: (s.roomMessages[chId] || []).filter((m) => m.id !== mId),
              },
              bookmarkedMessages: (s.bookmarkedMessages || []).filter((m) => m.id !== mId),
            }));
            return;
          }

          if (msg.type === "MESSAGE_PIN") {
            const channelId = msg.channelId;
            set((s) => {
              const msgs = s.messages[channelId] || [];
              const updated = msgs.map(m => m.id === msg.messageId ? { ...m, is_pinned: msg.isPinned } : m);
              const roomMsgs = s.roomMessages[channelId] || [];
              const updatedRooms = roomMsgs.map(m => m.id === msg.messageId ? { ...m, is_pinned: msg.isPinned } : m);
              return { 
                messages: { ...s.messages, [channelId]: updated },
                roomMessages: { ...s.roomMessages, [channelId]: updatedRooms }
              };
            });
            return;
          }
          
          if (msg.type === "REACTION_ADD" || msg.type === "REACTION_REMOVE") {
            const channelId = msg.channelId;
            const messageId = msg.messageId;
            set((s) => {
              const currentMap = s.messageReactions || {};
              const currentList = currentMap[messageId] || [];
              let updatedList: Reaction[];
              if (msg.type === "REACTION_ADD") {
                if (!currentList.find(r => r.userId === msg.userId && r.emoji === msg.emoji)) {
                  updatedList = [...currentList, { emoji: msg.emoji, userId: msg.userId, userName: msg.userName || "User" }];
                } else {
                  updatedList = currentList;
                }
              } else {
                updatedList = currentList.filter(r => !(r.userId === msg.userId && r.emoji === msg.emoji));
              }

              const msgs = s.messages[channelId] || [];
              const updatedMsgs = msgs.map(m => m.id === messageId ? { ...m, reactions: updatedList } : m);
              const roomMsgs = s.roomMessages[channelId] || [];
              const updatedRoomMsgs = roomMsgs.map(m => m.id === messageId ? { ...m, reactions: updatedList } : m);

              return {
                messageReactions: { ...currentMap, [messageId]: updatedList },
                messages: { ...s.messages, [channelId]: updatedMsgs },
                roomMessages: { ...s.roomMessages, [channelId]: updatedRoomMsgs },
              };
            });
            return;
          }
          if (msg.id && msg.content !== undefined) {
            const currentReplies = get().messageReplies || {};
            let replyId = msg.reply_to_id || msg.replyToId || currentReplies[msg.id];
            let cleanContent = msg.content || "";
            const match = cleanContent.match(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/);
            if (match) {
              replyId = match[1];
              cleanContent = cleanContent.replace(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/, "");
            }
            if (replyId) {
              set((s) => ({ messageReplies: { ...s.messageReplies, [msg.id]: replyId } }));
            }
            const normalizedMsg = {
              ...msg,
              content: cleanContent,
              reply_to_id: replyId || undefined,
            };
            const currentMsgs = get().messages[channelId] || [];
            if (!currentMsgs.find((m) => m.id === msg.id)) {
              set((s) => ({
                messages: { ...s.messages, [channelId]: [...(s.messages[channelId] || []), normalizedMsg] },
              }));
            }
          }
        } catch (e) {}
      };
      set({ ws });
    } catch (e) {}
  },

  setActiveServer: (id, options) => {
    const state = get();
    const currentView = options?.targetView || (options?.preserveView ? state.activeView : "chat");
    const currentChannelId = options?.targetChannelId || (options?.preserveChannel ? state.activeChannelId : null);

    if (id === null) {
      set({ 
        activeServerId: null, 
        activeChannelId: null, 
        activeView: options?.preserveView ? state.activeView : "discover",
        isMobileNavOpen: false
      });
      return;
    }

    set({ 
      activeServerId: id, 
      activeView: currentView,
      isMobileNavOpen: false
    });

    const fetchAndSet = async () => {
      await get().fetchChannels(id);
      const server = get().servers.find((s) => s.id === id);
      if (server) {
        let chosenChannel = currentChannelId ? server.channels.find((ch) => ch.id === currentChannelId) : null;
        if (!chosenChannel) {
          chosenChannel = server.channels.find((ch) => ch.type === "text") || server.channels[0];
        }

        if (chosenChannel) {
          set({ activeChannelId: chosenChannel.id });
          if (currentView === "chat") {
            get().fetchMessages(chosenChannel.id);
            get().connectWebSocket(chosenChannel.id);
          }
        } else {
          set({ activeChannelId: null });
        }
      }

      get().fetchMembers(id);
      get().fetchRoles(id);
      get().fetchCourses(id);
      get().fetchDiscussionRooms(id);
      get().fetchVoiceRooms(id);
      if (currentView === "projects") {
        get().fetchKanbanTasks(id);
      }
    };
    fetchAndSet();
  },

  setActiveServerId: (id, options) => { get().setActiveServer(id, options); },

  setActiveChannel: (id) => {
    if (!id) return;
    set((state) => ({
      activeChannelId: id,
      activeView: "chat",
  activeThreadId: null,
  kanbanTasks: [],
      isMobileNavOpen: false,
      servers: state.servers.map((s) =>
        s.id === state.activeServerId
          ? { ...s, channels: s.channels.map((ch) => ch.id === id ? { ...ch, unread: false } : ch) }
          : s
      ),
    }));
    get().fetchMessages(id);
    get().connectWebSocket(id);
  },

  setActiveChannelId: (id) => { get().setActiveChannel(id); },
  setActiveDmId: (id) => set({ activeDmId: id }),
  setActiveView: (view) => set({ activeView: view, isMobileNavOpen: false }),
  setActiveThreadId: (id) => set({ activeThreadId: id }),


  fetchKanbanTasks: async (serverId) => {
    if (!serverId) return;
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/tasks`);
      if (res.ok) {
        const remoteTasks: KanbanTask[] = await res.json();
        if (Array.isArray(remoteTasks)) {
          set((state) => {
            const otherTasks = state.kanbanTasks.filter(t => t.server_id !== serverId);
            const remoteIds = new Set(remoteTasks.map(t => t.id));
            const pendingCurrent = state.kanbanTasks.filter(
              t => t.server_id === serverId && !remoteIds.has(t.id) && t.id.startsWith("task-")
            );
            return {
              kanbanTasks: [...remoteTasks, ...pendingCurrent, ...otherTasks]
            };
          });
        }
      }
    } catch (e) {}
  },
  createKanbanTask: async (serverId, title, description = "", status = "todo") => {
    const targetServerId = serverId || get().activeServerId || get().currentUser?.id || "personal";
    const tempId = `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newTask: KanbanTask = {
      id: tempId,
      server_id: targetServerId,
      title,
      description: description || "",
      status: status || "todo",
      created_at: new Date().toISOString(),
    };

    // 1. Optimistic update: instantly display on the Kanban board
    set((state) => ({
      kanbanTasks: [newTask, ...state.kanbanTasks]
    }));

    // 2. Persist to remote database
    try {
      const res = await fetch(`${API_URL}/api/servers/${targetServerId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: tempId, title, description: description || "", status: status || "todo" })
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved && saved.id && saved.id !== tempId) {
          set((state) => ({
            kanbanTasks: state.kanbanTasks.map(t => t.id === tempId ? { ...t, id: saved.id } : t)
          }));
        }
      }
    } catch (e) {
      console.warn("createKanbanTask error:", e);
    }
  },
  updateKanbanTaskStatus: async (taskId, status) => {
    const prev = get().kanbanTasks;
    set({ kanbanTasks: prev.map(t => t.id === taskId ? { ...t, status } : t) });
    try {
      await fetch(`${API_URL}/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
    } catch (e) {
      set({ kanbanTasks: prev });
    }
  },
  deleteKanbanTask: async (taskId) => {
    const prev = get().kanbanTasks;
    set({ kanbanTasks: prev.filter(t => t.id !== taskId) });
    try {
      await fetch(`${API_URL}/api/tasks/${taskId}`, { method: "DELETE" });
    } catch (e) {
      set({ kanbanTasks: prev });
    }
  },

  sendMessage: (channelId, content, attachments, replyToId) => {
    if (!content.trim() && (!attachments || attachments.length === 0)) return;
    const user = get().currentUser;
    const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newMsg: Message = {
      id: msgId,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      content: content.trim(),
      timestamp: new Date(),
      channelId,
      attachments,
      reply_to_id: replyToId,
    };

    const currentReplies = get().messageReplies || {};
    const updatedReplies = replyToId ? { ...currentReplies, [msgId]: replyToId } : currentReplies;

    set((state) => ({
      messages: { ...state.messages, [channelId]: [...(state.messages[channelId] || []), newMsg] },
      messageReplies: updatedReplies,
    }));

    const ws = get().ws;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try { ws.send(JSON.stringify(newMsg)); } catch (e) {}
    }

    try {
      const payloadContent = replyToId ? `${content.trim()}<!--reply_to:${replyToId}-->` : content.trim();
      fetch(`${API_URL}/api/channels/${channelId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: newMsg.id,
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
          content: payloadContent,
          attachments: attachments ? JSON.stringify(attachments) : null,
          replyToId,
          reply_to_id: replyToId,
        }),
      }).catch(() => {});
    } catch (e) {}
  },

  addMessage: (channelId, content) => { get().sendMessage(channelId, content); },

  editMessage: async (channelId, messageId, content) => {
    const user = get().currentUser;
    const cleanContent = content.trim();
    if (!cleanContent) return;

    const currentEdits = get().editedMessages || {};
    const updatedEdits = { ...currentEdits, [messageId]: cleanContent };

    // 1. Immediately update state with edited message and persistent dictionary
    set((state) => ({
      editedMessages: updatedEdits,
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).map((m) =>
          m.id === messageId ? { ...m, content: cleanContent, edited: true } : m
        ),
      },
      roomMessages: {
        ...state.roomMessages,
        [channelId]: (state.roomMessages[channelId] || []).map((m) =>
          m.id === messageId ? { ...m, content: cleanContent, edited: true } : m
        ),
      },
    }));

    // 2. Broadcast edit via WebSocket if open
    const ws = get().ws;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ type: "MESSAGE_EDIT", channelId, messageId, content: cleanContent }));
      } catch (e) {}
    }
    const roomWs = get().roomWs;
    if (roomWs && roomWs.readyState === WebSocket.OPEN) {
      try {
        roomWs.send(JSON.stringify({ type: "MESSAGE_EDIT", channelId, messageId, content: cleanContent }));
      } catch (e) {}
    }

    // 3. Preserve reply trailer if this message was a reply
    const replyToId = get().messageReplies[messageId];
    const payloadContent = replyToId ? `${cleanContent}<!--reply_to:${replyToId}-->` : cleanContent;

    // 4. Send PATCH requests to both endpoints with user header
    try {
      const uid = user?.id || "";
      await Promise.any([
        fetch(`${API_URL}/api/channels/${channelId}/messages/${messageId}?userId=${uid}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "X-User-Id": uid },
          body: JSON.stringify({ content: payloadContent, userId: uid }),
        }),
        fetch(`${API_URL}/api/messages/${messageId}?userId=${uid}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "X-User-Id": uid },
          body: JSON.stringify({ content: payloadContent, userId: uid }),
        }),
      ]);
    } catch (e) {}
  },

  deleteMessage: async (channelId, messageId) => {
    const user = get().currentUser;
    const currentDeleted = get().deletedMessageIds || [];
    const newDeleted = Array.from(new Set([...currentDeleted, messageId]));

    set((state) => ({
      deletedMessageIds: newDeleted,
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).filter((m) => m.id !== messageId),
      },
      roomMessages: {
        ...state.roomMessages,
        [channelId]: (state.roomMessages[channelId] || []).filter((m) => m.id !== messageId),
      },
      bookmarkedMessages: (state.bookmarkedMessages || []).filter((m) => m.id !== messageId),
    }));

    if (get().activeThreadId === messageId) {
      set({ activeThreadId: null });
    }

    const ws = get().ws;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ type: "MESSAGE_DELETE", channelId, messageId }));
      } catch (e) {}
    }
    const roomWs = get().roomWs;
    if (roomWs && roomWs.readyState === WebSocket.OPEN) {
      try {
        roomWs.send(JSON.stringify({ type: "MESSAGE_DELETE", channelId, messageId }));
      } catch (e) {}
    }

    try {
      const uid = user?.id || "";
      await Promise.any([
        fetch(`${API_URL}/api/channels/${channelId}/messages/${messageId}?userId=${uid}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json", "X-User-Id": uid },
        }),
        fetch(`${API_URL}/api/messages/${messageId}?userId=${uid}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json", "X-User-Id": uid },
        }),
      ]);
    } catch (e) {}
  },

  toggleReaction: async (channelId, messageId, emoji) => {
    const user = get().currentUser;
    const uid = user?.id || "user";
    const uname = user?.name || "User";

    // 1. Find existing reactions
    let currentReactions: Reaction[] = [];
    const stored = get().messageReactions?.[messageId];
    if (stored) {
      currentReactions = [...stored];
    } else {
      const chMsgs = get().messages[channelId] || [];
      const rmMsgs = get().roomMessages[channelId] || [];
      const target = chMsgs.find(m => m.id === messageId) || rmMsgs.find(m => m.id === messageId);
      if (target && target.reactions) {
        currentReactions = [...target.reactions];
      }
    }

    const existingIdx = currentReactions.findIndex(r => r.userId === uid && r.emoji === emoji);
    const isAdding = existingIdx === -1;

    let updatedReactions: Reaction[];
    if (isAdding) {
      updatedReactions = [...currentReactions, { emoji, userId: uid, userName: uname }];
    } else {
      updatedReactions = currentReactions.filter((_, idx) => idx !== existingIdx);
    }

    // 2. Optimistic store update
    set((state) => {
      const currentMap = state.messageReactions || {};
      const chMsgs = state.messages[channelId] || [];
      const rmMsgs = state.roomMessages[channelId] || [];
      return {
        messageReactions: { ...currentMap, [messageId]: updatedReactions },
        messages: {
          ...state.messages,
          [channelId]: chMsgs.map(m => m.id === messageId ? { ...m, reactions: updatedReactions } : m),
        },
        roomMessages: {
          ...state.roomMessages,
          [channelId]: rmMsgs.map(m => m.id === messageId ? { ...m, reactions: updatedReactions } : m),
        },
      };
    });

    // 3. Broadcast reaction via WebSocket
    const reactionPayload = JSON.stringify({
      type: isAdding ? "REACTION_ADD" : "REACTION_REMOVE",
      channelId,
      messageId,
      userId: uid,
      userName: uname,
      emoji,
    });
    const ws = get().ws;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try { ws.send(reactionPayload); } catch (e) {}
    }
    const roomWs = get().roomWs;
    if (roomWs && roomWs.readyState === WebSocket.OPEN) {
      try { roomWs.send(reactionPayload); } catch (e) {}
    }

    // 4. Send API requests (both channel and direct routes with fallback)
    try {
      const payload = { userId: uid, userName: uname, emoji, channelId };
      await Promise.any([
        fetch(`${API_URL}/api/channels/${channelId}/messages/${messageId}/reactions`, {
          method: isAdding ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
        fetch(`${API_URL}/api/messages/${messageId}/reactions`, {
          method: isAdding ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
      ]);
    } catch (e) {}
  },









  importDiscordServer: async (serverData: any) => {
    const { currentUser } = get();
    if (!currentUser) return;
    const res = await fetch(`${API_URL}/api/servers/import-discord`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creatorId: currentUser.id, creatorName: currentUser.name, serverData })
    });
    if (!res.ok) {
      const e = await res.json();
      throw new Error(e.error || "Failed to import");
    }
    await get().fetchServers();
  },

  transferOwnership: async (serverId: string, newOwnerId: string) => {
    const { currentUser } = get();
    if (!currentUser) return;
    const res = await fetch(`${API_URL}/api/servers/${serverId}/transfer-ownership`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: currentUser.id, newOwnerId })
    });
    if (!res.ok) {
      const e = await res.json();
      throw new Error(e.error || "Failed to transfer ownership");
    }
    await get().fetchServers();
  },

  createServer: async (name, icon, banner) => {
    const user = get().currentUser;
    const tempId = `flub-${Date.now()}`;
    const defaultCatId = `${tempId}-c1`;
    const defaultChanId = `${tempId}-general`;

    const newServer: Server = {
      id: tempId,
      name,
      icon: icon || null,
      banner: banner || null,
      categories: [{ id: defaultCatId, name: "Channels", collapsed: false }],
      channels: [{ id: defaultChanId, name: "general", type: "text", description: "General", categoryId: defaultCatId }],
      members: [user],
    };

    const currentJoined = get().joinedServerIds || [];
    set((state) => ({
      joinedServerIds: Array.from(new Set([...currentJoined, tempId])),
      servers: [...state.servers, newServer],
      activeServerId: tempId,
      activeChannelId: defaultChanId,
      isCreateServerModalOpen: false,
    }));

    try {
      const res = await fetch(`${API_URL}/api/servers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, icon, banner, creatorId: user.id, creatorName: user.name }),
      });
      if (res.ok) {
        const data = await res.json();
        // Update with real IDs
        const updatedJoined = (get().joinedServerIds || []).map(id => id === tempId ? data.id : id);
        set((state) => ({
          joinedServerIds: updatedJoined,
          servers: state.servers.map((s) =>
            s.id === tempId ? { ...s, id: data.id, banner: data.banner || s.banner, channels: s.channels.map((ch) => ({ ...ch, id: data.defaultChannelId || ch.id })) } : s
          ),
          activeServerId: data.id,
          activeChannelId: data.defaultChannelId || defaultChanId,
        }));
        await get().fetchDiscoverServers();
        if (user?.id) {
          get().fetchServers(user.id);
        }
      }
    } catch (e) {
      console.warn("createServer error:", e);
    }

    return newServer;
  },

  addServer: async (serverData) => {
    return get().createServer(serverData.name || "My Flub", serverData.icon || undefined, serverData.banner || undefined);
  },


  updateChannel: async (channelId, updates) => {
    set((state) => ({
      servers: state.servers.map((s) => ({
        ...s,
        channels: s.channels.map((ch) => ch.id === channelId ? { ...ch, ...updates } : ch)
      }))
    }));
    try {
      await fetch(`${API_URL}/api/channels/${channelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
    } catch (e) {}
  },
  deleteChannel: async (channelId) => {
    set((state) => ({
      servers: state.servers.map((s) => ({
        ...s,
        channels: s.channels.filter((ch) => ch.id !== channelId)
      })),
      activeChannelId: state.activeChannelId === channelId ? null : state.activeChannelId
    }));
    try {
      await fetch(`${API_URL}/api/channels/${channelId}`, { method: "DELETE" });
    } catch (e) {}
  },

  createChannel: async (serverId, name, type, categoryId) => {
    const server = get().servers.find((s) => s.id === serverId);
    if (!server) return;
    const catId = categoryId || server.categories[0]?.id || `${serverId}-c1`;
    const channelId = `ch-${Date.now()}`;
    const cleanName = name.trim().toLowerCase().replace(/\s+/g, "-");

    const newChan: Channel = { id: channelId, name: cleanName, type: type || "text", categoryId: catId, description: "" };
    set((s) => ({
      servers: s.servers.map((srv) => srv.id === serverId ? { ...srv, channels: [...srv.channels, newChan] } : srv),
      activeChannelId: channelId,
      isCreateChannelModalOpen: false,
      createChannelCategoryId: null,
    }));

    try {
      fetch(`${API_URL}/api/servers/${serverId}/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, type, categoryId: catId }),
      }).catch(() => {});
    } catch (e) {}
  },

  toggleMembersSidebar: () => set((state) => ({ isMembersSidebarOpen: !state.isMembersSidebarOpen })),

  toggleCategory: (categoryId) => {
    set((state) => ({
      servers: state.servers.map((s) =>
        s.id === state.activeServerId
          ? { ...s, categories: s.categories.map((c) => c.id === categoryId ? { ...c, collapsed: !c.collapsed } : c) }
          : s
      ),
    }));
  },

  setCreateServerModalOpen: (open) => set({ isCreateServerModalOpen: open }),
  setCreateChannelModalOpen: (open, categoryId) => set({ isCreateChannelModalOpen: open, createChannelCategoryId: categoryId || null }),
  setUserSettingsOpen: (open) => set({ isUserSettingsOpen: open }),
  isBookmarksModalOpen: false,
  setBookmarksModalOpen: (open) => set({ isBookmarksModalOpen: open }),
  setServerSettingsOpen: (open) => set({ isServerSettingsOpen: open }),
  setChannelSettingsOpen: (id) => set({ channelSettingsOpenId: id }),

  updateServer: async (serverId, updates) => {
    set((state) => ({ servers: state.servers.map((s) => s.id === serverId ? { ...s, ...updates } : s) }));
    try {
      await fetch(`${API_URL}/api/servers/${serverId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
    } catch (e) {}
  },

  deleteServer: async (serverId) => {
    set((state) => {
      const remaining = state.servers.filter((s) => s.id !== serverId);
      return {
        servers: remaining,
        activeServerId: remaining.length > 0 ? remaining[0].id : null,
        activeChannelId: null,
        isServerSettingsOpen: false,
  channelSettingsOpenId: null,
      };
    });
    try {
      await fetch(`${API_URL}/api/servers/${serverId}`, { method: "DELETE" });
    } catch (e) {}
  },

  createRole: async (serverId, name, color, permissions) => {
    try {
      await fetch(`${API_URL}/api/servers/${serverId}/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color, permissions })
      });
      get().fetchRoles(serverId);
    } catch (err) {}
  },
  updateRole: async (serverId, roleId, updates) => {
    // Optimistic update
    set((state) => ({
      servers: state.servers.map((s) => s.id === serverId ? {
        ...s,
        roles: (s.roles || []).map((r) => r.id === roleId ? { ...r, ...updates } : r)
      } : s)
    }));
    try {
      await fetch(`${API_URL}/api/servers/${serverId}/roles/${roleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      get().fetchRoles(serverId);
    } catch (err) {}
  },
  deleteRole: async (serverId, roleId) => {
    try {
      await fetch(`${API_URL}/api/servers/${serverId}/roles/${roleId}`, { method: "DELETE" });
      get().fetchRoles(serverId);
    } catch (err) {}
  },
  assignRole: async (serverId, userId, roleId) => {
    try {
      await fetch(`${API_URL}/api/servers/${serverId}/members/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleId })
      });
      get().fetchMembers(serverId);
    } catch (err) {}
  },

  fetchFollowers: async (userId) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/friends`);
      if (res.ok) {
        const data = await res.json();
        const pending = data.filter((r: any) => r.status === "pending");
        const accepted = data.filter((r: any) => r.status === "accepted");
        
        const mappedFollowers = accepted.map((r: any) => {
          const isFrom = r.from_user_id === userId;
          return {
            id: isFrom ? r.to_user_id : r.from_user_id,
            name: isFrom ? r.to_name : r.from_name,
            avatar: isFrom ? r.to_avatar : r.from_avatar,
            status: "online",
            mutualServers: 0,
            requestId: r.id
          };
        });

      // Removed legacy friends set
      }
    } catch (err) {}
  },
  sendFollowerRequest: async (fromUserId, toEmailOrUsername) => {
    const res = await fetch(`${API_URL}/api/friends/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromUserId, toEmailOrUsername })
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Failed to send request");
    }
    get().fetchFollowers(fromUserId);
  },
  acceptFollowerRequest: async (requestId) => {
    try {
      await fetch(`${API_URL}/api/friends/${requestId}/accept`, { method: "PATCH" });
      const user = get().currentUser;
      if (user.id !== "pending") get().fetchFollowers(user.id);
    } catch (err) {}
  },
  rejectFollowerRequest: async (requestId) => {
    try {
      await fetch(`${API_URL}/api/friends/${requestId}`, { method: "DELETE" });
      const user = get().currentUser;
      if (user.id !== "pending") get().fetchFollowers(user.id);
    } catch (err) {}
  },
  // DMs
  fetchDMs: async (userId) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/dms`);
      if (res.ok) {
        const dms = await res.json();
        set({ dms });
      }
    } catch (err) {}
  },
  openDM: async (friendId) => {
    const userId = get().currentUser.id;
    if (userId === "pending") return;
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/dms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: friendId })
      });
      if (res.ok) {
        const { id } = await res.json();
        get().fetchDMs(userId);
        set({ activeDmId: id, activeView: "dm", activeChannelId: id });
        get().fetchMessages(id);
      }
    } catch (err) {}
  },



  

  connectDmWebSocket: (dmId) => {
    const state = get();
    if (state.dmWs) { try { state.dmWs.close(); } catch (e) {} }
    try {
      const wsUrl = API_URL.replace("http://", "ws://").replace("https://", "wss://");
      const ws = new WebSocket(`${wsUrl}/ws/dm/${dmId}`);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "USER_TYPING") {
            const { userId, userName, userAvatar, isTyping } = msg;
            if (userId === get().currentUser.id) return;
            set((s) => {
              const currentTyping = s.typingUsers || [];
              if (isTyping) {
                if (!currentTyping.find(u => u.userId === userId)) {
                  return { typingUsers: [...currentTyping, { userId, userName, userAvatar }] };
                }
                return {};
              } else {
                return { typingUsers: currentTyping.filter(u => u.userId !== userId) };
              }
            });
            return;
          }
          if (msg.type === "MESSAGE_PIN") {
            set((s) => {
              const msgs = s.messages[dmId] || [];
              const updated = msgs.map(m => m.id === msg.messageId ? { ...m, is_pinned: msg.isPinned } : m);
              return { messages: { ...s.messages, [dmId]: updated } };
            });
            return;
          }
          if (msg.id && msg.content !== undefined) {
            const currentMsgs = get().messages[dmId] || [];
            if (!currentMsgs.find((m) => m.id === msg.id)) {
              set((s) => ({
                messages: { ...s.messages, [dmId]: [...(s.messages[dmId] || []), msg] },
              }));
            }
          }
        } catch (e) {}
      };
      set({ dmWs: ws });
    } catch (e) {}
  },

  // Courses
  fetchCourses: async (serverId) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/courses`);
      if (res.ok) {
        const data = await res.json();
        set({ courses: data || [] });
      }
    } catch (err) { set({ courses: [] }); }
  },

  setActiveCourseId: (id) => set({ activeCourseId: id }),

  fetchLectures: async (courseId) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        set({ lectures: data.lectures || [] });
      }
    } catch (err) { set({ lectures: [] }); }
  },

  setActiveLectureId: (id) => set({ activeLectureId: id }),

  deleteCourse: async (courseId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}`, { method: "DELETE" });
      if (res.ok) {
        set((state) => ({
          courses: state.courses.filter(c => c.id !== courseId),
          activeCourseId: state.activeCourseId === courseId ? null : state.activeCourseId,
          activeLectureId: null,
          editingCourseId: null,
        }));
      }
    } catch (e) {
      console.error("deleteCourse error:", e);
    }
  },

  updateCourse: async (courseId: string, updates: { title?: string; description?: string }) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        set((state) => ({
          courses: state.courses.map(c => c.id === courseId ? { ...c, ...updates } : c),
        }));
      }
    } catch (e) {}
  },

  fetchPlayables: async (courseId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}/playables`);
      if (res.ok) {
        const data = await res.json();
        set({ playables: data || [] });
      }
    } catch (e) {
      set({ playables: [] });
    }
  },

  createPlayable: async (courseId: string, data: Partial<CoursePlayable>) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}/playables`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        get().fetchPlayables(courseId);
      }
    } catch (e) {}
  },

  updatePlayable: async (courseId: string, playableId: string, updates: Partial<CoursePlayable>) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}/playables/${playableId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        get().fetchPlayables(courseId);
      }
    } catch (e) {}
  },

  deletePlayable: async (courseId: string, playableId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}/playables/${playableId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        set((state) => ({
          playables: state.playables.filter(p => p.id !== playableId),
          activePlayableId: state.activePlayableId === playableId ? null : state.activePlayableId,
        }));
      }
    } catch (e) {}
  },

  // Discussion rooms
  fetchDiscussionRooms: async (serverId) => {
    if (!serverId) return;
    try {
      const userId = get().currentUser?.id;
      const res = await fetch(`${API_URL}/api/servers/${serverId}/rooms?userId=${encodeURIComponent(userId || "")}`);
      if (res.ok) {
        const data = await res.json();
        const mapped = (data || []).map((r: any) => ({
          id: r.id,
          serverId: r.serverId || r.server_id,
          name: r.name,
          topic: r.topic || "",
          maxCapacity: r.maxCapacity || r.max_capacity || 10,
          currentCount: typeof r.currentCount === "number" ? r.currentCount : (typeof r.current_count === "number" ? r.current_count : 0),
          creatorId: r.creatorId || r.creator_id || "guest",
          isPrivate: !!(r.isPrivate ?? r.is_private),
          allowedMembers: r.allowedMembers || r.allowed_members || [],
          attachedRepo: r.attachedRepo || r.attached_repo || null,
          hasAccess: r.hasAccess !== undefined ? r.hasAccess : true,
        }));
        set({ discussionRooms: mapped });
      }
    } catch (err) { set({ discussionRooms: [] }); }
  },

  // GitHub Repositories Actions
  fetchGitHubRepos: async (serverId, roomId) => {
    if (!serverId) return;
    try {
      const url = `${API_URL}/api/servers/${serverId}/github/repos${roomId ? `?roomId=${encodeURIComponent(roomId)}` : ""}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        set({ githubRepos: data || [] });
        if (data && data.length > 0 && !get().activeGitHubRepo) {
          set({ activeGitHubRepo: data[0] });
        }
      }
    } catch (err) {
      console.warn("fetchGitHubRepos error:", err);
    }
  },

  createGitHubRepo: async (serverId, data) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/github/repos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          createdBy: get().currentUser?.id
        })
      });
      if (res.ok) {
        const newRepo = await res.json();
        set((s) => ({
          githubRepos: [newRepo, ...s.githubRepos],
          activeGitHubRepo: newRepo
        }));
        if (data.roomId) {
          get().fetchDiscussionRooms(serverId);
        }
        return newRepo;
      }
    } catch (err) {
      console.error("createGitHubRepo error:", err);
    }
    return null;
  },

  updateGitHubRepoPermissions: async (repoId, abstainedUsers, userPermissions = {}) => {
    try {
      const res = await fetch(`${API_URL}/api/github/repos/${repoId}/permissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ abstainedUsers, userPermissions })
      });
      if (res.ok) {
        set((s) => ({
          githubRepos: s.githubRepos.map(r => r.id === repoId ? { ...r, abstainedUsers, userPermissions } : r),
          activeGitHubRepo: s.activeGitHubRepo?.id === repoId ? { ...s.activeGitHubRepo, abstainedUsers, userPermissions } : s.activeGitHubRepo
        }));
        return true;
      }
    } catch (err) {
      console.error("updateGitHubRepoPermissions error:", err);
    }
    return false;
  },

  updateGitHubRepo: async (repoId, updates) => {
    try {
      const res = await fetch(`${API_URL}/api/github/repos/${repoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        set((s) => ({
          githubRepos: s.githubRepos.map(r => r.id === repoId ? { ...r, ...updates } : r),
          activeGitHubRepo: s.activeGitHubRepo?.id === repoId ? { ...s.activeGitHubRepo, ...updates } : s.activeGitHubRepo
        }));
        return true;
      }
    } catch (err) {
      console.error("updateGitHubRepo error:", err);
    }
    return false;
  },

  deleteGitHubRepo: async (repoId) => {
    try {
      const res = await fetch(`${API_URL}/api/github/repos/${repoId}`, { method: "DELETE" });
      if (res.ok) {
        set((s) => ({
          githubRepos: s.githubRepos.filter(r => r.id !== repoId),
          activeGitHubRepo: s.activeGitHubRepo?.id === repoId ? (s.githubRepos.find(r => r.id !== repoId) || null) : s.activeGitHubRepo
        }));
        return true;
      }
    } catch (err) {
      console.error("deleteGitHubRepo error:", err);
    }
    return false;
  },

  setActiveGitHubRepo: (repo) => set({ activeGitHubRepo: repo }),

  connectGitHub: async (token: string) => {
    const cleanToken = token.trim();
    if (!cleanToken) return { success: false, error: "Please enter a valid GitHub Personal Access Token." };
    set({ isGitHubConnecting: true });
    try {
      const res = await fetch("https://api.github.com/user", {
        headers: {
          "Authorization": `Bearer ${cleanToken}`,
          "Accept": "application/vnd.github+json"
        }
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.message || `GitHub error HTTP ${res.status}`);
      }
      const data: any = await res.json();
      const user: GitHubUser = {
        login: data.login,
        id: data.id,
        name: data.name || data.login,
        avatar_url: data.avatar_url,
        html_url: data.html_url,
        public_repos: data.public_repos || 0
      };
      if (typeof window !== "undefined") {
        localStorage.setItem("flub_github_token", cleanToken);
        localStorage.setItem("flub_github_user", JSON.stringify(user));
      }
      set({ githubToken: cleanToken, githubUser: user, isGitHubConnecting: false });
      await get().fetchUserGitHubRepos();
      return { success: true, user };
    } catch (err: any) {
      set({ isGitHubConnecting: false });
      return { success: false, error: err.message || "Failed to authenticate with GitHub" };
    }
  },

  disconnectGitHub: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("flub_github_token");
      localStorage.removeItem("flub_github_user");
    }
    set({ githubToken: null, githubUser: null, githubUserRepos: [] });
  },

  fetchUserGitHubRepos: async () => {
    const token = get().githubToken;
    if (!token) return;
    try {
      const res = await fetch("https://api.github.com/user/repos?sort=updated&per_page=100&type=all", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/vnd.github+json"
        }
      });
      if (!res.ok) return;
      const data: any = await res.json();
      if (Array.isArray(data)) {
        const repos: GitHubUserRepo[] = data.map((r: any) => ({
          id: r.id,
          name: r.name,
          full_name: r.full_name,
          private: !!r.private,
          default_branch: r.default_branch || "main",
          description: r.description || "",
          html_url: r.html_url,
          stargazers_count: r.stargazers_count || 0
        }));
        set({ githubUserRepos: repos });
      }
    } catch (err) {
      console.warn("fetchUserGitHubRepos error:", err);
    }
  },

  fetchLinearIntegration: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/config`);
      if (res.ok) {
        const data = await res.json();
        set({ linearIntegration: data });
      } else {
        set({ linearIntegration: { connected: false, syncStatus: "synced" } });
      }
    } catch (err) {
      console.warn("fetchLinearIntegration error:", err);
      set({ linearIntegration: { connected: false, syncStatus: "synced" } });
    }
  },

  connectLinearOAuth: async (serverId: string, code: string, redirectUri: string) => {
    try {
      const user = get().currentUser;
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/oauth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, redirectUri, userId: user?.id })
      });
      if (res.ok) {
        await get().fetchLinearIntegration(serverId);
        await get().fetchLinearIssues(serverId);
        await get().fetchLinearLogs(serverId);
        return true;
      }
    } catch (err) {
      console.error("connectLinearOAuth error:", err);
    }
    return false;
  },

  connectLinearApiKey: async (serverId: string, apiKey: string, teamId?: string) => {
    try {
      const user = get().currentUser;
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/api-key`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, teamId, userId: user?.id })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await get().fetchLinearIntegration(serverId);
        await get().fetchLinearIssues(serverId);
        await get().fetchLinearLogs(serverId);
        return true;
      }
      throw new Error(data.error || "Failed to connect with provided Linear API key");
    } catch (err: any) {
      console.error("connectLinearApiKey error:", err);
      throw err;
    }
  },

  disconnectLinear: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/disconnect`, { method: "DELETE" });
      if (res.ok) {
        set({ linearIntegration: { connected: false, syncStatus: "synced" }, linearIssues: [], linearSyncLogs: [] });
        return true;
      }
    } catch (err) {
      console.error("disconnectLinear error:", err);
    }
    return false;
  },

  updateLinearConfig: async (serverId: string, updates: { teamId: string; teamName: string; teamKey: string }) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/config`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        await get().fetchLinearIntegration(serverId);
        await get().fetchLinearIssues(serverId);
        return true;
      }
    } catch (err) {
      console.error("updateLinearConfig error:", err);
    }
    return false;
  },

  fetchLinearIssues: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/issues`);
      if (res.ok) {
        const data = await res.json();
        const issues = data.issues || [];
        set({ linearIssues: issues });
        return issues;
      }
    } catch (err) {
      console.warn("fetchLinearIssues error:", err);
    }
    return [];
  },

  createLinearIssue: async (serverId: string, data: { title: string; description?: string; priority?: number; stateId?: string; taskId?: string }) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/issues`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const result = await res.json();
        if (result.issue) {
          set((s) => ({ linearIssues: [result.issue, ...s.linearIssues] }));
          get().fetchLinearLogs(serverId);
          if (data.taskId) {
            get().fetchKanbanTasks(serverId);
          }
          return result.issue;
        }
      }
    } catch (err) {
      console.error("createLinearIssue error:", err);
    }
    return null;
  },

  updateLinearIssueState: async (serverId: string, issueId: string, stateId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/issues/${issueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stateId })
      });
      if (res.ok) {
        get().fetchLinearIssues(serverId);
        get().fetchLinearLogs(serverId);
        return true;
      }
    } catch (err) {
      console.error("updateLinearIssueState error:", err);
    }
    return false;
  },

  syncLinearKanban: async (serverId: string, direction = "both") => {
    set({ isLinearSyncing: true });
    try {
      const user = get().currentUser;
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/sync-kanban`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction, userId: user?.id })
      });
      const data = await res.json();
      await get().fetchKanbanTasks(serverId);
      await get().fetchLinearIssues(serverId);
      await get().fetchLinearLogs(serverId);
      await get().fetchLinearIntegration(serverId);
      set({ isLinearSyncing: false });
      return {
        success: res.ok,
        pulledCount: data.pulledCount || 0,
        pushedCount: data.pushedCount || 0,
        errors: data.errors || []
      };
    } catch (err: any) {
      set({ isLinearSyncing: false });
      return { success: false, pulledCount: 0, pushedCount: 0, errors: [err.message] };
    }
  },

  fetchLinearLogs: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/logs`);
      if (res.ok) {
        const data = await res.json();
        const logs = data.logs || [];
        set({ linearSyncLogs: logs });
        return logs;
      }
    } catch (err) {
      console.warn("fetchLinearLogs error:", err);
    }
    return [];
  },

  retryLinearSync: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/linear/retry-sync`, { method: "POST" });
      if (res.ok) {
        await get().syncLinearKanban(serverId);
        return true;
      }
    } catch (err) {
      console.error("retryLinearSync error:", err);
    }
    return false;
  },

  fetchNotionIntegration: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/config`);
      if (res.ok) {
        const data = await res.json();
        set({ notionIntegration: data });
        if (data.connected) {
          get().fetchNotionDatabases(serverId);
        }
      } else {
        set({ notionIntegration: { connected: false, syncStatus: "synced" } });
      }
    } catch (err) {
      console.warn("fetchNotionIntegration error:", err);
      set({ notionIntegration: { connected: false, syncStatus: "synced" } });
    }
  },

  connectNotionApiKey: async (serverId: string, apiKey: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/api-key`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey })
      });
      if (res.ok) {
        await get().fetchNotionIntegration(serverId);
        await get().fetchNotionDatabases(serverId);
        await get().fetchNotionLogs(serverId);
        return true;
      }
    } catch (err) {
      console.error("connectNotionApiKey error:", err);
    }
    return false;
  },

  disconnectNotion: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/disconnect`, { method: "DELETE" });
      if (res.ok) {
        set({ notionIntegration: { connected: false, syncStatus: "synced" }, notionDatabases: [], notionPages: [], notionSyncLogs: [] });
        return true;
      }
    } catch (err) {
      console.error("disconnectNotion error:", err);
    }
    return false;
  },

  updateNotionConfig: async (serverId: string, updates: { databaseId: string; databaseName: string }) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/config`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        await get().fetchNotionIntegration(serverId);
        return true;
      }
    } catch (err) {
      console.error("updateNotionConfig error:", err);
    }
    return false;
  },

  searchNotion: async (serverId: string, query = "") => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/search?query=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        const items = data.items || [];
        set({ notionPages: items });
        return items;
      }
    } catch (err) {
      console.warn("searchNotion error:", err);
    }
    return [];
  },

  fetchNotionDatabases: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/databases`);
      if (res.ok) {
        const data = await res.json();
        const databases = data.databases || [];
        set({ notionDatabases: databases });
        return databases;
      }
    } catch (err) {
      console.warn("fetchNotionDatabases error:", err);
    }
    return [];
  },

  syncNotionKanban: async (serverId: string, direction = "both", databaseId?: string) => {
    set({ isNotionSyncing: true });
    try {
      const user = get().currentUser;
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/sync-kanban`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction, databaseId, userId: user?.id })
      });
      const data = await res.json();
      await get().fetchKanbanTasks(serverId);
      await get().fetchNotionLogs(serverId);
      await get().fetchNotionIntegration(serverId);
      set({ isNotionSyncing: false });
      return {
        success: res.ok,
        pulledCount: data.pulledCount || 0,
        pushedCount: data.pushedCount || 0,
        errors: data.errors || []
      };
    } catch (err: any) {
      set({ isNotionSyncing: false });
      return { success: false, pulledCount: 0, pushedCount: 0, errors: [err.message] };
    }
  },

  fetchNotionLogs: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/logs`);
      if (res.ok) {
        const data = await res.json();
        const logs = data.logs || [];
        set({ notionSyncLogs: logs });
        return logs;
      }
    } catch (err) {
      console.warn("fetchNotionLogs error:", err);
    }
    return [];
  },

  retryNotionSync: async (serverId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/notion/retry-sync`, { method: "POST" });
      if (res.ok) {
        await get().syncNotionKanban(serverId);
        return true;
      }
    } catch (err) {
      console.error("retryNotionSync error:", err);
    }
    return false;
  },

  setActiveRoomId: (id) => {
    const prevRoomId = get().activeRoomId;
    if (prevRoomId && prevRoomId !== id) {
      get().disconnectRoomWebSocket();
    }
    set((state) => ({
      activeRoomId: id,
      discussionRooms: id 
        ? state.discussionRooms.map(r => r.id === id ? { ...r, currentCount: Math.max(1, r.currentCount || 1) } : r)
        : state.discussionRooms
    }));
    if (id) {
      get().fetchRoomMessages(id);
      get().connectRoomWebSocket(id);
    } else {
      get().disconnectRoomWebSocket();
      const serverId = get().activeServerId;
      if (serverId) {
        get().fetchDiscussionRooms(serverId);
      }
    }
  },

  fetchRoomMessages: async (roomId) => {
    if (!roomId) return;
    try {
      const res = await fetch(`${API_URL}/api/rooms/${roomId}/messages`, { cache: "no-store" });
      if (res.ok) {
        const msgs = await res.json();
        const currentReplies = get().messageReplies || {};
        const newReplies: Record<string, string> = { ...currentReplies };
        const newReactionsMap: Record<string, Reaction[]> = { ...(get().messageReactions || {}) };
        const deletedIds = get().deletedMessageIds || [];

        const formatted: Message[] = (msgs || [])
          .filter((m: any) => !deletedIds.includes(m.id))
          .map((m: any) => {
            let replyId = m.reply_to_id || m.replyToId || currentReplies[m.id];
            let cleanContent = m.content || "";

            const match = cleanContent.match(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/);
            if (match) {
              replyId = match[1];
              cleanContent = cleanContent.replace(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/, "");
            }

            const editedMap = get().editedMessages || {};
            let isEdited = m.edited === 1 || m.edited === true;
            if (editedMap[m.id] !== undefined) {
              cleanContent = editedMap[m.id];
              isEdited = true;
            }

            if (replyId) {
              newReplies[m.id] = replyId;
            }

            let dbReactions: Reaction[] = [];
            if (m.reactions) {
              dbReactions = typeof m.reactions === "string" ? JSON.parse(m.reactions) : m.reactions;
            }
            const localReactions = newReactionsMap[m.id];
            let combinedReactions: Reaction[] = dbReactions;
            if (localReactions && localReactions.length > 0) {
              const reactionMap = new Map<string, Reaction>();
              dbReactions.forEach(r => reactionMap.set(`${r.emoji}:${r.userId}`, r));
              localReactions.forEach(r => reactionMap.set(`${r.emoji}:${r.userId}`, r));
              combinedReactions = Array.from(reactionMap.values());
            }
            if (combinedReactions.length > 0) {
              newReactionsMap[m.id] = combinedReactions;
            }

            return {
              id: m.id,
              userId: m.user_id || m.userId || "user",
              userName: m.user_name || m.userName || "User",
              userAvatar: m.user_avatar || m.userAvatar || "",
              content: cleanContent,
              timestamp: new Date(m.timestamp || Date.now()),
              channelId: roomId,
              attachments: m.attachments ? (typeof m.attachments === "string" ? JSON.parse(m.attachments) : m.attachments) : undefined,
              is_pinned: m.is_pinned === 1 || m.is_pinned === true,
              edited: isEdited,
              reply_to_id: replyId || undefined,
              reactions: combinedReactions,
            };
          });

        set({ messageReplies: newReplies, messageReactions: newReactionsMap });

        const currentMsgs = get().roomMessages[roomId] || [];
        const pendingOptimistic = currentMsgs.filter(m =>
          typeof m.id === "string" && (m.id.startsWith("rm-") || m.id.startsWith("temp-")) &&
          (Date.now() - new Date(m.timestamp).getTime() < 5000) &&
          !formatted.some(f => f.content === m.content && f.userId === m.userId)
        );

        set((state) => ({
          roomMessages: { ...state.roomMessages, [roomId]: [...formatted, ...pendingOptimistic] }
        }));
      }
    } catch (e) {}
  },

  disconnectRoomWebSocket: () => {
    const ws = get().roomWs;
    if (ws) {
      try { ws.close(); } catch (e) {}
    }
    set({ roomWs: null });
  },

  connectRoomWebSocket: (roomId) => {
    const state = get();
    if (state.roomWs) { try { state.roomWs.close(); } catch (e) {} }
    try {
      const user = state.currentUser;
      const peerId = Math.random().toString(36).slice(2, 12);
      const wsUrl = API_URL.replace("http://", "ws://").replace("https://", "wss://");
      const ws = new WebSocket(`${wsUrl}/ws/room/${roomId}?userId=${encodeURIComponent(user.id)}&userName=${encodeURIComponent(user.name)}&peerId=${peerId}`);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === "room-state") {
            const count = typeof msg.currentCount === "number" ? msg.currentCount : (msg.participants ? msg.participants.length + 1 : 1);
            set((s) => ({
              discussionRooms: s.discussionRooms.map(r => r.id === roomId ? { ...r, currentCount: count } : r)
            }));
            return;
          }

          if (msg.type === "peer-joined") {
            const count = typeof msg.currentCount === "number" ? msg.currentCount : undefined;
            set((s) => ({
              discussionRooms: s.discussionRooms.map(r => r.id === roomId ? { ...r, currentCount: count !== undefined ? count : ((r.currentCount || 0) + 1) } : r)
            }));
            return;
          }

          if (msg.type === "peer-left") {
            const count = typeof msg.currentCount === "number" ? msg.currentCount : undefined;
            set((s) => ({
              discussionRooms: s.discussionRooms.map(r => r.id === roomId ? { ...r, currentCount: count !== undefined ? Math.max(1, count) : Math.max(1, ((r.currentCount || 1) - 1)) } : r)
            }));
            return;
          }

          if (msg.type === "MESSAGE_EDIT") {
            const chId = msg.channelId || roomId;
            const mId = msg.messageId;
            const newContent = msg.content;
            const currentEdits = get().editedMessages || {};
            set((s) => ({
              editedMessages: { ...currentEdits, [mId]: newContent },
              roomMessages: {
                ...s.roomMessages,
                [chId]: (s.roomMessages[chId] || []).map((m) =>
                  m.id === mId ? { ...m, content: newContent, edited: true } : m
                ),
              },
            }));
            return;
          }

          if (msg.type === "MESSAGE_DELETE") {
            const chId = msg.channelId || roomId;
            const mId = msg.messageId;
            const deleted = get().deletedMessageIds || [];
            set((s) => ({
              deletedMessageIds: Array.from(new Set([...deleted, mId])),
              roomMessages: {
                ...s.roomMessages,
                [chId]: (s.roomMessages[chId] || []).filter((m) => m.id !== mId),
              },
            }));
            return;
          }

          if (msg.type === "MESSAGE_PIN") {
            const chId = msg.channelId || roomId;
            set((s) => {
              const roomMsgs = s.roomMessages[chId] || [];
              const updatedRooms = roomMsgs.map(m => m.id === msg.messageId ? { ...m, is_pinned: msg.isPinned } : m);
              return { 
                roomMessages: { ...s.roomMessages, [chId]: updatedRooms }
              };
            });
            return;
          }
          
          if (msg.type === "REACTION_ADD" || msg.type === "REACTION_REMOVE") {
            const chId = msg.channelId || roomId;
            const messageId = msg.messageId;
            set((s) => {
              const currentMap = s.messageReactions || {};
              const currentList = currentMap[messageId] || [];
              let updatedList: Reaction[];
              if (msg.type === "REACTION_ADD") {
                if (!currentList.find(r => r.userId === msg.userId && r.emoji === msg.emoji)) {
                  updatedList = [...currentList, { emoji: msg.emoji, userId: msg.userId, userName: msg.userName || "User" }];
                } else {
                  updatedList = currentList;
                }
              } else {
                updatedList = currentList.filter(r => !(r.userId === msg.userId && r.emoji === msg.emoji));
              }

              const roomMsgs = s.roomMessages[chId] || [];
              const updatedRoomMsgs = roomMsgs.map(m => m.id === messageId ? { ...m, reactions: updatedList } : m);

              return {
                messageReactions: { ...currentMap, [messageId]: updatedList },
                roomMessages: { ...s.roomMessages, [chId]: updatedRoomMsgs },
              };
            });
            return;
          }

          if (msg.id && msg.content !== undefined) {
            const deleted = get().deletedMessageIds || [];
            if (deleted.includes(msg.id)) return;

            let replyId = msg.reply_to_id || msg.replyToId;
            let cleanContent = msg.content;
            const match = cleanContent.match(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/);
            if (match) {
              replyId = match[1];
              cleanContent = cleanContent.replace(/<!--reply_to:([a-zA-Z0-9_.-]+)-->/, "");
            }
            if (replyId) {
              set((s) => ({ messageReplies: { ...s.messageReplies, [msg.id]: replyId } }));
            }

            const currentMsgs = get().roomMessages[roomId] || [];
            if (!currentMsgs.find((m) => m.id === msg.id)) {
              set((s) => ({
                roomMessages: {
                  ...s.roomMessages,
                  [roomId]: [...(s.roomMessages[roomId] || []), {
                    ...msg,
                    userAvatar: msg.userAvatar || msg.user_avatar || "",
                    content: cleanContent,
                    reply_to_id: replyId,
                    reactions: msg.reactions || [],
                    timestamp: new Date(msg.timestamp || Date.now()),
                  }],
                },
              }));
            }
          }
        } catch (e) {}
      };
      set({ roomWs: ws });
    } catch (e) {}
  },

  sendRoomMessage: async (roomId, content, replyToId) => {
    const cleanContent = content.trim();
    if (!cleanContent) return;
    const user = get().currentUser;
    const tempId = `rm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (replyToId) {
      set((s) => ({ messageReplies: { ...s.messageReplies, [tempId]: replyToId } }));
    }

    const payloadContent = replyToId ? `${cleanContent}<!--reply_to:${replyToId}-->` : cleanContent;

    const newMsg: Message = {
      id: tempId,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      content: cleanContent,
      timestamp: new Date(),
      channelId: roomId,
      reply_to_id: replyToId,
    };

    // 1. Optimistic update
    set((state) => ({
      roomMessages: { ...state.roomMessages, [roomId]: [...(state.roomMessages[roomId] || []), newMsg] },
    }));

    // 2. Broadcast via WebSocket
    const ws = get().roomWs;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({
          ...newMsg,
          content: payloadContent,
        }));
      } catch (e) {}
    }

    // 3. Persist to database
    try {
      const res = await fetch(`${API_URL}/api/rooms/${roomId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: tempId,
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
          content: payloadContent,
          replyToId,
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved && saved.id && saved.id !== tempId) {
          set((state) => ({
            roomMessages: {
              ...state.roomMessages,
              [roomId]: (state.roomMessages[roomId] || []).map(m => m.id === tempId ? { ...m, id: saved.id } : m),
            },
          }));
        }
      }
    } catch (e) {}
  },

  deleteDiscussionRoom: async (serverId, roomId) => {
    set((s) => ({
      discussionRooms: s.discussionRooms.filter(r => r.id !== roomId),
      activeRoomId: s.activeRoomId === roomId ? null : s.activeRoomId,
    }));
    try {
      await Promise.any([
        fetch(`${API_URL}/api/rooms/${roomId}`, { method: "DELETE" }),
        fetch(`${API_URL}/api/servers/${serverId}/rooms/${roomId}`, { method: "DELETE" }),
      ]);
    } catch (e) {}
  },

  deleteVoiceRoom: async (serverId, roomId) => {
    set((s) => ({
      voiceRooms: s.voiceRooms.filter(r => r.id !== roomId),
      activeRoomId: s.activeRoomId === roomId ? null : s.activeRoomId,
    }));
    try {
      await Promise.any([
        fetch(`${API_URL}/api/voice-rooms/${roomId}`, { method: "DELETE" }),
        fetch(`${API_URL}/api/servers/${serverId}/voice-rooms/${roomId}`, { method: "DELETE" }),
      ]);
    } catch (e) {}
  },

  // Voice rooms
  
  connectVoiceRoomWebSocket: (roomId) => {
    const state = get();
    if (state.voiceRoomWs) { try { state.voiceRoomWs.close(); } catch (e) {} }
    
    const user = get().currentUser;
    const wsUrl = API_URL.replace('http://', 'ws://').replace('https://', 'wss://');
    const peerId = Math.random().toString(36).slice(2, 12);
    set({ localPeerId: peerId });
    const ws = new WebSocket(`${wsUrl}/ws/room/${roomId}?userId=${user.id}&userName=${encodeURIComponent(user.name)}&peerId=${peerId}`);
    
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'room-state') {
          const count = typeof msg.currentCount === "number" ? msg.currentCount : (msg.participants ? msg.participants.length + 1 : 1);
          set((s) => ({
            voiceRoomParticipants: msg.participants || [],
            voiceRooms: s.voiceRooms.map(r => r.id === roomId ? { ...r, participants: new Array(count).fill("participant") } : r)
          }));
        } else if (msg.type === 'peer-joined') {
          const current = get().voiceRoomParticipants;
          const nextParticipants = current.find(p => p.peerId === msg.peerId) ? current : [...current, msg];
          const count = typeof msg.currentCount === "number" ? msg.currentCount : nextParticipants.length + 1;
          set((s) => ({
            voiceRoomParticipants: nextParticipants,
            voiceRooms: s.voiceRooms.map(r => r.id === roomId ? { ...r, participants: new Array(count).fill("participant") } : r)
          }));
        } else if (msg.type === 'peer-left') {
          const nextParticipants = get().voiceRoomParticipants.filter(p => p.peerId !== msg.peerId);
          const count = typeof msg.currentCount === "number" ? msg.currentCount : Math.max(0, nextParticipants.length);
          set((s) => ({
            voiceRoomParticipants: nextParticipants,
            voiceRooms: s.voiceRooms.map(r => r.id === roomId ? { ...r, participants: new Array(count).fill("participant") } : r)
          }));
        } else if (['offer', 'answer', 'ice-candidate'].includes(msg.type)) {
          window.dispatchEvent(new CustomEvent('voice-signaling', { detail: msg }));
        }
      } catch (e) {}
    };
    
    ws.onopen = () => {
      set({ voiceRoomWs: ws, voiceRoomParticipants: [] });
    };
  },

  sendVoiceSignaling: (message) => {
    const ws = get().voiceRoomWs;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  },

  disconnectVoiceRoom: () => {
    const ws = get().voiceRoomWs;
    if (ws) {
      try { ws.close(); } catch (e) {}
    }
    set({ voiceRoomWs: null, voiceRoomParticipants: [], activeRoomId: null });
  },

  fetchVoiceRooms: async (serverId) => {
    try {
      const res = await fetch(`${API_URL}/api/servers/${serverId}/voice-rooms`);
      if (res.ok) {
        const data = await res.json();
        set({ voiceRooms: data || [] });
      }
    } catch (err) { set({ voiceRooms: [] }); }
  },
  fetchFollowing: async (userId) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/following`);
      if (res.ok) set({ following: await res.json() });
    } catch (e) {}
  },
  fetchDiscoverUsers: async (query = "") => {
    try {
      const url = query ? `${API_URL}/api/users?q=${encodeURIComponent(query)}` : `${API_URL}/api/users`;
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        set({ discoverUsers: data });
      }
    } catch (e) {}
  },
  followUser: async (userId, targetId) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/follow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetId }),
      });
      if (res.ok) {
        await get().fetchFollowing(userId);
        await get().fetchDiscoverUsers();
      }
    } catch (e) {}
  },
  unfollowUser: async (userId, targetId) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/follow/${targetId}`, { method: "DELETE" });
      if (res.ok) {
        await get().fetchFollowing(userId);
        await get().fetchDiscoverUsers();
      }
    } catch (e) {}
  },
  fetchFollowRequests: async (userId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/follow-requests`);
      if (res.ok) {
        set({ followRequests: await res.json() });
      }
    } catch (e) {}
  },
  acceptFollowRequest: async (userId: string, requesterId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/follow-requests/${requesterId}/accept`, { method: "POST" });
      if (res.ok) {
        await get().fetchFollowRequests(userId);
        await get().fetchFollowers(userId);
        await get().fetchDiscoverUsers();
      }
    } catch (e) {}
  },
  rejectFollowRequest: async (userId: string, requesterId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${userId}/follow-requests/${requesterId}/reject`, { method: "POST" });
      if (res.ok) {
        await get().fetchFollowRequests(userId);
      }
    } catch (e) {}
  },
    }),
    {
      name: 'flub-app-storage',
      partialize: (state) => ({ 
        currentUser: state.currentUser,
        activeServerId: state.activeServerId,
        activeChannelId: state.activeChannelId,
        activeView: state.activeView,
        activeRoomId: state.activeRoomId,
        activeDmId: state.activeDmId,
        activeCourseId: state.activeCourseId,
        bookmarkedMessages: state.bookmarkedMessages,
        joinedServerIds: state.joinedServerIds,
        activeThreadId: state.activeThreadId,
        messageReplies: state.messageReplies,
        deletedMessageIds: state.deletedMessageIds,
        editedMessages: state.editedMessages,
        messageReactions: state.messageReactions,
        kanbanTasks: state.kanbanTasks,
        replyDrafts: state.replyDrafts,
      }),
    }
  )
);
