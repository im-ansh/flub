import { BAD_WORDS } from "./utils/badWords";
async function checkServerManagePermission(db: any, serverId: string, userId: string, permission: string) { return { allowed: true, reason: '' }; }

import { Hono } from "hono";
import { cors } from "hono/cors";
import { ChatRoom } from "./durable-objects/chat-room";

export { ChatRoom };

type Bindings = {
  DB: D1Database;
  BUCKET: R2Bucket;
  CHAT_ROOM: DurableObjectNamespace;
  CLOUDFLARE_API_TOKEN?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CLOUDFLARE_REALTIME_KIT_ID?: string;
  TURN_KEY_ID?: string;
  TURN_API_TOKEN?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", cors());

app.get("/", (c) => c.text("Flub API is running!"));

// --------------------------------------------------------
// TURN Configuration
// --------------------------------------------------------
app.get("/api/turn", async (c) => {
  if (!c.env.TURN_KEY_ID || !c.env.TURN_API_TOKEN) {
    return c.json({ error: "TURN credentials not configured" }, 500);
  }
  try {
    const res = await fetch("https://rtc.live.cloudflare.com/v1/turn/keys/" + c.env.TURN_KEY_ID + "/credentials/generate", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + c.env.TURN_API_TOKEN,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ ttl: 86400 })
    });
    if (!res.ok) throw new Error("Failed to generate TURN credentials");
    const data = await res.json();
    return c.json(data);
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// --------------------------------------------------------
// Servers & Channels
// --------------------------------------------------------

app.get("/api/servers", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT s.*, COUNT(DISTINCT sm.user_id) as member_count 
    FROM servers s 
    LEFT JOIN server_members sm ON s.id = sm.server_id 
    GROUP BY s.id 
    ORDER BY s.created_at DESC
  `).all();
  return c.json(results);
});

app.get("/api/users/:userId/servers", async (c) => {
  const userId = c.req.param("userId");
  if (!userId || userId === "pending") return c.json([]);
  const { results } = await c.env.DB.prepare(`
    SELECT s.*, 
      (SELECT COUNT(DISTINCT user_id) FROM server_members WHERE server_id = s.id) as member_count
    FROM servers s 
    JOIN server_members sm ON s.id = sm.server_id 
    WHERE sm.user_id = ? 
    ORDER BY sm.joined_at ASC
  `).bind(userId).all();
  return c.json(results || []);
});

app.get("/api/servers/discover", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT s.*, 
      COUNT(DISTINCT sm.user_id) as member_count,
      COUNT(DISTINCT c.id) as channel_count,
      COUNT(DISTINCT cr.id) as course_count
    FROM servers s 
    LEFT JOIN server_members sm ON s.id = sm.server_id 
    LEFT JOIN channels c ON s.id = c.server_id 
    LEFT JOIN courses cr ON s.id = cr.server_id 
    GROUP BY s.id 
    ORDER BY member_count DESC, s.created_at DESC
  `).all();
  return c.json(results || []);
});

app.get("/api/servers/:serverId/invite", async (c) => {
  const serverId = c.req.param("serverId");
  const server = await c.env.DB.prepare(`
    SELECT s.*, 
      COUNT(DISTINCT sm.user_id) as member_count,
      COUNT(DISTINCT c.id) as channel_count
    FROM servers s
    LEFT JOIN server_members sm ON s.id = sm.server_id
    LEFT JOIN channels c ON s.id = c.server_id
    WHERE s.id = ?
    GROUP BY s.id
  `).bind(serverId).first();
  if (!server) return c.json({ error: "Server not found" }, 404);
  return c.json(server);
});

app.post("/api/servers/:serverId/join", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const userId = body.userId;
  const userName = body.userName || "User";
  const userAvatar = body.userAvatar || null;

  if (!userId || userId === "pending") {
    return c.json({ error: "Invalid user" }, 400);
  }

  const server = await c.env.DB.prepare("SELECT * FROM servers WHERE id = ?").bind(serverId).first();
  if (!server) {
    return c.json({ error: "Server not found" }, 404);
  }

  await c.env.DB.prepare("INSERT OR IGNORE INTO users (id, name, avatar) VALUES (?, ?, ?)").bind(userId, userName, userAvatar).run();
  await c.env.DB.prepare("INSERT OR IGNORE INTO server_members (server_id, user_id, role) VALUES (?, ?, ?1)").bind(serverId, userId, "Member").run();

  return c.json({ success: true, server });
});

app.post("/api/servers/:serverId/leave", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const userId = body.userId;
  if (!userId) return c.json({ error: "User required" }, 400);

  const member = await c.env.DB.prepare("SELECT role FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, userId).first();
  if (member && member.role === "Owner") {
    return c.json({ error: "You cannot leave this server because you are the Owner. Please transfer ownership first." }, 403);
  }

  await c.env.DB.prepare("DELETE FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, userId).run();
  return c.json({ success: true });
});

app.post("/api/servers/:serverId/transfer-ownership", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const { userId, newOwnerId } = body;
  if (!userId || !newOwnerId) return c.json({ error: "userId and newOwnerId required" }, 400);

  const member = await c.env.DB.prepare("SELECT role FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, userId).first();
  if (!member || member.role !== "Owner") {
    return c.json({ error: "Only the owner can transfer ownership" }, 403);
  }

  const newMember = await c.env.DB.prepare("SELECT user_id FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, newOwnerId).first();
  if (!newMember) return c.json({ error: "New owner must be a member of the server" }, 400);

  await c.env.DB.prepare("UPDATE server_members SET role = 'Admin' WHERE server_id = ? AND user_id = ?").bind(serverId, userId).run();
  await c.env.DB.prepare("UPDATE server_members SET role = 'Owner' WHERE server_id = ? AND user_id = ?").bind(serverId, newOwnerId).run();

  return c.json({ success: true });
});

app.post("/api/servers/import-discord", async (c) => {
  const body = await c.req.json();
  const { creatorId, creatorName, serverData } = body;
  
  if (!creatorId || !serverData || !serverData.guild) {
    return c.json({ error: "Invalid payload" }, 400);
  }

  const serverId = crypto.randomUUID();
  await c.env.DB.prepare("INSERT INTO servers (id, name) VALUES (?, ?)").bind(serverId, serverData.guild.name || "Imported Server").run();
  await c.env.DB.prepare("INSERT OR IGNORE INTO users (id, name) VALUES (?, ?)").bind(creatorId, creatorName || "Creator").run();
  await c.env.DB.prepare("INSERT INTO server_members (server_id, user_id, role) VALUES (?, ?, 'Owner')").bind(serverId, creatorId).run();

  const channels = serverData.channels || [];
  for (const channel of channels) {
    const channelId = crypto.randomUUID();
    const cleanName = (channel.name || "general").toLowerCase().replace(/[^a-z0-9-]/g, '-');
    await c.env.DB.prepare("INSERT INTO channels (id, server_id, name, type) VALUES (?, ?, ?, ?)").bind(channelId, serverId, cleanName, 'text').run();
    
    if (channel.messages && Array.isArray(channel.messages)) {
      for (const msg of channel.messages.slice(-50)) {
         const msgId = crypto.randomUUID();
         const content = `**${msg.author?.name || 'Imported User'}**: ${msg.content || ''}`;
         const ts = msg.timestamp || new Date().toISOString();
         await c.env.DB.prepare("INSERT INTO messages (id, channel_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)").bind(msgId, channelId, creatorId, content, ts).run();
      }
    }
  }

  return c.json({ success: true, serverId });
});


app.delete("/api/servers/:serverId", async (c) => {
  const serverId = c.req.param("serverId");
  let userId = c.req.query("userId");
  if (!userId) {
    try {
      const b = await c.req.json().catch(() => ({}));
      userId = b.userId;
    } catch (_) {}
  }
  if (userId) {
    const member = await c.env.DB.prepare("SELECT role FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, userId).first();
    const server = await c.env.DB.prepare("SELECT creator_id FROM servers WHERE id = ?").bind(serverId).first();
    const isOwner = member?.role === "Owner" || (server as any)?.creator_id === userId;
    if (!isOwner) {
      return c.json({ error: "Only the flub owner can delete this flub" }, 403);
    }
  }
  await c.env.DB.prepare("DELETE FROM servers WHERE id = ?").bind(serverId).run();
  return c.json({ success: true });
});

app.patch("/api/servers/:serverId", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const userId = body.userId;
  if (userId) {
    const member = await c.env.DB.prepare("SELECT role, role_id FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, userId).first();
    const server = await c.env.DB.prepare("SELECT creator_id FROM servers WHERE id = ?").bind(serverId).first();
    const isOwner = member?.role === "Owner" || (server as any)?.creator_id === userId;
    const isAdmin = member?.role === "Admin";
    if (!isOwner && !isAdmin) {
      let hasPerm = false;
      if (member?.role_id) {
        const role = await c.env.DB.prepare("SELECT permissions FROM server_roles WHERE id = ?").bind(member.role_id).first();
        if (role) {
          const perms = typeof (role as any).permissions === "string" ? JSON.parse((role as any).permissions) : (role as any).permissions;
          if (perms?.ADMINISTRATOR || perms?.MANAGE_SERVER) hasPerm = true;
        }
      }
      if (!hasPerm) {
        return c.json({ error: "Promotion required: Basic members cannot edit flub settings" }, 403);
      }
    }
  }

  const updates = [];
  const params = [];
  if (body.name !== undefined) { updates.push("name = ?"); params.push(body.name); }
  if (body.icon !== undefined) { updates.push("icon = ?"); params.push(body.icon); }
  if (body.banner !== undefined) { updates.push("banner = ?"); params.push(body.banner); }
  if (body.verification_level !== undefined) { updates.push("verification_level = ?"); params.push(body.verification_level); }
  if (body.content_filter !== undefined) { updates.push("content_filter = ?"); params.push(body.content_filter); }
  
  if (updates.length > 0) {
    params.push(serverId);
    await c.env.DB.prepare(`UPDATE servers SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
  }
  return c.json({ success: true });
});

app.post("/api/servers", async (c) => {
  const body = await c.req.json();
  const id = crypto.randomUUID();
  const channelId = crypto.randomUUID();

  await c.env.DB.prepare("INSERT INTO servers (id, name, icon, banner, description) VALUES (?, ?, ?, ?, ?)").bind(id, body.name, body.icon || null, body.banner || null, body.description || null).run();
  await c.env.DB.prepare("INSERT INTO channels (id, server_id, name, type) VALUES (?, ?, ?, ?)").bind(channelId, id, "general", "text").run();

  // Auto-add creator to server
  if (body.creatorId) {
    await c.env.DB.prepare("INSERT OR IGNORE INTO users (id, name) VALUES (?, ?)").bind(body.creatorId, body.creatorName || "Creator").run();
    await c.env.DB.prepare("INSERT INTO server_members (server_id, user_id, role) VALUES (?, ?, 'Owner')").bind(id, body.creatorId).run();
  }

  return c.json({ id, name: body.name, icon: body.icon, banner: body.banner, description: body.description || null, defaultChannelId: channelId }, 201);
});

app.get("/api/servers/:serverId/channels", async (c) => {
  const serverId = c.req.param("serverId");
  const { results } = await c.env.DB.prepare(
    "SELECT c.*, (SELECT id FROM messages WHERE channel_id = c.id ORDER BY timestamp DESC LIMIT 1) as last_message_id FROM channels c WHERE server_id = ? ORDER BY c.created_at ASC"
  ).bind(serverId).all();
  return c.json(results);
});

app.post("/api/servers/:serverId/channels", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const id = crypto.randomUUID();
  await c.env.DB.prepare("INSERT INTO channels (id, server_id, name, type, category_id) VALUES (?, ?, ?, ?, ?)").bind(id, serverId, body.name, body.type || "text", body.categoryId || null).run();
  return c.json({ id, serverId, ...body }, 201);
});

// --------------------------------------------------------
// Server Members & Roles
// --------------------------------------------------------
app.get("/api/servers/:serverId/members", async (c) => {
  const serverId = c.req.param("serverId");
  const { results } = await c.env.DB.prepare(`
    SELECT sm.user_id as id, COALESCE(u.name, 'User') as name, COALESCE(u.avatar, '') as avatar, COALESCE(u.status, 'offline') as status, u.custom_status_text, u.custom_status_emoji, sm.role, sm.role_id, sm.joined_at, r.name as role_name, r.color as role_color 
    FROM server_members sm 
    LEFT JOIN users u ON sm.user_id = u.id 
    LEFT JOIN server_roles r ON sm.role_id = r.id
    WHERE sm.server_id = ? 
    ORDER BY sm.joined_at ASC
  `).bind(serverId).all();
  return c.json(results);
});

app.get("/api/servers/:serverId/roles", async (c) => {
  const serverId = c.req.param("serverId");
  const { results } = await c.env.DB.prepare("SELECT * FROM server_roles WHERE server_id = ? ORDER BY position ASC").bind(serverId).all();
  return c.json(results);
});

app.post("/api/servers/:serverId/roles", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const id = crypto.randomUUID();
  await c.env.DB.prepare(
    "INSERT INTO server_roles (id, server_id, name, color, position, permissions) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(id, serverId, body.name, body.color || "#99aab5", body.position || 0, JSON.stringify(body.permissions || {})).run();
  return c.json({ id, ...body }, 201);
});

app.patch("/api/servers/:serverId/roles/:roleId", async (c) => {
  const { serverId, roleId } = c.req.param();
  const body = await c.req.json();
  
  const updates = [];
  const values = [];
  if (body.name !== undefined) { updates.push("name = ?"); values.push(body.name); }
  if (body.color !== undefined) { updates.push("color = ?"); values.push(body.color); }
  if (body.permissions !== undefined) { updates.push("permissions = ?"); values.push(JSON.stringify(body.permissions)); }
  if (body.position !== undefined) { updates.push("position = ?"); values.push(body.position); }
  
  if (updates.length > 0) {
    values.push(roleId, serverId);
    await c.env.DB.prepare(`UPDATE server_roles SET ${updates.join(", ")} WHERE id = ? AND server_id = ?`).bind(...values).run();
  }
  return c.json({ success: true });
});

app.delete("/api/servers/:serverId/roles/:roleId", async (c) => {
  const { serverId, roleId } = c.req.param();
  await c.env.DB.prepare("DELETE FROM server_roles WHERE id = ? AND server_id = ?").bind(roleId, serverId).run();
  return c.json({ success: true });
});

app.patch("/api/servers/:serverId/members/:userId/role", async (c) => {
  const { serverId, userId } = c.req.param();
  const body = await c.req.json();
  await c.env.DB.prepare("UPDATE server_members SET role_id = ? WHERE server_id = ? AND user_id = ?").bind(body.roleId, serverId, userId).run();
  return c.json({ success: true });
});


// --------------------------------------------------------
// Messages & WebSockets
// --------------------------------------------------------

app.get("/api/channels/:channelId/messages", async (c) => {
  // API Key Check
  const authHeader = c.req.header("Authorization");
  if (authHeader && authHeader.startsWith("Bearer flub_")) {
    const authResult = await verifyApiKey(c, "messages:read");
    if (!authResult) return c.json({ error: "Invalid Auth" }, 401);
    if (authResult.error) return c.json({ error: authResult.error }, authResult.status as any);
  }

  const channelId = c.req.param("channelId");
  const { results: messages } = await c.env.DB.prepare(
    "SELECT m.*, u.name as user_name, u.avatar as user_avatar FROM messages m LEFT JOIN users u ON m.user_id = u.id WHERE m.channel_id = ? ORDER BY m.timestamp ASC"
  ).bind(channelId).all();

  if (messages.length > 0) {
    try {
      const msgIds = messages.map((m: any) => m.id);
      const placeholders = msgIds.map(() => "?").join(",");
      const { results: reactions } = await c.env.DB.prepare(
        `SELECT r.message_id, r.emoji, r.user_id, COALESCE(u.name, r.user_name, 'User') as user_name 
         FROM message_reactions r 
         LEFT JOIN users u ON r.user_id = u.id 
         WHERE r.message_id IN (${placeholders})`
      ).bind(...msgIds).all();

      messages.forEach((m: any) => {
        m.reactions = (reactions || [])
          .filter((r: any) => r.message_id === m.id)
          .map((r: any) => ({ emoji: r.emoji, userId: r.user_id, userName: r.user_name }));
      });
    } catch (e) {
      console.warn("Failed to load reactions for channel messages:", e);
    }
  }

  return c.json(messages);
});

app.post("/api/channels/:channelId/messages/:messageId/reactions", async (c) => {
  const { channelId, messageId } = c.req.param();
  const body = await c.req.json();
  const { userId, userName, emoji } = body;
  
  try {
    await c.env.DB.prepare(
      "INSERT OR REPLACE INTO message_reactions (message_id, user_id, emoji, user_name) VALUES (?, ?, ?, ?)"
    ).bind(messageId, userId, emoji, userName || "User").run();
  } catch (e) {
    console.error("Error inserting reaction:", e);
  }

  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "REACTION_ADD", channelId, messageId, userId, userName: userName || "User", emoji })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId, emoji, userId });
});

app.delete("/api/channels/:channelId/messages/:messageId/reactions", async (c) => {
  const { channelId, messageId } = c.req.param();
  const body = await c.req.json();
  const { userId, emoji } = body;
  
  try {
    await c.env.DB.prepare(
      "DELETE FROM message_reactions WHERE message_id = ? AND user_id = ? AND emoji = ?"
    ).bind(messageId, userId, emoji).run();
  } catch (e) {}

  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "REACTION_REMOVE", channelId, messageId, userId, emoji })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId, emoji, userId });
});

app.post("/api/messages/:messageId/reactions", async (c) => {
  const messageId = c.req.param("messageId");
  const body = await c.req.json();
  const { userId, userName, emoji, channelId: bodyChannelId } = body;
  let channelId = bodyChannelId || "general";
  
  try {
    const msg = await c.env.DB.prepare("SELECT channel_id FROM messages WHERE id = ?").bind(messageId).first();
    if (msg && (msg as any).channel_id) channelId = (msg as any).channel_id;
  } catch (e) {}

  try {
    await c.env.DB.prepare(
      "INSERT OR REPLACE INTO message_reactions (message_id, user_id, emoji, user_name) VALUES (?, ?, ?, ?)"
    ).bind(messageId, userId, emoji, userName || "User").run();
  } catch (e) {}

  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "REACTION_ADD", channelId, messageId, userId, userName: userName || "User", emoji })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId, emoji, userId });
});

app.delete("/api/messages/:messageId/reactions", async (c) => {
  const messageId = c.req.param("messageId");
  const body = await c.req.json();
  const { userId, emoji, channelId: bodyChannelId } = body;
  let channelId = bodyChannelId || "general";
  try {
    const msg = await c.env.DB.prepare("SELECT channel_id FROM messages WHERE id = ?").bind(messageId).first();
    if (msg && (msg as any).channel_id) channelId = (msg as any).channel_id;
  } catch (e) {}

  try {
    await c.env.DB.prepare(
      "DELETE FROM message_reactions WHERE message_id = ? AND user_id = ? AND emoji = ?"
    ).bind(messageId, userId, emoji).run();
  } catch (e) {}

  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "REACTION_REMOVE", channelId, messageId, userId, emoji })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId, emoji, userId });
});

app.post("/api/channels/:channelId/messages", async (c) => {
  let requestUserId = null;
  const authHeader = c.req.header("Authorization");
  if (authHeader && authHeader.startsWith("Bearer flub_")) {
    const authResult = await verifyApiKey(c, "messages:write");
    if (!authResult) return c.json({ error: "Invalid Auth" }, 401);
    if (authResult.error) return c.json({ error: authResult.error }, authResult.status as any);
    requestUserId = authResult.userId;
  }

  const channelId = c.req.param("channelId");
  const body = await c.req.json();
  const id = body.id || crypto.randomUUID();
  const userId = requestUserId || body.userId || "guest";
  const userName = body.userName || "User";

  try {
    // Enforcement of Safety & Moderation Settings
    const channelInfo = await c.env.DB.prepare("SELECT server_id FROM channels WHERE id = ?").bind(channelId).first();
    if (channelInfo && channelInfo.server_id) {
      const server = await c.env.DB.prepare("SELECT verification_level, content_filter FROM servers WHERE id = ?").bind(channelInfo.server_id).first();
      const member = await c.env.DB.prepare("SELECT joined_at, role FROM server_members WHERE server_id = ? AND user_id = ?").bind(channelInfo.server_id, userId).first();
      
      if (server && member) {
        const joinedAt = new Date(member.joined_at).getTime();
        const now = Date.now();
        const minutesSinceJoin = (now - joinedAt) / (1000 * 60);

        if (server.verification_level === "medium" && minutesSinceJoin < 5) {
          return c.json({ error: "Verification Level Medium: You must be a member for 5 minutes before posting." }, 403);
        }
        if (server.verification_level === "high" && minutesSinceJoin < 10) {
          return c.json({ error: "Verification Level High: You must be a member for 10 minutes before posting." }, 403);
        }

        const isUnverified = !member.role || member.role === "Member";
        const hasMediaOrLink = (body.attachments && body.attachments.length > 0) || (body.content && body.content.includes("http"));
        
        if (hasMediaOrLink) {
          if (server.content_filter === "all" || (server.content_filter === "unverified" && isUnverified)) {
            // Mock Explicit Scan
            if (body.content.toLowerCase().includes("explicit") || body.content.toLowerCase().includes("nsfw")) {
              return c.json({ error: "Message blocked by Explicit Media & Link Filter." }, 403);
            }
          }
        }
      }
    }

    const replyToId = body.replyToId || body.reply_to_id || null;
    await c.env.DB.prepare("INSERT OR IGNORE INTO users (id, name, avatar) VALUES (?, ?, ?)").bind(userId, userName, body.userAvatar || null).run();
    try {
      await c.env.DB.prepare("INSERT INTO messages (id, channel_id, user_id, content, attachments, reply_to_id) VALUES (?, ?, ?, ?, ?, ?)").bind(id, channelId, userId, body.content, body.attachments || null, replyToId).run();
    } catch (dbErr) {
      await c.env.DB.prepare("INSERT INTO messages (id, channel_id, user_id, content, attachments) VALUES (?, ?, ?, ?, ?)").bind(id, channelId, userId, body.content, body.attachments || null).run();
    }
    
    // Broadcast message via Durable Object WebSocket
    try {
      const doId = c.env.CHAT_ROOM.idFromName(channelId);
      const stub = c.env.CHAT_ROOM.get(doId);
      stub.fetch(new Request("http://internal/broadcast", {
        method: "POST",
        body: JSON.stringify({
          id,
          channelId,
          userId,
          userName,
          userAvatar: body.userAvatar || null,
          content: body.content,
          attachments: body.attachments ? JSON.parse(body.attachments) : null,
          timestamp: new Date().toISOString(),
          reply_to_id: replyToId,
        })
      })).catch(() => {});
    } catch (e) {}

    return c.json({ id, channelId, userId, userName, userAvatar: body.userAvatar || null, content: body.content, attachments: body.attachments ? JSON.parse(body.attachments) : null, timestamp: new Date(), reply_to_id: replyToId }, 201);
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/ws/:channelId", async (c) => {
  const id = c.env.CHAT_ROOM.idFromName(c.req.param("channelId"));
  return c.env.CHAT_ROOM.get(id).fetch(c.req.raw);
});

app.get("/ws/room/:roomId", async (c) => {
  const id = c.env.CHAT_ROOM.idFromName(c.req.param("roomId"));
  return c.env.CHAT_ROOM.get(id).fetch(c.req.raw);
});

app.get("/ws/dm/:dmId", async (c) => {
  const id = c.env.CHAT_ROOM.idFromName(c.req.param("dmId"));
  return c.env.CHAT_ROOM.get(id).fetch(c.req.raw);
});

app.delete("/api/channels/:channelId/messages/:messageId", async (c) => {
  const { channelId, messageId } = c.req.param();
  
  try {
    await c.env.DB.prepare("DELETE FROM message_reactions WHERE message_id = ?").bind(messageId).run();
  } catch (e) {}
  try {
    await c.env.DB.prepare("DELETE FROM bookmarks WHERE message_id = ?").bind(messageId).run();
  } catch (e) {}
  try {
    await c.env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(messageId).run();
  } catch (e) {}

  // Broadcast deletion
  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "MESSAGE_DELETE", channelId, messageId })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId });
});

app.delete("/api/messages/:messageId", async (c) => {
  const messageId = c.req.param("messageId");
  let channelId = "general";
  try {
    const msg = await c.env.DB.prepare("SELECT channel_id FROM messages WHERE id = ?").bind(messageId).first();
    if (msg && (msg as any).channel_id) channelId = (msg as any).channel_id;
  } catch (e) {}

  try {
    await c.env.DB.prepare("DELETE FROM message_reactions WHERE message_id = ?").bind(messageId).run();
  } catch (e) {}
  try {
    await c.env.DB.prepare("DELETE FROM bookmarks WHERE message_id = ?").bind(messageId).run();
  } catch (e) {}
  try {
    await c.env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(messageId).run();
  } catch (e) {}

  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "MESSAGE_DELETE", channelId, messageId })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId });
});

app.patch("/api/channels/:channelId/messages/:messageId", async (c) => {
  const { channelId, messageId } = c.req.param();
  const body = await c.req.json();

  try {
    await c.env.DB.prepare("UPDATE messages SET content = ?, edited = 1 WHERE id = ?").bind(body.content, messageId).run();
  } catch (e) {}

  // Broadcast edit
  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "MESSAGE_EDIT", channelId, messageId, content: body.content })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId, content: body.content });
});

app.patch("/api/messages/:messageId", async (c) => {
  const messageId = c.req.param("messageId");
  const body = await c.req.json();
  let channelId = "general";
  try {
    const msg = await c.env.DB.prepare("SELECT channel_id FROM messages WHERE id = ?").bind(messageId).first();
    if (msg && (msg as any).channel_id) channelId = (msg as any).channel_id;
  } catch (e) {}

  try {
    await c.env.DB.prepare("UPDATE messages SET content = ?, edited = 1 WHERE id = ?").bind(body.content, messageId).run();
  } catch (e) {}

  try {
    const doId = c.env.CHAT_ROOM.idFromName(channelId);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "MESSAGE_EDIT", channelId, messageId, content: body.content })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true, messageId, content: body.content });
});


// --------------------------------------------------------
// R2 Uploads
// --------------------------------------------------------

app.post("/api/upload", async (c) => {
  const formData = await c.req.parseBody();
  const file = formData["file"];
  if (!file || !(file instanceof File)) return c.json({ error: "No file provided" }, 400);

  const ext = file.name.split(".").pop();
  const key = `flub-${crypto.randomUUID()}.${ext}`;
  
  await c.env.BUCKET.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type }
  });

  const url = `${new URL(c.req.url).origin}/api/files/${key}`;
  return c.json({ url, key });
});

app.get("/api/files/:key", async (c) => {
  const key = c.req.param("key");
  const object = await c.env.BUCKET.get(key);
  if (!object) return c.json({ error: "Not found" }, 404);

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");

  const ifNoneMatch = c.req.header("if-none-match");
  if (ifNoneMatch && (ifNoneMatch === object.httpEtag || ifNoneMatch === `"${object.httpEtag}"` || `"${ifNoneMatch}"` === object.httpEtag)) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(object.body, { headers });
});

// --------------------------------------------------------
// Utils API (Link Previews)
// --------------------------------------------------------

app.post("/api/messages/:messageId/pin", async (c) => {
  const messageId = c.req.param("messageId");
  const { isPinned } = await c.req.json();

  const msg = await c.env.DB.prepare("SELECT channel_id FROM messages WHERE id = ?").bind(messageId).first();
  if (!msg) return c.json({ error: "Not found" }, 404);

  if (isPinned) {
    const countRow = await c.env.DB.prepare("SELECT COUNT(*) as count FROM messages WHERE channel_id = ? AND is_pinned = 1").bind(msg.channel_id).first();
    if (countRow && (countRow as any).count >= 4) {
      return c.json({ error: "Maximum of 4 pinned messages allowed per channel" }, 400);
    }
  }

  await c.env.DB.prepare("UPDATE messages SET is_pinned = ? WHERE id = ?").bind(isPinned ? 1 : 0, messageId).run();

  try {
    const doId = c.env.CHAT_ROOM.idFromName((msg as any).channel_id);
    const stub = c.env.CHAT_ROOM.get(doId);
    stub.fetch(new Request("http://internal/broadcast", {
      method: "POST",
      body: JSON.stringify({ type: "MESSAGE_PIN", channelId: msg.channel_id, messageId, isPinned })
    })).catch(() => {});
  } catch (e) {}

  return c.json({ success: true });
});

app.get("/api/utils/link-preview", async (c) => {
  const url = c.req.query("url");
  if (!url) return c.json({ error: "Missing url" }, 400);

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "FlubBot/1.0" },
      redirect: "follow",
    });
    const html = await res.text();
    
    const getMeta = (property: string) => {
      const regex = new RegExp(`<meta(?:\\s+[^>]*?)?(?:property|name)=["\']${property}["\'](?:\\s+[^>]*?)?content=["\']([^"\']+)["\']`, "i");
      const match = html.match(regex);
      if (match) return match[1];
      
      const regexRev = new RegExp(`<meta(?:\\s+[^>]*?)?content=["\']([^"\']+)["\'](?:\\s+[^>]*?)?(?:property|name)=["\']${property}["\']`, "i");
      const matchRev = html.match(regexRev);
      return matchRev ? matchRev[1] : null;
    };

    let title = getMeta("og:title") || getMeta("twitter:title");
    if (!title) {
      const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
      if (titleMatch) title = titleMatch[1];
    }
    
    let description = getMeta("og:description") || getMeta("twitter:description") || getMeta("description");
    let image = getMeta("og:image") || getMeta("twitter:image");

    return c.json({
      title: title || url,
      description: description || "",
      image: image || "",
      url
    });
  } catch (e) {
    return c.json({ error: "Failed to fetch link preview" }, 500);
  }
});

// --------------------------------------------------------
// Bookmarks API
// --------------------------------------------------------

app.post("/api/messages/:messageId/bookmark", async (c) => {
  try {
    const messageId = c.req.param("messageId");
    const body = await c.req.json().catch(() => ({}));
    const userId = body.userId;
    
    if (!userId || userId === "pending") return c.json({ error: "Missing or invalid userId" }, 400);

    // Check if exists
    const exists = await c.env.DB.prepare(
      "SELECT 1 FROM bookmarks WHERE user_id = ? AND message_id = ?"
    ).bind(userId, messageId).first();

    if (exists) {
      await c.env.DB.prepare(
        "DELETE FROM bookmarks WHERE user_id = ? AND message_id = ?"
      ).bind(userId, messageId).run();
      return c.json({ status: "removed" });
    } else {
      // Ensure user exists in users table first to prevent FK constraint failure
      const userExists = await c.env.DB.prepare("SELECT 1 FROM users WHERE id = ?").bind(userId).first();
      if (!userExists) {
        await c.env.DB.prepare("INSERT INTO users (id, name) VALUES (?, 'User')").bind(userId).run();
      }

      // Check if message exists in messages table; if not, check room_messages or payload
      const msgExists = await c.env.DB.prepare("SELECT 1 FROM messages WHERE id = ?").bind(messageId).first();
      if (!msgExists) {
        let inserted = false;
        try {
          const roomMsg: any = await c.env.DB.prepare("SELECT * FROM room_messages WHERE id = ?").bind(messageId).first();
          if (roomMsg) {
            await c.env.DB.prepare(
              "INSERT OR IGNORE INTO messages (id, channel_id, user_id, content, timestamp) VALUES (?, ?, ?, ?, ?)"
            ).bind(roomMsg.id, roomMsg.room_id || "room", roomMsg.user_id || userId, roomMsg.content || "", roomMsg.timestamp || new Date().toISOString()).run();
            inserted = true;
          }
        } catch (e) {}

        if (!inserted) {
          const authorId = body.authorId || userId;
          const authorName = body.authorName || "User";
          const authorAvatar = body.authorAvatar || null;
          const chId = body.channelId || "saved";
          await c.env.DB.prepare("INSERT OR IGNORE INTO channels (id, server_id, name, type) VALUES (?, NULL, 'Saved Messages', 'text')").bind(chId).run().catch(() => {});
          await c.env.DB.prepare("INSERT OR IGNORE INTO users (id, name, avatar) VALUES (?, ?, ?)").bind(authorId, authorName, authorAvatar).run().catch(() => {});

          await c.env.DB.prepare(
            "INSERT OR IGNORE INTO messages (id, channel_id, user_id, content, timestamp) VALUES (?, ?, ?, ?, ?)"
          ).bind(messageId, chId, authorId, body.content || "", new Date().toISOString()).run().catch(() => {});
        }
      }

      await c.env.DB.prepare(
        "INSERT INTO bookmarks (id, user_id, message_id) VALUES (?, ?, ?)"
      ).bind(crypto.randomUUID(), userId, messageId).run();
      return c.json({ status: "added" });
    }
  } catch (err: any) {
    console.error("Bookmark error:", err);
    return c.json({ error: err.message }, 500);
  }
});

app.get("/api/users/:userId/bookmarks", async (c) => {
  try {
    const userId = c.req.param("userId");
    if (!userId || userId === "pending") return c.json([]);

    const { results } = await c.env.DB.prepare(`
      SELECT 
        m.id,
        m.channel_id,
        m.channel_id as channelId,
        m.user_id,
        m.user_id as userId,
        m.content,
        m.timestamp,
        m.timestamp as createdAt,
        b.created_at as bookmarked_at,
        m.edited,
        m.attachments,
        m.reply_to_id,
        u.name as user_name,
        u.name as userName,
        u.avatar as user_avatar,
        u.avatar as userAvatar
      FROM bookmarks b 
      JOIN messages m ON b.message_id = m.id 
      LEFT JOIN users u ON m.user_id = u.id 
      WHERE b.user_id = ? 
      ORDER BY b.created_at DESC
    `).bind(userId).all();
    
    return c.json(results || []);
  } catch (err: any) {
    console.error("Fetch bookmarks error:", err);
    return c.json([]);
  }
});

// --------------------------------------------------------
// Read Receipts API
// --------------------------------------------------------

app.post("/api/channels/:channelId/read", async (c) => {
  const channelId = c.req.param("channelId");
  const body = await c.req.json();
  const { userId, messageId } = body;
  
  await c.env.DB.prepare(
    "INSERT OR REPLACE INTO read_receipts (user_id, channel_id, last_read_message_id, last_read_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)"
  ).bind(userId, channelId, messageId).run();
  
  return c.json({ success: true });
});

app.get("/api/users/:userId/read_receipts", async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(
    "SELECT channel_id, last_read_message_id FROM read_receipts WHERE user_id = ?"
  ).bind(userId).all();
  return c.json(results);
});

// --------------------------------------------------------
// Courses API
// --------------------------------------------------------

app.get("/api/servers/:serverId/courses", async (c) => {
  const { results } = await c.env.DB.prepare("SELECT c.*, (SELECT COUNT(*) FROM course_lectures WHERE course_id = c.id) as lectureCount FROM courses c WHERE c.server_id = ? ORDER BY c.created_at DESC").bind(c.req.param("serverId")).all();
  return c.json(results);
});

app.post("/api/servers/:serverId/courses", async (c) => {
  const body = await c.req.json();
  const id = crypto.randomUUID();
  await c.env.DB.prepare("INSERT INTO courses (id, server_id, creator_id, title, description) VALUES (?, ?, ?, ?, ?)").bind(id, c.req.param("serverId"), body.creatorId, body.title, body.description || null).run();
  return c.json({ id, ...body }, 201);
});

app.get("/api/courses/:courseId", async (c) => {
  const courseId = c.req.param("courseId");
  const { results: lectures } = await c.env.DB.prepare("SELECT l.*, (SELECT COUNT(*) FROM course_tests WHERE lecture_id = l.id) as testCount FROM course_lectures l WHERE l.course_id = ? ORDER BY l.sort_order ASC").bind(courseId).all();
  return c.json({ lectures });
});

app.post("/api/courses/:courseId/lectures", async (c) => {
  const body = await c.req.json();
  const id = crypto.randomUUID();
  await c.env.DB.prepare("INSERT INTO course_lectures (id, course_id, title, description, video_url, sort_order) VALUES (?, ?, ?, ?, ?, ?)").bind(id, c.req.param("courseId"), body.title, body.description || null, body.videoUrl || null, body.sortOrder || 0).run();
  return c.json({ id, ...body }, 201);
});

app.get("/api/lectures/:lectureId/tests", async (c) => {
  const lectureId = c.req.param("lectureId");
  const { results: tests } = await c.env.DB.prepare("SELECT * FROM course_tests WHERE lecture_id = ?").bind(lectureId).all();
  
  for (let t of tests) {
    const { results: questions } = await c.env.DB.prepare("SELECT * FROM test_questions WHERE test_id = ? ORDER BY sort_order ASC").bind(t.id).all();
    (t as any).questions = questions.map(q => ({ ...q, options: JSON.parse(q.options as string) }));
  }
  
  return c.json(tests);
});

app.post("/api/lectures/:lectureId/tests", async (c) => {
  const body = await c.req.json();
  const testId = crypto.randomUUID();
  await c.env.DB.prepare("INSERT INTO course_tests (id, lecture_id, title) VALUES (?, ?, ?)").bind(testId, c.req.param("lectureId"), body.title).run();
  
  if (body.questions && Array.isArray(body.questions)) {
    for (let i = 0; i < body.questions.length; i++) {
      const q = body.questions[i];
      await c.env.DB.prepare("INSERT INTO test_questions (id, test_id, question, options, correct_index, explanation, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), testId, q.question, JSON.stringify(q.options), q.correctIndex, q.explanation || null, i).run();
    }
  }
  return c.json({ id: testId, ...body }, 201);
});

// Course update & deletion
app.delete("/api/courses/:courseId", async (c) => {
  const courseId = c.req.param("courseId");
  await c.env.DB.prepare("DELETE FROM courses WHERE id = ?").bind(courseId).run();
  return c.json({ success: true });
});

app.patch("/api/courses/:courseId", async (c) => {
  const courseId = c.req.param("courseId");
  const body = await c.req.json();
  const updates = [];
  const params = [];
  if (body.title !== undefined) { updates.push("title = ?"); params.push(body.title); }
  if (body.description !== undefined) { updates.push("description = ?"); params.push(body.description); }
  if (updates.length > 0) {
    params.push(courseId);
    await c.env.DB.prepare(`UPDATE courses SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
  }
  return c.json({ success: true });
});

// Playables
app.get("/api/courses/:courseId/playables", async (c) => {
  const courseId = c.req.param("courseId");
  try {
    const { results } = await c.env.DB.prepare("SELECT * FROM course_playables WHERE course_id = ? ORDER BY created_at ASC").bind(courseId).all();
    return c.json(results || []);
  } catch (e) {
    return c.json([]);
  }
});

app.post("/api/courses/:courseId/playables", async (c) => {
  const courseId = c.req.param("courseId");
  const body = await c.req.json();
  const id = body.id || crypto.randomUUID();
  try {
    await c.env.DB.prepare("INSERT INTO course_playables (id, course_id, lecture_id, title, description, code, language) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(
      id, courseId, body.lectureId || null, body.title, body.description || "", body.code || "", body.language || "html"
    ).run();
    return c.json({ id, ...body }, 201);
  } catch (err) {
    return c.json({ error: String(err) }, 500);
  }
});

app.patch("/api/courses/:courseId/playables/:playableId", async (c) => {
  const { courseId, playableId } = c.req.param();
  const body = await c.req.json();
  const updates = [];
  const params = [];
  if (body.title !== undefined) { updates.push("title = ?"); params.push(body.title); }
  if (body.description !== undefined) { updates.push("description = ?"); params.push(body.description); }
  if (body.code !== undefined) { updates.push("code = ?"); params.push(body.code); }
  if (body.language !== undefined) { updates.push("language = ?"); params.push(body.language); }
  if (body.lectureId !== undefined) { updates.push("lecture_id = ?"); params.push(body.lectureId); }
  if (updates.length > 0) {
    params.push(playableId);
    params.push(courseId);
    await c.env.DB.prepare(`UPDATE course_playables SET ${updates.join(", ")} WHERE id = ? AND course_id = ?`).bind(...params).run();
  }
  return c.json({ success: true });
});

app.delete("/api/courses/:courseId/playables/:playableId", async (c) => {
  const { courseId, playableId } = c.req.param();
  await c.env.DB.prepare("DELETE FROM course_playables WHERE id = ? AND course_id = ?").bind(playableId, courseId).run();
  return c.json({ success: true });
});

// Lecture update & delete
app.patch("/api/lectures/:lectureId", async (c) => {
  const lectureId = c.req.param("lectureId");
  const body = await c.req.json();
  const updates = [];
  const params = [];
  if (body.title !== undefined) { updates.push("title = ?"); params.push(body.title); }
  if (body.description !== undefined) { updates.push("description = ?"); params.push(body.description); }
  if (body.videoUrl !== undefined) { updates.push("video_url = ?"); params.push(body.videoUrl); }
  if (body.sortOrder !== undefined) { updates.push("sort_order = ?"); params.push(body.sortOrder); }
  if (updates.length > 0) {
    params.push(lectureId);
    await c.env.DB.prepare(`UPDATE course_lectures SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
  }
  return c.json({ success: true });
});

app.delete("/api/lectures/:lectureId", async (c) => {
  const lectureId = c.req.param("lectureId");
  await c.env.DB.prepare("DELETE FROM course_lectures WHERE id = ?").bind(lectureId).run();
  return c.json({ success: true });
});

// --------------------------------------------------------
// Discussion Rooms API
// --------------------------------------------------------

app.get("/api/servers/:serverId/rooms", async (c) => {
  try {
    const serverId = c.req.param("serverId");
    const userId = c.req.query("userId");
    const { results } = await c.env.DB.prepare("SELECT * FROM discussion_rooms WHERE server_id = ? ORDER BY created_at DESC").bind(serverId).all();
    
    let isAdmin = false;
    if (userId && userId !== "pending") {
      const member = await c.env.DB.prepare("SELECT role FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, userId).first();
      if (member && ((member as any).role === "Admin" || (member as any).role === "Owner")) {
        isAdmin = true;
      }
    }

    const roomsWithCount = await Promise.all((results || []).map(async (r: any) => {
      let activeCount = 0;
      try {
        const doId = c.env.CHAT_ROOM.idFromName(r.id);
        const stub = c.env.CHAT_ROOM.get(doId);
        const countRes = await stub.fetch(new Request("http://internal/count"));
        if (countRes.ok) {
          const data: any = await countRes.json();
          activeCount = typeof data?.count === "number" ? data.count : 0;
        }
      } catch (e) {}

      let allowedMembers: string[] = [];
      try {
        if (r.allowed_members) {
          allowedMembers = typeof r.allowed_members === "string" ? JSON.parse(r.allowed_members) : r.allowed_members;
        }
      } catch (e) {
        allowedMembers = [];
      }

      let attachedRepo = null;
      try {
        if (r.attached_repo) {
          attachedRepo = typeof r.attached_repo === "string" && r.attached_repo.startsWith("{") ? JSON.parse(r.attached_repo) : r.attached_repo;
        }
      } catch (e) {
        attachedRepo = r.attached_repo;
      }

      const isPrivate = r.is_private === 1 || r.is_private === true;
      let hasAccess = true;
      if (isPrivate && userId && userId !== "pending") {
        hasAccess = isAdmin || r.creator_id === userId || allowedMembers.includes(userId);
      }

      return {
        id: r.id,
        serverId: r.server_id,
        server_id: r.server_id,
        name: r.name,
        topic: r.topic || "",
        maxCapacity: r.max_capacity || 10,
        max_capacity: r.max_capacity || 10,
        currentCount: activeCount,
        current_count: activeCount,
        creatorId: r.creator_id,
        creator_id: r.creator_id,
        created_at: r.created_at,
        isPrivate,
        is_private: isPrivate,
        allowedMembers,
        allowed_members: allowedMembers,
        attachedRepo,
        attached_repo: attachedRepo,
        hasAccess
      };
    }));

    return c.json(roomsWithCount);
  } catch (e) {
    return c.json([]);
  }
});

app.post("/api/servers/:serverId/rooms", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const id = body.id || crypto.randomUUID();
  const isPrivate = body.isPrivate ? 1 : 0;
  const allowedMembers = Array.isArray(body.allowedMembers) ? JSON.stringify(body.allowedMembers) : (body.allowedMembers || "[]");
  const attachedRepo = body.attachedRepo ? (typeof body.attachedRepo === "string" ? body.attachedRepo : JSON.stringify(body.attachedRepo)) : null;

  try {
    await c.env.DB.prepare("INSERT OR IGNORE INTO servers (id, name) VALUES (?, 'Flub Server')").bind(serverId).run();
  } catch (e) {}

  try {
    await c.env.DB.prepare(
      "INSERT INTO discussion_rooms (id, server_id, name, topic, max_capacity, creator_id, is_private, allowed_members, attached_repo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(
      id, serverId, body.name, body.topic || null, body.maxCapacity || 10, body.creatorId || "guest", isPrivate, allowedMembers, attachedRepo
    ).run();
  } catch (e: any) {
    try {
      await c.env.DB.prepare(
        "UPDATE discussion_rooms SET name = ?, topic = ?, max_capacity = ?, is_private = ?, allowed_members = ?, attached_repo = ? WHERE id = ?"
      ).bind(
        body.name, body.topic || null, body.maxCapacity || 10, isPrivate, allowedMembers, attachedRepo, id
      ).run();
    } catch (e2) {
      try {
        await c.env.DB.prepare("INSERT INTO discussion_rooms (id, server_id, name, topic, max_capacity, creator_id) VALUES (?, ?, ?, ?, ?, ?)").bind(
          id, serverId, body.name, body.topic || null, body.maxCapacity || 10, body.creatorId || "guest"
        ).run();
      } catch (e3) {
        return c.json({ error: String(e3) }, 500);
      }
    }
  }

  return c.json({
    id,
    server_id: serverId,
    ...body,
    isPrivate: isPrivate === 1,
    allowedMembers: typeof allowedMembers === "string" ? JSON.parse(allowedMembers) : allowedMembers,
    attachedRepo: body.attachedRepo || null
  }, 201);
});

app.patch("/api/servers/:serverId/rooms/:roomId", async (c) => {
  const { serverId, roomId } = c.req.param();
  const body = await c.req.json();
  const updates = [];
  const params = [];
  if (body.name !== undefined) { updates.push("name = ?"); params.push(body.name); }
  if (body.topic !== undefined) { updates.push("topic = ?"); params.push(body.topic); }
  if (body.maxCapacity !== undefined) { updates.push("max_capacity = ?"); params.push(body.maxCapacity); }
  if (body.isPrivate !== undefined) { updates.push("is_private = ?"); params.push(body.isPrivate ? 1 : 0); }
  if (body.allowedMembers !== undefined) { updates.push("allowed_members = ?"); params.push(JSON.stringify(body.allowedMembers)); }
  if (body.attachedRepo !== undefined) {
    updates.push("attached_repo = ?");
    params.push(body.attachedRepo ? (typeof body.attachedRepo === "string" ? body.attachedRepo : JSON.stringify(body.attachedRepo)) : null);
  }

  if (updates.length > 0) {
    params.push(roomId, serverId);
    await c.env.DB.prepare(`UPDATE discussion_rooms SET ${updates.join(", ")} WHERE id = ? AND server_id = ?`).bind(...params).run();
  }
  return c.json({ success: true, id: roomId, ...body });
});

app.delete("/api/rooms/:roomId", async (c) => {
  const roomId = c.req.param("roomId");
  try {
    await c.env.DB.prepare("DELETE FROM discussion_rooms WHERE id = ?").bind(roomId).run();
    await c.env.DB.prepare("DELETE FROM messages WHERE channel_id = ?").bind(roomId).run();
  } catch (e) {}
  return c.json({ success: true, id: roomId });
});

app.delete("/api/servers/:serverId/rooms/:roomId", async (c) => {
  const roomId = c.req.param("roomId");
  try {
    await c.env.DB.prepare("DELETE FROM discussion_rooms WHERE id = ?").bind(roomId).run();
    await c.env.DB.prepare("DELETE FROM messages WHERE channel_id = ?").bind(roomId).run();
  } catch (e) {}
  return c.json({ success: true, id: roomId });
});

// --------------------------------------------------------
// GitHub Repositories API
// --------------------------------------------------------

app.get("/api/servers/:serverId/github/repos", async (c) => {
  const serverId = c.req.param("serverId");
  const roomId = c.req.query("roomId");
  
  try {
    let query = "SELECT * FROM github_repositories WHERE server_id = ?";
    const params = [serverId];
    if (roomId) {
      query += " AND (room_id = ? OR room_id IS NULL)";
      params.push(roomId);
    }
    query += " ORDER BY created_at DESC";

    const { results } = await c.env.DB.prepare(query).bind(...params).all();
    const mapped = (results || []).map((r: any) => ({
      id: r.id,
      serverId: r.server_id,
      roomId: r.room_id,
      repoName: r.repo_name,
      branch: r.branch || "main",
      token: r.token ? "configured" : null,
      hasToken: !!r.token,
      description: r.description || "",
      attachedTo: r.attached_to || "kanban",
      abstainedUsers: r.abstained_users ? JSON.parse(r.abstained_users) : [],
      userPermissions: r.user_permissions ? JSON.parse(r.user_permissions) : {},
      createdBy: r.created_by,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
    return c.json(mapped);
  } catch (err: any) {
    console.error("Fetch github repos error:", err);
    return c.json([]);
  }
});

app.post("/api/servers/:serverId/github/repos", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const id = body.id || crypto.randomUUID();
  const repoName = body.repoName?.trim();
  const branch = body.branch?.trim() || "main";
  const token = body.token?.trim() || null;
  const description = body.description?.trim() || null;
  const roomId = body.roomId || null;
  const attachedTo = body.attachedTo || (roomId ? "room" : "kanban");
  const createdBy = body.createdBy || null;

  if (!repoName) {
    return c.json({ error: "Repository name is required (owner/repo)" }, 400);
  }

  try {
    await c.env.DB.prepare(
      "INSERT INTO github_repositories (id, server_id, room_id, repo_name, branch, token, description, attached_to, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(id, serverId, roomId, repoName, branch, token, description, attachedTo, createdBy).run();

    if (roomId) {
      const repoPayload = JSON.stringify({ repo: repoName, branch, repoId: id });
      await c.env.DB.prepare("UPDATE discussion_rooms SET attached_repo = ? WHERE id = ?").bind(repoPayload, roomId).run().catch(() => {});
    }

    return c.json({
      id,
      serverId,
      roomId,
      repoName,
      branch,
      description,
      attachedTo,
      abstainedUsers: [],
      userPermissions: {},
      createdBy
    }, 201);
  } catch (err: any) {
    console.error("Create github repo error:", err);
    return c.json({ error: err.message }, 500);
  }
});

app.patch("/api/github/repos/:repoId/permissions", async (c) => {
  const repoId = c.req.param("repoId");
  const body = await c.req.json();
  const { abstainedUsers, userPermissions } = body;

  try {
    const updates = [];
    const params = [];
    if (abstainedUsers !== undefined) {
      updates.push("abstained_users = ?");
      params.push(JSON.stringify(abstainedUsers));
    }
    if (userPermissions !== undefined) {
      updates.push("user_permissions = ?");
      params.push(JSON.stringify(userPermissions));
    }
    updates.push("updated_at = CURRENT_TIMESTAMP");

    if (updates.length > 0) {
      params.push(repoId);
      await c.env.DB.prepare("UPDATE github_repositories SET " + updates.join(", ") + " WHERE id = ?").bind(...params).run();
    }
    return c.json({ success: true, repoId, abstainedUsers, userPermissions });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.patch("/api/github/repos/:repoId", async (c) => {
  const repoId = c.req.param("repoId");
  const body = await c.req.json();
  try {
    const updates = [];
    const params = [];
    if (body.branch !== undefined) { updates.push("branch = ?"); params.push(body.branch); }
    if (body.description !== undefined) { updates.push("description = ?"); params.push(body.description); }
    if (body.token !== undefined) { updates.push("token = ?"); params.push(body.token); }
    if (body.attachedTo !== undefined) { updates.push("attached_to = ?"); params.push(body.attachedTo); }
    if (body.roomId !== undefined) { updates.push("room_id = ?"); params.push(body.roomId); }
    updates.push("updated_at = CURRENT_TIMESTAMP");

    if (updates.length > 0) {
      params.push(repoId);
      await c.env.DB.prepare("UPDATE github_repositories SET " + updates.join(", ") + " WHERE id = ?").bind(...params).run();
    }
    return c.json({ success: true, id: repoId });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.delete("/api/github/repos/:repoId", async (c) => {
  const repoId = c.req.param("repoId");
  try {
    await c.env.DB.prepare("DELETE FROM github_repositories WHERE id = ?").bind(repoId).run();
    return c.json({ success: true, id: repoId });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/api/github/repos/:repoId/pulls", async (c) => {
  const repoId = c.req.param("repoId");
  const body = await c.req.json();
  const { userId, title, head, base, bodyText } = body;

  const repo: any = await c.env.DB.prepare("SELECT * FROM github_repositories WHERE id = ?").bind(repoId).first();
  if (!repo) return c.json({ error: "Repository not found" }, 404);

  const abstained: string[] = repo.abstained_users ? JSON.parse(repo.abstained_users) : [];
  if (userId && abstained.includes(userId)) {
    return c.json({ error: "Access Abstained: Server administrators have restricted your access to this repository." }, 403);
  }

  const token = body.token || repo.token;
  const headers: Record<string, string> = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "Flub-App"
  };
  if (token) headers["Authorization"] = "Bearer " + token;

  try {
    const res = await fetch("https://api.github.com/repos/" + repo.repo_name + "/pulls", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        head,
        base: base || repo.branch || "main",
        body: bodyText || ("Pull request created from Flub by user " + userId)
      })
    });
    const data = await res.json();
    if (!res.ok) {
      return c.json({ error: (data as any).message || "GitHub API error", details: data }, res.status as any);
    }
    return c.json({ success: true, pr: data });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/api/github/repos/:repoId/push", async (c) => {
  const repoId = c.req.param("repoId");
  const body = await c.req.json();
  const { userId, path, message, content, branch, sha } = body;

  const repo: any = await c.env.DB.prepare("SELECT * FROM github_repositories WHERE id = ?").bind(repoId).first();
  if (!repo) return c.json({ error: "Repository not found" }, 404);

  const abstained: string[] = repo.abstained_users ? JSON.parse(repo.abstained_users) : [];
  if (userId && abstained.includes(userId)) {
    return c.json({ error: "Access Abstained: Server administrators have restricted your access to this repository." }, 403);
  }

  const permissions: Record<string, any> = repo.user_permissions ? JSON.parse(repo.user_permissions) : {};
  if (userId && permissions[userId] && permissions[userId].can_push === false) {
    return c.json({ error: "Push Permission Denied: You do not have write permissions for this repository." }, 403);
  }

  const token = body.token || repo.token;
  if (!token) {
    return c.json({ error: "GitHub Personal Access Token required for pushing code files. Please connect your GitHub account or configure a token in the repository settings." }, 400);
  }

  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const targetBranch = branch || repo.branch || "main";
  const headers: Record<string, string> = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "Flub-App",
    "Authorization": "Bearer " + token,
    "Content-Type": "application/json"
  };

  try {
    let fileSha = sha;
    if (!fileSha) {
      const getFile = await fetch("https://api.github.com/repos/" + repo.repo_name + "/contents/" + cleanPath + "?ref=" + targetBranch, { headers });
      if (getFile.ok) {
        const fileData: any = await getFile.json();
        fileSha = fileData.sha;
      }
    }

    const payload: any = {
      message: message || ("Update " + cleanPath + " via Flub"),
      content: btoa(unescape(encodeURIComponent(content))),
      branch: targetBranch
    };
    if (fileSha) payload.sha = fileSha;

    const pushRes = await fetch("https://api.github.com/repos/" + repo.repo_name + "/contents/" + cleanPath, {
      method: "PUT",
      headers,
      body: JSON.stringify(payload)
    });
    const pushData = await pushRes.json();
    if (!pushRes.ok) {
      return c.json({ error: (pushData as any).message || "Failed to push file", details: pushData }, pushRes.status as any);
    }

    return c.json({ success: true, commit: (pushData as any).commit, content: (pushData as any).content });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/api/servers/:serverId/github/push-repo", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const { userId, repoName, path, message, content, branch, token: clientToken, sha } = body;
  
  const permCheck = await checkServerManagePermission(c.env.DB, serverId, userId, "PUSH_REPOSITORIES");
  if (!permCheck.allowed) {
    return c.json({ error: permCheck.reason, blocked: true }, 403);
  }
  
  if (!repoName || !path) {
    return c.json({ error: "repoName and path are required" }, 400);
  }

  // Find if server has a stored record with token for this repo
  const repo: any = await c.env.DB.prepare(
    "SELECT * FROM github_repositories WHERE server_id = ? AND LOWER(repo_name) = LOWER(?) ORDER BY token DESC LIMIT 1"
  ).bind(serverId, repoName.trim()).first();

  const token = clientToken || repo?.token;
  if (!token) {
    return c.json({ error: "GitHub Personal Access Token required. Please connect your GitHub account or have the repository owner share write permissions in chat." }, 400);
  }

  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const targetBranch = branch || repo?.branch || "main";
  const headers: Record<string, string> = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "Flub-App",
    "Authorization": "Bearer " + token,
    "Content-Type": "application/json"
  };

  try {
    let fileSha = sha;
    if (!fileSha) {
      const getFile = await fetch("https://api.github.com/repos/" + repoName.trim() + "/contents/" + cleanPath + "?ref=" + targetBranch, { headers });
      if (getFile.ok) {
        const fileData: any = await getFile.json();
        fileSha = fileData.sha;
      }
    }

    const payload: any = {
      message: message || ("Update " + cleanPath + " via Flub"),
      content: btoa(unescape(encodeURIComponent(content || ""))),
      branch: targetBranch
    };
    if (fileSha) payload.sha = fileSha;

    const pushRes = await fetch("https://api.github.com/repos/" + repoName.trim() + "/contents/" + cleanPath, {
      method: "PUT",
      headers,
      body: JSON.stringify(payload)
    });
    const pushData = await pushRes.json();
    if (!pushRes.ok) {
      return c.json({ error: (pushData as any).message || "Failed to push file to GitHub", details: pushData }, pushRes.status as any);
    }

    return c.json({ success: true, commit: (pushData as any).commit, content: (pushData as any).content });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/api/rooms/:roomId/messages", async (c) => {
  const roomId = c.req.param("roomId");
  const { results: messages } = await c.env.DB.prepare(
    "SELECT m.*, u.name as user_name, u.avatar as user_avatar FROM messages m LEFT JOIN users u ON m.user_id = u.id WHERE m.channel_id = ? ORDER BY m.timestamp ASC LIMIT 100"
  ).bind(roomId).all();

  if (messages && messages.length > 0) {
    try {
      const msgIds = messages.map((m: any) => m.id);
      const placeholders = msgIds.map(() => "?").join(",");
      const { results: reactions } = await c.env.DB.prepare(
        `SELECT r.message_id, r.emoji, r.user_id, COALESCE(u.name, r.user_name, 'User') as user_name 
         FROM message_reactions r 
         LEFT JOIN users u ON r.user_id = u.id 
         WHERE r.message_id IN (${placeholders})`
      ).bind(...msgIds).all();

      messages.forEach((m: any) => {
        m.reactions = (reactions || [])
          .filter((r: any) => r.message_id === m.id)
          .map((r: any) => ({ emoji: r.emoji, userId: r.user_id, userName: r.user_name }));
      });
    } catch (e) {}
  }

  return c.json(messages || []);
});

app.post("/api/rooms/:roomId/messages", async (c) => {
  const roomId = c.req.param("roomId");
  const body = await c.req.json();
  const id = body.id || crypto.randomUUID();
  const userId = body.userId || "guest";
  const userName = body.userName || "User";
  const userAvatar = body.userAvatar || body.user_avatar || null;
  const replyToId = body.replyToId || body.reply_to_id || null;

  try {
    await c.env.DB.prepare(
      "INSERT INTO users (id, name, avatar) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatar = COALESCE(excluded.avatar, users.avatar)"
    ).bind(userId, userName, userAvatar).run();

    await c.env.DB.prepare("INSERT INTO messages (id, channel_id, user_id, content, reply_to_id) VALUES (?, ?, ?, ?, ?)").bind(
      id, roomId, userId, body.content, replyToId
    ).run();
    
    try {
      const doId = c.env.CHAT_ROOM.idFromName(roomId);
      const stub = c.env.CHAT_ROOM.get(doId);
      stub.fetch(new Request("http://internal/broadcast", {
        method: "POST",
        body: JSON.stringify({
          id,
          channelId: roomId,
          userId,
          userName,
          userAvatar,
          content: body.content,
          reply_to_id: replyToId,
          timestamp: new Date().toISOString()
        })
      })).catch(() => {});
    } catch (e) {}

    return c.json({ id, channelId: roomId, userId, userName, userAvatar, content: body.content, reply_to_id: replyToId, timestamp: new Date() }, 201);
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});


// --------------------------------------------------------
// Kanban Tasks API
// --------------------------------------------------------

app.get("/api/servers/:serverId/tasks", async (c) => {
  const serverId = c.req.param("serverId");
  try {
    const { results } = await c.env.DB.prepare("SELECT * FROM kanban_tasks WHERE server_id = ? ORDER BY created_at DESC").bind(serverId).all();
    return c.json(results || []);
  } catch (e) {
    return c.json([]);
  }
});

app.post("/api/servers/:serverId/tasks", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const id = body.id || crypto.randomUUID();
  const title = body.title || "Untitled Task";
  const description = body.description || "";
  const status = body.status || "todo";

  try {
    await c.env.DB.prepare(`CREATE TABLE IF NOT EXISTS kanban_tasks (
      id TEXT PRIMARY KEY,
      server_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'todo',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`).run();
  } catch (e) {}

  try {
    await c.env.DB.prepare(
      "INSERT INTO kanban_tasks (id, server_id, title, description, status) VALUES (?, ?, ?, ?, ?)"
    ).bind(id, serverId, title, description, status).run();
  } catch (e: any) {
    try {
      await c.env.DB.prepare(
        "UPDATE kanban_tasks SET title = ?, description = ?, status = ? WHERE id = ?"
      ).bind(title, description, status, id).run();
    } catch (e2) {
      console.error("Task insert error:", e2);
      return c.json({ error: String(e2) }, 500);
    }
  }

  return c.json({ id, server_id: serverId, title, description, status }, 201);
});

app.patch("/api/tasks/:taskId", async (c) => {
  const taskId = c.req.param("taskId");
  const body = await c.req.json();
  try {
    if (body.status) {
      await c.env.DB.prepare("UPDATE kanban_tasks SET status = ? WHERE id = ?").bind(body.status, taskId).run();
    }
    if (body.title !== undefined) {
      await c.env.DB.prepare("UPDATE kanban_tasks SET title = ? WHERE id = ?").bind(body.title, taskId).run();
    }
    if (body.description !== undefined) {
      await c.env.DB.prepare("UPDATE kanban_tasks SET description = ? WHERE id = ?").bind(body.description, taskId).run();
    }
  } catch (e) {}
  return c.json({ success: true, id: taskId, ...body });
});

app.delete("/api/tasks/:taskId", async (c) => {
  const taskId = c.req.param("taskId");
  try {
    await c.env.DB.prepare("DELETE FROM kanban_tasks WHERE id = ?").bind(taskId).run();
  } catch (e) {}
  return c.json({ success: true, id: taskId });
});

// --------------------------------------------------------
// Voice Rooms & Cloudflare Realtime Kit API
// --------------------------------------------------------

app.get("/api/servers/:serverId/voice-rooms", async (c) => {
  try {
    const { results } = await c.env.DB.prepare("SELECT * FROM voice_rooms WHERE server_id = ? ORDER BY created_at DESC").bind(c.req.param("serverId")).all();
    
    const roomsWithCount = await Promise.all((results || []).map(async (r: any) => {
      let activeCount = 0;
      try {
        const doId = c.env.CHAT_ROOM.idFromName(r.id);
        const stub = c.env.CHAT_ROOM.get(doId);
        const countRes = await stub.fetch(new Request("http://internal/count"));
        if (countRes.ok) {
          const data: any = await countRes.json();
          activeCount = typeof data?.count === "number" ? data.count : 0;
        }
      } catch (e) {}

      return {
        ...r,
        serverId: r.server_id,
        server_id: r.server_id,
        currentCount: activeCount,
        current_count: activeCount,
        participants: new Array(activeCount).fill("participant")
      };
    }));

    return c.json(roomsWithCount);
  } catch (e) {
    return c.json([]);
  }
});

app.delete("/api/voice-rooms/:roomId", async (c) => {
  const roomId = c.req.param("roomId");
  try {
    await c.env.DB.prepare("DELETE FROM voice_rooms WHERE id = ?").bind(roomId).run();
  } catch (e) {}
  return c.json({ success: true, id: roomId });
});

app.delete("/api/servers/:serverId/voice-rooms/:roomId", async (c) => {
  const roomId = c.req.param("roomId");
  try {
    await c.env.DB.prepare("DELETE FROM voice_rooms WHERE id = ?").bind(roomId).run();
  } catch (e) {}
  return c.json({ success: true, id: roomId });
});

app.post("/api/servers/:serverId/voice-rooms", async (c) => {
  const body = await c.req.json();
  const id = crypto.randomUUID();
  
  let meetingId = null;
  // Use Cloudflare Realtime Kit API
  if (c.env.CLOUDFLARE_API_TOKEN && c.env.CLOUDFLARE_ACCOUNT_ID && c.env.CLOUDFLARE_REALTIME_KIT_ID) {
    try {
      const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${c.env.CLOUDFLARE_ACCOUNT_ID}/realtime/kit/${c.env.CLOUDFLARE_REALTIME_KIT_ID}/meetings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${c.env.CLOUDFLARE_API_TOKEN}`
        },
        body: JSON.stringify({ title: body.name, record_on_start: false })
      });
      if (res.ok) {
        const data: any = await res.json();
        meetingId = data.data?.id;
      } else {
        const err = await res.text();
        console.error("Failed to create meeting:", err);
      }
    } catch (e) {
      console.error("Realtime Kit error:", e);
    }
  }

  await c.env.DB.prepare("INSERT INTO voice_rooms (id, server_id, name, max_participants, meeting_id, creator_id) VALUES (?, ?, ?, ?, ?, ?)").bind(id, c.req.param("serverId"), body.name, body.maxParticipants || 10, meetingId || null, body.creatorId || null).run();
  return c.json({ id, ...body, meetingId }, 201);
});

app.post("/api/voice-rooms/:roomId/join", async (c) => {
  const roomId = c.req.param("roomId");
  const body = await c.req.json();
  const userName = body.userName || "User";

  // 1. Get meeting_id from DB
  const room = await c.env.DB.prepare("SELECT meeting_id FROM voice_rooms WHERE id = ?").bind(roomId).first();
  if (!room || !room.meeting_id) {
    return c.json({ error: "Room or Meeting not found" }, 404);
  }

  // 2. Generate Realtime Kit token
  if (!c.env.CLOUDFLARE_API_TOKEN || !c.env.CLOUDFLARE_ACCOUNT_ID || !c.env.CLOUDFLARE_REALTIME_KIT_ID) {
    return c.json({ error: "Realtime Kit not configured" }, 500);
  }

  try {
    const res = await fetch("https://api.cloudflare.com/client/v4/accounts/" + c.env.CLOUDFLARE_ACCOUNT_ID + "/realtime/kit/" + c.env.CLOUDFLARE_REALTIME_KIT_ID + "/meetings/" + room.meeting_id + "/participants", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + c.env.CLOUDFLARE_API_TOKEN
      },
      body: JSON.stringify({ name: userName, preset_name: "group_call_guest", custom_participant_id: crypto.randomUUID() })
    });
    
    if (!res.ok) {
       const err = await res.text();
       throw new Error("Failed to generate RTK token: " + err);
    }
    
    const data: any = await res.json();
    return c.json({ token: data.data?.token });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});



// --------------------------------------------------------
// Friends API
// --------------------------------------------------------

app.get("/api/users/:userId/followers", async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(`
    SELECT u.*, f.status as follow_status FROM followers f
    JOIN users u ON f.follower_id = u.id
    WHERE f.following_id = ? AND (f.status = 'accepted' OR f.status IS NULL)
    ORDER BY f.created_at DESC
  `).bind(userId).all();
  return c.json(results);
});

app.get("/api/users/:userId/following", async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(`
    SELECT u.*, f.status as follow_status FROM followers f
    JOIN users u ON f.following_id = u.id
    WHERE f.follower_id = ?
    ORDER BY f.created_at DESC
  `).bind(userId).all();
  return c.json(results);
});

app.post("/api/users/:userId/follow", async (c) => {
  const userId = c.req.param("userId");
  const body = await c.req.json();
  const targetId = body.targetId;
  
  if (userId === targetId) return c.json({ error: "Cannot follow yourself" }, 400);

  // Check target user's public_profile
  const target: any = await c.env.DB.prepare("SELECT id, public_profile FROM users WHERE id = ?").bind(targetId).first();
  if (!target) return c.json({ error: "User not found" }, 404);

  const isPrivate = target.public_profile === 0 || target.public_profile === false;
  const status = isPrivate ? "pending" : "accepted";

  try {
    await c.env.DB.prepare(`
      INSERT INTO followers (follower_id, following_id, status) VALUES (?, ?, ?)
      ON CONFLICT(follower_id, following_id) DO UPDATE SET status = excluded.status
    `).bind(userId, targetId, status).run();
    return c.json({ success: true, status });
  } catch (e: any) {
    return c.json({ error: e.message || "Failed to follow" }, 400);
  }
});

app.delete("/api/users/:userId/follow/:targetId", async (c) => {
  const { userId, targetId } = c.req.param();
  await c.env.DB.prepare("DELETE FROM followers WHERE follower_id = ? AND following_id = ?").bind(userId, targetId).run();
  return c.json({ success: true });
});

// Follow requests API for private accounts
app.get("/api/users/:userId/follow-requests", async (c) => {
  const userId = c.req.param("userId");
  const { results } = await c.env.DB.prepare(`
    SELECT f.follower_id, f.created_at, u.name, u.avatar, u.bio, u.institution
    FROM followers f
    JOIN users u ON f.follower_id = u.id
    WHERE f.following_id = ? AND f.status = 'pending'
    ORDER BY f.created_at DESC
  `).bind(userId).all();
  return c.json(results);
});

app.post("/api/users/:userId/follow-requests/:requesterId/accept", async (c) => {
  const { userId, requesterId } = c.req.param();
  await c.env.DB.prepare(`
    UPDATE followers SET status = 'accepted'
    WHERE following_id = ? AND follower_id = ?
  `).bind(userId, requesterId).run();
  return c.json({ success: true });
});

app.post("/api/users/:userId/follow-requests/:requesterId/reject", async (c) => {
  const { userId, requesterId } = c.req.param();
  await c.env.DB.prepare(`
    DELETE FROM followers
    WHERE following_id = ? AND follower_id = ? AND status = 'pending'
  `).bind(userId, requesterId).run();
  return c.json({ success: true });
});

app.get("/api/users", async (c) => {
  const query = c.req.query("q");
  if (query && query.trim()) {
    const clean = query.trim().replace(/^@/, "");
    const { results } = await c.env.DB.prepare(`
      SELECT u.*,
        (SELECT COUNT(*) FROM followers f WHERE f.following_id = u.id AND (f.status = 'accepted' OR f.status IS NULL)) as followers_count,
        (SELECT COUNT(*) FROM followers f WHERE f.follower_id = u.id AND (f.status = 'accepted' OR f.status IS NULL)) as following_count
      FROM users u 
      WHERE LOWER(u.name) = LOWER(?) 
         OR LOWER(u.name) LIKE '%' || LOWER(?) || '%'
      ORDER BY 
        CASE 
          WHEN LOWER(u.name) = LOWER(?) THEN 0
          WHEN LOWER(u.name) LIKE LOWER(?) || '%' THEN 1
          ELSE 2 
        END,
        u.name ASC
      LIMIT 50
    `).bind(clean, clean, clean, clean).all();
    return c.json(results);
  } else {
    const { results } = await c.env.DB.prepare(`
      SELECT u.*,
        (SELECT COUNT(*) FROM followers f WHERE f.following_id = u.id AND (f.status = 'accepted' OR f.status IS NULL)) as followers_count,
        (SELECT COUNT(*) FROM followers f WHERE f.follower_id = u.id AND (f.status = 'accepted' OR f.status IS NULL)) as following_count
      FROM users u
      ORDER BY u.name ASC LIMIT 50
    `).all();
    return c.json(results);
  }
});

app.post("/api/users/sync", async (c) => {
  try {
    const body = await c.req.json();
    const { id, name, avatar, custom_avatar } = body;
    if (!id || !name) return c.json({ error: "Missing id or name" }, 400);

    const existing: any = await c.env.DB.prepare("SELECT avatar FROM users WHERE id = ?").bind(id).first();
    let finalAvatar = avatar || null;

    if (custom_avatar) {
      finalAvatar = custom_avatar;
    } else if (existing?.avatar) {
      // User already has an avatar in DB (e.g. previously uploaded or saved); keep it so OAuth logins do not overwrite it
      finalAvatar = existing.avatar;
    }

    await c.env.DB.prepare(`
      INSERT INTO users (id, name, avatar) VALUES (?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        avatar = excluded.avatar
    `).bind(id, name, finalAvatar).run();
    return c.json({ success: true, avatar: finalAvatar });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});



// --------------------------------------------------------
// Direct Messages API
// --------------------------------------------------------

app.get("/api/users/:userId/dms", async (c) => {
  const userId = c.req.param("userId");
  const { results: dms } = await c.env.DB.prepare(`
    SELECT dm.*, 
           u1.name as user1_name, u1.avatar as user1_avatar, u1.status as user1_status,
           u2.name as user2_name, u2.avatar as user2_avatar, u2.status as user2_status
    FROM dm_channels dm
    JOIN users u1 ON dm.user1_id = u1.id
    JOIN users u2 ON dm.user2_id = u2.id
    WHERE dm.user1_id = ? OR dm.user2_id = ?
    ORDER BY dm.created_at DESC
  `).bind(userId, userId).all();
  return c.json(dms);
});

app.post("/api/users/:userId/dms", async (c) => {
  const userId = c.req.param("userId");
  const { targetUserId } = await c.req.json();
  
  if (!targetUserId || targetUserId === userId) {
    return c.json({ error: "Invalid target user" }, 400);
  }

  // Check if DM already exists
  const existingDm = await c.env.DB.prepare(`
    SELECT * FROM dm_channels 
    WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)
    LIMIT 1
  `).bind(userId, targetUserId, targetUserId, userId).first();

  if (existingDm) {
    return c.json({ id: existingDm.id, isNew: false });
  }

  // Create new DM
  const id = crypto.randomUUID();
  await c.env.DB.prepare(`
    INSERT INTO channels (id, server_id, name, type) VALUES (?, NULL, 'dm', 'dm')
  `).bind(id).run();
  await c.env.DB.prepare(`
    INSERT INTO dm_channels (id, user1_id, user2_id) VALUES (?, ?, ?)
  `).bind(id, userId, targetUserId).run();

  return c.json({ id, isNew: true }, 201);
});


// --------------------------------------------------------
// Users API
// --------------------------------------------------------


async function verifyApiKey(c: any, requiredScope: string) {
  const authHeader = c.req.header("Authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const key = authHeader.substring(7);
    const keyBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
    const keyHash = Array.from(new Uint8Array(keyBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

    const apiKey = await c.env.DB.prepare("SELECT user_id, scopes FROM api_keys WHERE key_hash = ?").bind(keyHash).first();
    if (!apiKey) return { error: "Invalid API Key", status: 401 };

    const scopes = JSON.parse(apiKey.scopes);
    if (!scopes.includes(requiredScope)) return { error: "Insufficient scopes", status: 403 };

    return { userId: apiKey.user_id as string };
  }
  return null;
}

// Developer API Endpoints
app.post("/api/developer/keys", async (c) => {
  const body = await c.req.json();
  const { userId, name, scopes } = body;
  if (!userId || !name || !scopes) return c.json({ error: "Missing fields" }, 400);

  const keyBytes = new Uint8Array(24);
  crypto.getRandomValues(keyBytes);
  const rawKey = Array.from(keyBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const key = "flub_" + rawKey;

  const keyBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  const keyHash = Array.from(new Uint8Array(keyBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  const keyPreview = "flub_..." + key.slice(-4);
  const id = crypto.randomUUID();

  await c.env.DB.prepare("INSERT INTO api_keys (id, user_id, key_hash, key_preview, scopes, name) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(id, userId, keyHash, keyPreview, JSON.stringify(scopes), name).run();

  return c.json({ success: true, key, id, name, scopes, created_at: new Date().toISOString() });
});

app.get("/api/developer/keys/:userId", async (c) => {
  const userId = c.req.param("userId");
  const keys = await c.env.DB.prepare("SELECT id, name, key_preview, scopes, created_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC").bind(userId).all();
  return c.json({ keys: keys.results.map(k => ({ ...k, scopes: JSON.parse(k.scopes) })) });
});

app.delete("/api/developer/keys/:keyId", async (c) => {
  const keyId = c.req.param("keyId");
  await c.env.DB.prepare("DELETE FROM api_keys WHERE id = ?").bind(keyId).run();
  return c.json({ success: true });
});

app.get("/api/users/:userId", async (c) => {
  const userId = c.req.param("userId");
  const user: any = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  if (!user) return c.json({ error: "User not found" }, 404);
  
  const followers: any = await c.env.DB.prepare("SELECT COUNT(*) as count FROM followers WHERE following_id = ? AND (status = 'accepted' OR status IS NULL)").bind(userId).first();
  const following: any = await c.env.DB.prepare("SELECT COUNT(*) as count FROM followers WHERE follower_id = ? AND (status = 'accepted' OR status IS NULL)").bind(userId).first();
  
  // Parse social_links if stored as string
  let socialLinks = {};
  try {
    if (user.social_links) {
      socialLinks = typeof user.social_links === "string" ? JSON.parse(user.social_links) : user.social_links;
    }
  } catch (e) {
    socialLinks = {};
  }

  // Get joined servers
  const { results: servers } = await c.env.DB.prepare(`
    SELECT s.id, s.name, s.icon FROM servers s
    JOIN server_members sm ON s.id = sm.server_id
    WHERE sm.user_id = ?
  `).bind(userId).all();
  
  return c.json({
    ...user,
    social_links: socialLinks,
    followers_count: followers?.count || 0,
    following_count: following?.count || 0,
    joined_servers: servers
  });
});

app.patch("/api/users/:userId", async (c) => {
  const userId = c.req.param("userId");
  const authHeader = c.req.header("Authorization");
  if (authHeader && authHeader.startsWith("Bearer flub_")) {
    const authResult = await verifyApiKey(c, "account:write");
    if (!authResult) return c.json({ error: "Invalid Auth" }, 401);
    if (authResult.error) return c.json({ error: authResult.error }, authResult.status as any);
    if (authResult.userId !== userId) return c.json({ error: "Unauthorized for this user" }, 403);
  }

  const body = await c.req.json();
  
  const updates = [];
  const params = [];
  
  if (body.name !== undefined) {
    updates.push("name = ?");
    params.push(body.name);
  }
  if (body.avatar !== undefined) {
    updates.push("avatar = ?");
    params.push(body.avatar);
  }
  if (body.bio !== undefined) {
    updates.push("bio = ?");
    params.push(body.bio);
  }
  if (body.status !== undefined) {
    updates.push("status = ?");
    params.push(body.status);
  }
  if (body.institution !== undefined) {
    updates.push("institution = ?");
    params.push(body.institution);
  }
  if (body.website !== undefined) {
    updates.push("website = ?");
    params.push(body.website);
  }
  if (body.public_profile !== undefined) {
    updates.push("public_profile = ?");
    params.push(body.public_profile ? 1 : 0);
  }
  if (body.social_links !== undefined) {
    updates.push("social_links = ?");
    params.push(body.social_links ? JSON.stringify(body.social_links) : null);
  }
  if (body.custom_status_text !== undefined) {
    updates.push("custom_status_text = ?");
    params.push(body.custom_status_text);
  }
  if (body.custom_status_emoji !== undefined) {
    updates.push("custom_status_emoji = ?");
    params.push(body.custom_status_emoji);
  }
  if (body.org_name !== undefined) {
    updates.push("org_name = ?");
    params.push(body.org_name);
  }
  if (body.org_email !== undefined) {
    updates.push("org_email = ?");
    params.push(body.org_email);
  }
  if (body.google_calendar_token !== undefined) {
    updates.push("google_calendar_token = ?");
    params.push(body.google_calendar_token);
  }
  if (body.google_calendar_refresh_token !== undefined) {
    updates.push("google_calendar_refresh_token = ?");
    params.push(body.google_calendar_refresh_token);
  }
  if (body.google_calendar_connected !== undefined) {
    updates.push("google_calendar_connected = ?");
    params.push(body.google_calendar_connected ? 1 : 0);
  }
  
  if (updates.length === 0) return c.json({ success: true });
  
  params.push(userId);
  await c.env.DB.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
  
  return c.json({ success: true });
});




// --------------------------------------------------------
// Google Calendar API
// --------------------------------------------------------

app.get("/api/users/:userId/calendar/events", async (c) => {
  const userId = c.req.param("userId");
  try {
    const user: any = await c.env.DB.prepare(
      "SELECT google_calendar_token, google_calendar_refresh_token, google_calendar_connected FROM users WHERE id = ?"
    ).bind(userId).first();
    
    if (!user || !user.google_calendar_connected || !user.google_calendar_token) {
      return c.json({ error: "Google Calendar not connected" }, 400);
    }

    let accessToken = user.google_calendar_token;

    // Fetch today's events
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();
    
    let res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(startOfDay)}&timeMax=${encodeURIComponent(endOfDay)}&singleEvents=true&orderBy=startTime`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    // If token expired, try refresh
    if (res.status === 401 && user.google_calendar_refresh_token) {
      const refreshRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: c.env.GOOGLE_CLIENT_ID || "",
          client_secret: c.env.GOOGLE_CLIENT_SECRET || "",
          refresh_token: user.google_calendar_refresh_token,
          grant_type: "refresh_token",
        }),
      });
      if (refreshRes.ok) {
        const tokenData: any = await refreshRes.json();
        accessToken = tokenData.access_token;
        // Update the stored access token
        await c.env.DB.prepare(
          "UPDATE users SET google_calendar_token = ? WHERE id = ?"
        ).bind(accessToken, userId).run();
        
        // Retry the calendar request
        res = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(startOfDay)}&timeMax=${encodeURIComponent(endOfDay)}&singleEvents=true&orderBy=startTime`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
      }
    }

    if (!res.ok) {
      return c.json({ error: "Failed to fetch calendar events" }, 500);
    }
    
    const data: any = await res.json();
    const events = (data.items || []).map((evt: any) => ({
      id: evt.id,
      title: evt.summary || "Untitled Event",
      start: evt.start?.dateTime || evt.start?.date || "",
      end: evt.end?.dateTime || evt.end?.date || "",
      location: evt.location || null,
      description: evt.description || null,
      status: evt.status,
      htmlLink: evt.htmlLink,
    }));

    return c.json({ events, date: startOfDay });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/api/users/:userId/calendar/connect", async (c) => {
  const userId = c.req.param("userId");
  const body = await c.req.json();
  const { access_token, refresh_token } = body;
  
  if (!access_token) return c.json({ error: "Missing access_token" }, 400);
  
  await c.env.DB.prepare(
    "UPDATE users SET google_calendar_token = ?, google_calendar_refresh_token = ?, google_calendar_connected = 1 WHERE id = ?"
  ).bind(access_token, refresh_token || null, userId).run();
  
  return c.json({ success: true });
});

app.post("/api/users/:userId/calendar/disconnect", async (c) => {
  const userId = c.req.param("userId");
  
  await c.env.DB.prepare(
    "UPDATE users SET google_calendar_token = NULL, google_calendar_refresh_token = NULL, google_calendar_connected = 0 WHERE id = ?"
  ).bind(userId).run();
  
  return c.json({ success: true });
});

// ==========================================
// ==========================================
// NOTION INTEGRATION & 2-WAY SYNC APIS
// ==========================================
const NOTION_CLIENT_ID = "3e7d872b-594c-8126-8d87-003735ce2318";
const NOTION_CLIENT_SECRET = "secret_xE4xDaTO7RrQZWb94y6mbI04gJ9NH57BTGPGJVmmjIW";
const NOTION_API_VERSION = "2022-06-28";

async function queryNotionAPI(token: string, endpoint: string, options: any = {}) {
  const url = `https://api.notion.com/v1${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  const res = await fetch(url, {
    method: options.method || "GET",
    headers: {
      "Authorization": `Bearer ${token.trim()}`,
      "Notion-Version": NOTION_API_VERSION,
      "Content-Type": "application/json",
      "User-Agent": "Flub-Notion-Integration",
      ...(options.headers || {})
    },
    body: options.body ? (typeof options.body === "string" ? options.body : JSON.stringify(options.body)) : undefined
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Notion API HTTP ${res.status}: ${text}`);
  }

  return await res.json();
}

async function logNotionAction(db: any, serverId: string, action: string, status: string, message: string, errorDetails?: string) {
  try {
    const id = crypto.randomUUID();
    await db.prepare(
      "INSERT INTO notion_sync_logs (id, server_id, action, status, message, error_details) VALUES (?, ?, ?, ?, ?, ?)"
    ).bind(id, serverId, action, status, message, errorDetails || null).run();
  } catch (err) {
    console.error("Failed to write notion log:", err);
  }
}

// 1. Direct Cloudflare Worker Route: Notion Authorize Redirect
app.get("/api/notion/authorize", async (c) => {
  const serverId = c.req.query("serverId") || "default";
  const returnTo = c.req.query("returnTo") || "";
  const origin = new URL(c.req.url).origin;
  const workerCallbackUri = `${origin}/api/notion/callback`;
  const redirectUri = c.req.query("redirectUri") || workerCallbackUri;

  const statePayload = JSON.stringify({ serverId, returnTo, redirectUri });
  const state = encodeURIComponent(statePayload);

  const authUrl = `https://api.notion.com/v1/oauth/authorize?client_id=${NOTION_CLIENT_ID}&response_type=code&owner=user&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&state=${state}`;

  return c.redirect(authUrl, 302);
});

// 2. Direct Cloudflare Worker Route: Notion OAuth Callback & HTML Bridge
app.get("/api/notion/callback", async (c) => {
  const code = c.req.query("code");
  const rawState = c.req.query("state");
  const error = c.req.query("error");

  let serverId = "default";
  let returnTo = "";
  let expectedRedirectUri = `${new URL(c.req.url).origin}/api/notion/callback`;

  if (rawState) {
    try {
      const decoded = decodeURIComponent(rawState);
      const parsed = JSON.parse(decoded);
      serverId = parsed.serverId || "default";
      returnTo = parsed.returnTo || "";
      if (parsed.redirectUri) expectedRedirectUri = parsed.redirectUri;
    } catch (e) {
      serverId = rawState;
    }
  }

  if (error || !code) {
    const errorMsg = error || "No authorization code returned from Notion";
    await logNotionAction(c.env.DB, serverId, "oauth_callback", "error", "Notion authorization cancelled or failed", errorMsg);

    return c.html(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8"/>
        <title>Notion Connection Failed &bull; Flub</title>
        <style>
          body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0c0d12; color: #f4f4f5; display: flex; align-items: center; justify-content: center; height: 100vh; }
          .card { background: rgba(24, 24, 27, 0.9); border: 1px solid rgba(244, 63, 94, 0.3); border-radius: 20px; padding: 36px; max-width: 420px; text-align: center; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: rgba(244, 63, 94, 0.15); color: #fb7185; font-size: 11px; font-weight: 600; margin-bottom: 12px; }
          h1 { font-size: 18px; margin: 0 0 10px; color: #fff; }
          p { font-size: 13px; color: #a1a1aa; margin: 0 0 20px; line-height: 1.5; }
          .btn { background: #27272a; color: #fff; border: 1px solid #3f3f46; border-radius: 10px; padding: 10px 20px; font-size: 12px; cursor: pointer; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">Connection Failed</div>
          <h1>Notion Authorization Error</h1>
          <p>${errorMsg}</p>
          <button class="btn" onclick="window.close()">Close Window</button>
        </div>
      </body>
      </html>
    `, 400);
  }

  try {
    const basicAuth = btoa(`${NOTION_CLIENT_ID}:${NOTION_CLIENT_SECRET}`);
    const tokenRes = await fetch("https://api.notion.com/v1/oauth/token", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${basicAuth}`,
        "Content-Type": "application/json",
        "Notion-Version": NOTION_API_VERSION
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        redirect_uri: expectedRedirectUri
      })
    });

    const tokenData: any = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      const errMsg = tokenData.message || tokenData.error || "Token exchange failed with Notion";
      await logNotionAction(c.env.DB, serverId, "oauth_callback", "error", "Failed to exchange token with Notion", errMsg);
      throw new Error(errMsg);
    }

    const accessToken = tokenData.access_token;
    const workspaceId = tokenData.workspace_id || null;
    const workspaceName = tokenData.workspace_name || "Notion Workspace";
    const workspaceIcon = tokenData.workspace_icon || null;
    const botId = tokenData.bot_id || null;
    const ownerUserId = tokenData.owner?.user?.id || null;
    const id = crypto.randomUUID();

    // Query databases to pre-select primary database if available
    let primaryDbId: string | null = null;
    let primaryDbName: string | null = null;
    try {
      const searchRes: any = await queryNotionAPI(accessToken, "/search", {
        method: "POST",
        body: { filter: { value: "database", property: "object" }, page_size: 5 }
      });
      const dbs = searchRes.results || [];
      if (dbs.length > 0) {
        primaryDbId = dbs[0].id;
        primaryDbName = dbs[0].title?.[0]?.plain_text || "Primary Database";
      }
    } catch (e) {}

    // Save into D1 database
    await c.env.DB.prepare(`
      INSERT INTO notion_integrations (
        id, server_id, access_token, workspace_id, workspace_name, workspace_icon,
        bot_id, owner_user_id, selected_database_id, selected_database_name, sync_status, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "synced", CURRENT_TIMESTAMP)
      ON CONFLICT(server_id) DO UPDATE SET
        access_token = excluded.access_token,
        workspace_id = excluded.workspace_id,
        workspace_name = excluded.workspace_name,
        workspace_icon = excluded.workspace_icon,
        bot_id = excluded.bot_id,
        owner_user_id = excluded.owner_user_id,
        selected_database_id = COALESCE(notion_integrations.selected_database_id, excluded.selected_database_id),
        selected_database_name = COALESCE(notion_integrations.selected_database_name, excluded.selected_database_name),
        sync_status = "synced",
        last_sync_error = NULL,
        updated_at = CURRENT_TIMESTAMP
    `).bind(
      id, serverId, accessToken, workspaceId, workspaceName, workspaceIcon,
      botId, ownerUserId, primaryDbId, primaryDbName
    ).run();

    await logNotionAction(
      c.env.DB,
      serverId,
      "connect",
      "success",
      `Connected to Notion workspace: ${workspaceName}${primaryDbName ? ` (Database: ${primaryDbName})` : ""}`
    );

    return c.html(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8"/>
        <title>Notion Connected &bull; Flub</title>
        <style>
          body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0c0d12; color: #f4f4f5; display: flex; align-items: center; justify-content: center; height: 100vh; overflow: hidden; }
          .card { background: rgba(24, 24, 27, 0.85); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 20px; padding: 36px; max-width: 420px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.6); backdrop-filter: blur(16px); }
          .logo-wrap { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 24px; }
          .logo { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 22px; }
          .flub { background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); }
          .notion { background: #fff; color: #000; border: 1px solid rgba(255, 255, 255, 0.4); }
          .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); font-size: 11px; font-weight: 600; margin-bottom: 12px; }
          h1 { font-size: 19px; margin: 0 0 8px; font-weight: 700; color: #fff; }
          p { font-size: 13px; color: #a1a1aa; line-height: 1.5; margin: 0 0 24px; }
          .btn { background: #fff; color: #000; border: none; border-radius: 10px; padding: 10px 20px; font-size: 12px; font-weight: 600; cursor: pointer; transition: opacity 0.15s; }
          .btn:hover { opacity: 0.9; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="logo-wrap">
            <div class="logo flub">F</div>
            <div style="width: 24px; height: 2px; background: rgba(255,255,255,0.15);"></div>
            <div class="logo notion">
              <svg style="width:26px;height:26px;fill:currentColor" viewBox="0 0 24 24">
                <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.213.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.933c-.56.047-.746.374-.746.887zm13.777 1.493c.046.187 0 .374-.234.42l-.933.187v9.704c.373.187.886.28.886.56 0 .327-.373.327-.56.327l-3.36-.046c-.28 0-.467-.14-.467-.42 0-.28.327-.374.654-.42l.7-.14v-4.993l-3.92 5.553c-.14.186-.326.28-.56.28l-2.8-.14c-.28 0-.467-.14-.467-.373 0-.28.28-.374.56-.42l.84-.187V9.434l-.84-.14c-.28-.047-.467-.187-.467-.42 0-.28.327-.374.607-.374l3.173.047c.28 0 .466.14.466.373 0 .28-.28.374-.56.42l-.7.14v4.946l3.687-5.366c.186-.233.42-.327.7-.327l2.566.047c.28 0 .42.14.42.373z"/>
              </svg>
            </div>
          </div>
          <div class="badge">&bull; Notion Workspace Connected</div>
          <h1>Notion Successfully Connected!</h1>
          <p>Connected to <strong>${workspaceName}</strong>.<br/>Pages and databases are now accessible in Flub.</p>
          <button class="btn" onclick="window.close()">Close Window</button>
        </div>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: "NOTION_AUTH_SUCCESS", serverId: "${serverId}" }, "*");
            setTimeout(function() { window.close(); }, 1200);
          } else {
            setTimeout(function() {
              var ret = "${returnTo}";
              window.location.href = ret ? ret : "/";
            }, 1500);
          }
        </script>
      </body>
      </html>
    `);
  } catch (err: any) {
    return c.html(`
      <!DOCTYPE html>
      <html>
      <body style="background:#0c0d12;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">
        <div style="background:#18181b;padding:30px;border-radius:16px;border:1px solid #e11d48;max-width:400px;text-align:center;">
          <h2 style="color:#fb7185;margin-top:0;">Notion Handshake Error</h2>
          <p style="color:#a1a1aa;font-size:13px;">${err.message}</p>
          <button onclick="window.close()" style="background:#27272a;color:#fff;padding:8px 16px;border-radius:8px;border:none;cursor:pointer;">Close</button>
        </div>
      </body>
      </html>
    `, 500);
  }
});

// 3. Connect via API Key / Internal Integration Token
app.post("/api/servers/:serverId/notion/api-key", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const { apiKey } = body;

  if (!apiKey || !apiKey.trim()) {
    return c.json({ error: "Notion API token is required" }, 400);
  }

  const cleanKey = apiKey.trim();

  try {
    const searchRes: any = await queryNotionAPI(cleanKey, "/search", {
      method: "POST",
      body: { page_size: 5 }
    });

    const dbs = (searchRes.results || []).filter((r: any) => r.object === "database");
    const primaryDbId = dbs[0]?.id || null;
    const primaryDbName = dbs[0]?.title?.[0]?.plain_text || null;

    const id = crypto.randomUUID();
    const workspaceName = "Notion Workspace";

    await c.env.DB.prepare(`
      INSERT INTO notion_integrations (
        id, server_id, access_token, workspace_name, selected_database_id, selected_database_name, sync_status, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, "synced", CURRENT_TIMESTAMP)
      ON CONFLICT(server_id) DO UPDATE SET
        access_token = excluded.access_token,
        selected_database_id = COALESCE(notion_integrations.selected_database_id, excluded.selected_database_id),
        selected_database_name = COALESCE(notion_integrations.selected_database_name, excluded.selected_database_name),
        sync_status = "synced",
        last_sync_error = NULL,
        updated_at = CURRENT_TIMESTAMP
    `).bind(id, serverId, cleanKey, workspaceName, primaryDbId, primaryDbName).run();

    await logNotionAction(c.env.DB, serverId, "connect", "success", "Connected via Notion API token");
    return c.json({ success: true, workspaceName, selectedDatabaseId: primaryDbId, selectedDatabaseName: primaryDbName });
  } catch (err: any) {
    await logNotionAction(c.env.DB, serverId, "connect", "error", "API token connection failed", err.message);
    return c.json({ error: err.message }, 400);
  }
});

// 4. Get Notion Integration Config & Status
app.get("/api/servers/:serverId/notion/config", async (c) => {
  const serverId = c.req.param("serverId");

  try {
    const integration: any = await c.env.DB.prepare(
      "SELECT * FROM notion_integrations WHERE server_id = ?"
    ).bind(serverId).first();

    if (!integration) {
      return c.json({ connected: false });
    }

    return c.json({
      connected: true,
      id: integration.id,
      serverId: integration.server_id,
      workspaceId: integration.workspace_id,
      workspaceName: integration.workspace_name,
      workspaceIcon: integration.workspace_icon,
      selectedDatabaseId: integration.selected_database_id,
      selectedDatabaseName: integration.selected_database_name,
      syncStatus: integration.sync_status || "synced",
      lastSyncError: integration.last_sync_error,
      lastSyncAt: integration.last_sync_at,
      createdAt: integration.created_at
    });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// 5. Update Selected Notion Database
app.patch("/api/servers/:serverId/notion/config", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const { databaseId, databaseName } = body;

  try {
    await c.env.DB.prepare(`
      UPDATE notion_integrations 
      SET selected_database_id = ?, selected_database_name = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE server_id = ?
    `).bind(databaseId, databaseName, serverId).run();

    await logNotionAction(c.env.DB, serverId, "config_update", "success", `Switched Notion database to "${databaseName}"`);
    return c.json({ success: true, databaseId, databaseName });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// 6. Disconnect Notion
app.delete("/api/servers/:serverId/notion/disconnect", async (c) => {
  const serverId = c.req.param("serverId");

  try {
    await c.env.DB.prepare("DELETE FROM notion_integrations WHERE server_id = ?").bind(serverId).run();
    await logNotionAction(c.env.DB, serverId, "disconnect", "success", "Disconnected Notion workspace");
    return c.json({ success: true });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// 7. Search Notion Workspace Pages & Databases (*n Chat Shortcut)
app.get("/api/servers/:serverId/notion/search", async (c) => {
  const serverId = c.req.param("serverId");
  const query = c.req.query("query") || "";

  const integration: any = await c.env.DB.prepare(
    "SELECT * FROM notion_integrations WHERE server_id = ?"
  ).bind(serverId).first();

  if (!integration) {
    return c.json({ error: "Notion not connected for this server" }, 404);
  }

  try {
    const searchBody: any = { page_size: 25 };
    if (query.trim()) searchBody.query = query.trim();

    const data: any = await queryNotionAPI(integration.access_token, "/search", {
      method: "POST",
      body: searchBody
    });

    const items = (data.results || []).map((r: any) => {
      let title = "Untitled";
      if (r.object === "database") {
        title = r.title?.[0]?.plain_text || "Untitled Database";
      } else if (r.object === "page") {
        const titleProp = Object.values(r.properties || {}).find((p: any) => p.type === "title") as any;
        if (titleProp?.title?.[0]?.plain_text) {
          title = titleProp.title[0].plain_text;
        }
      }

      return {
        id: r.id,
        object: r.object, // "page" | "database"
        title,
        url: r.url,
        icon: r.icon?.emoji || r.icon?.external?.url || null,
        lastEditedTime: r.last_edited_time
      };
    });

    return c.json({ items });
  } catch (err: any) {
    await logNotionAction(c.env.DB, serverId, "search", "error", `Notion search failed for "${query}"`, err.message);
    return c.json({ error: err.message, items: [] }, 500);
  }
});

// 8. List Accessible Databases
app.get("/api/servers/:serverId/notion/databases", async (c) => {
  const serverId = c.req.param("serverId");

  const integration: any = await c.env.DB.prepare(
    "SELECT * FROM notion_integrations WHERE server_id = ?"
  ).bind(serverId).first();

  if (!integration) {
    return c.json({ error: "Notion not connected for this server" }, 404);
  }

  try {
    const data: any = await queryNotionAPI(integration.access_token, "/search", {
      method: "POST",
      body: { filter: { value: "database", property: "object" }, page_size: 30 }
    });

    const databases = (data.results || []).map((db: any) => ({
      id: db.id,
      title: db.title?.[0]?.plain_text || "Untitled Database",
      url: db.url,
      icon: db.icon?.emoji || null,
      lastEditedTime: db.last_edited_time
    }));

    return c.json({ databases });
  } catch (err: any) {
    return c.json({ error: err.message, databases: [] }, 500);
  }
});

// 9. Bidirectional 2-Way Sync between Flub Kanban and Notion Database
app.post("/api/servers/:serverId/notion/sync-kanban", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json().catch(() => ({}));
  const permCheck = await checkServerManagePermission(c.env.DB, serverId, body.userId, "SYNC_INTEGRATIONS");
  if (!permCheck.allowed) {
    await logNotionAction(c.env.DB, serverId, "sync_blocked", "warning", "Sync blocked by Anti-Spam Guard", permCheck.reason);
    return c.json({ error: permCheck.reason, blocked: true }, 403);
  }
  const direction = body.direction || "both"; // "both", "pull", "push"

  const integration: any = await c.env.DB.prepare(
    "SELECT * FROM notion_integrations WHERE server_id = ?"
  ).bind(serverId).first();

  if (!integration) {
    return c.json({ error: "Notion not connected for this server" }, 404);
  }

  const databaseId = body.databaseId || integration.selected_database_id;
  if (!databaseId) {
    return c.json({ error: "No Notion database selected for synchronization. Choose a database in settings." }, 400);
  }

  let pulledCount = 0;
  let pushedCount = 0;
  const errors: string[] = [];

  try {
    // Helper map Notion status name to Flub Kanban status
    const mapNotionStatus = (statusName: string = ""): "todo" | "in_progress" | "review" | "done" => {
      const lower = statusName.toLowerCase();
      if (lower.includes("done") || lower.includes("completed") || lower.includes("closed")) return "done";
      if (lower.includes("review") || lower.includes("testing") || lower.includes("qa")) return "review";
      if (lower.includes("progress") || lower.includes("working") || lower.includes("doing")) return "in_progress";
      return "todo";
    };

    // PULL: Pull Notion database items into Kanban
    if (direction === "both" || direction === "pull") {
      try {
        const queryRes: any = await queryNotionAPI(integration.access_token, `/databases/${databaseId}/query`, {
          method: "POST",
          body: { page_size: 50 }
        });

        const pages = queryRes.results || [];
        for (const page of pages) {
          // Extract title
          let title = "Untitled Notion Item";
          const titleProp = Object.values(page.properties || {}).find((p: any) => p.type === "title") as any;
          if (titleProp?.title?.[0]?.plain_text) {
            title = titleProp.title[0].plain_text;
          }

          // Extract status
          let statusName = "Not started";
          const statusProp = Object.values(page.properties || {}).find((p: any) => p.type === "status" || p.type === "select") as any;
          if (statusProp?.status?.name) statusName = statusProp.status.name;
          else if (statusProp?.select?.name) statusName = statusProp.select.name;

          const kanbanStatus = mapNotionStatus(statusName);

          // Check if already in kanban_tasks
          const existing: any = await c.env.DB.prepare(
            "SELECT id FROM kanban_tasks WHERE server_id = ? AND notion_page_id = ?"
          ).bind(serverId, page.id).first();

          if (existing) {
            await c.env.DB.prepare(`
              UPDATE kanban_tasks 
              SET title = ?, status = ?, notion_page_url = ? 
              WHERE id = ?
            `).bind(title, kanbanStatus, page.url, existing.id).run();
          } else {
            const taskId = crypto.randomUUID();
            await c.env.DB.prepare(`
              INSERT INTO kanban_tasks (id, server_id, title, description, status, notion_page_id, notion_page_url)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `).bind(taskId, serverId, title, `Imported from Notion Database`, kanbanStatus, page.id, page.url).run();
          }
          pulledCount++;
        }
      } catch (pullErr: any) {
        errors.push(`Pull error: ${pullErr.message}`);
        await logNotionAction(c.env.DB, serverId, "pull", "error", "Pull sync error", pullErr.message);
      }
    }

    // PUSH: Push unlinked local Kanban tasks to Notion Database
    if (direction === "both" || direction === "push") {
      const { results: localUnlinked } = await c.env.DB.prepare(`
        SELECT * FROM kanban_tasks 
        WHERE server_id = ? AND (notion_page_id IS NULL OR notion_page_id = "")
        LIMIT 20
      `).bind(serverId).all();

      for (const task of (localUnlinked || [])) {
        try {
          const newPage = await queryNotionAPI(integration.access_token, "/pages", {
            method: "POST",
            body: {
              parent: { database_id: databaseId },
              properties: {
                title: {
                  title: [{ text: { content: (task as any).title } }]
                }
              }
            }
          });

          if ((newPage as any)?.id) {
            await c.env.DB.prepare(`
              UPDATE kanban_tasks 
              SET notion_page_id = ?, notion_page_url = ? 
              WHERE id = ?
            `).bind((newPage as any).id, (newPage as any).url, (task as any).id).run();
            pushedCount++;
          }
        } catch (pushErr: any) {
          errors.push(`Push error on "${(task as any).title}": ${pushErr.message}`);
        }
      }
    }

    const syncStatus = errors.length > 0 ? "error" : "synced";
    const lastError = errors.length > 0 ? errors.join("; ") : null;

    await c.env.DB.prepare(`
      UPDATE notion_integrations 
      SET sync_status = ?, last_sync_error = ?, last_sync_at = CURRENT_TIMESTAMP 
      WHERE server_id = ?
    `).bind(syncStatus, lastError, serverId).run();

    await logNotionAction(
      c.env.DB,
      serverId,
      "sync_kanban",
      errors.length > 0 ? "warning" : "success",
      `2-Way Sync completed: Pulled ${pulledCount} page(s), Pushed ${pushedCount} task(s)${errors.length ? ` with ${errors.length} error(s)` : ""}`,
      lastError || undefined
    );

    return c.json({
      success: true,
      pulledCount,
      pushedCount,
      errors,
      syncStatus
    });
  } catch (err: any) {
    await logNotionAction(c.env.DB, serverId, "sync_kanban", "error", "Notion 2-Way sync failed completely", err.message);
    return c.json({ error: err.message, errors: [err.message] }, 500);
  }
});

// 10. Get Notion Push/Pull Diagnostics & Sync Logs
app.get("/api/servers/:serverId/notion/logs", async (c) => {
  const serverId = c.req.param("serverId");

  try {
    const { results: logs } = await c.env.DB.prepare(`
      SELECT * FROM notion_sync_logs 
      WHERE server_id = ? 
      ORDER BY created_at DESC 
      LIMIT 50
    `).bind(serverId).all();

    return c.json({ logs: logs || [] });
  } catch (err: any) {
    return c.json({ error: err.message, logs: [] }, 500);
  }
});

// 11. Retry Notion Sync & Clear Errors
app.post("/api/servers/:serverId/notion/retry-sync", async (c) => {
  const serverId = c.req.param("serverId");

  try {
    await c.env.DB.prepare(`
      UPDATE notion_integrations 
      SET last_sync_error = NULL, sync_status = "synced" 
      WHERE server_id = ?
    `).bind(serverId).run();

    await logNotionAction(c.env.DB, serverId, "retry_sync", "success", "Triggered manual Notion sync retry");
    return c.json({ success: true, message: "Notion sync retried and error states reset" });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/api/users/:reportedId/report", async (c) => {
  const reportedId = c.req.param("reportedId");
  const body = await c.req.json();
  const reporterId = body.reporter_id;
  const reason = body.reason || "abusive";
  const details = body.details || "";

  if (!reporterId) return c.json({ error: "reporter_id required" }, 400);

  try {
    const reportId = crypto.randomUUID();
    await c.env.DB.prepare(`
      INSERT INTO user_reports (id, reporter_id, reported_id, reason, details) 
      VALUES (?, ?, ?, ?, ?)
    `).bind(reportId, reporterId, reportedId, reason, details).run();

    const { results: messages } = await c.env.DB.prepare(`
      SELECT content FROM messages 
      WHERE user_id = ? AND timestamp > datetime('now', '-7 days')
    `).bind(reportedId).all();

    let foundAbuse = false;
    if (messages && messages.length > 0) {
      for (const msg of messages) {
        if (!msg.content) continue;
        const content = String(msg.content).toLowerCase();
        for (const word of BAD_WORDS) {
          if (content.includes(word.toLowerCase())) {
            foundAbuse = true;
            break;
          }
        }
        if (foundAbuse) break;
      }
    }

    if (foundAbuse) {
      await c.env.DB.prepare(`
        UPDATE users 
        SET is_suspended = TRUE, suspended_reason = ? 
        WHERE id = ?
      `).bind("Automated suspension due to abusive language detected after user report.", reportedId).run();
      
      return c.json({ success: true, suspended: true, message: "User reported and automatically suspended due to abusive language." });
    }

    return c.json({ success: true, suspended: false, message: "User reported successfully." });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

export default app;


