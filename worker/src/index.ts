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
    SELECT s.*, COUNT(sm.user_id) as member_count 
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
      (SELECT COUNT(*) FROM server_members WHERE server_id = s.id) as member_count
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

  await c.env.DB.prepare("DELETE FROM server_members WHERE server_id = ? AND user_id = ?").bind(serverId, userId).run();
  return c.json({ success: true });
});

app.delete("/api/servers/:serverId", async (c) => {
  const serverId = c.req.param("serverId");
  await c.env.DB.prepare("DELETE FROM servers WHERE id = ?").bind(serverId).run();
  return c.json({ success: true });
});

app.patch("/api/servers/:serverId", async (c) => {
  const serverId = c.req.param("serverId");
  const body = await c.req.json();
  const updates = [];
  const params = [];
  if (body.name !== undefined) { updates.push("name = ?"); params.push(body.name); }
  if (body.icon !== undefined) { updates.push("icon = ?"); params.push(body.icon); }
  if (body.banner !== undefined) { updates.push("banner = ?"); params.push(body.banner); }
  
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
    await c.env.DB.prepare("INSERT INTO server_members (server_id, user_id, role) VALUES (?, ?, 'Admin')").bind(id, body.creatorId).run();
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
    SELECT u.id, u.name, u.avatar, u.status, u.custom_status_text, u.custom_status_emoji, sm.role, sm.role_id, sm.joined_at, r.name as role_name, r.color as role_color 
    FROM server_members sm 
    JOIN users u ON sm.user_id = u.id 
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
  const channelId = c.req.param("channelId");
  const body = await c.req.json();
  const id = body.id || crypto.randomUUID();
  const userId = body.userId || "guest";
  const userName = body.userName || "User";

  try {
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

  const token = repo.token;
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

  const token = repo.token;
  if (!token) {
    return c.json({ 
      error: "GitHub Personal Access Token required for pushing code files. Please configure a token in the repository settings.",
      simulated: true,
      message: "Simulated push: \"" + message + "\" to " + path + " on branch " + (branch || repo.branch)
    }, 400);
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

    return c.json({ success: true, commit: pushData.commit, content: pushData.content });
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
  
  if (updates.length === 0) return c.json({ success: true });
  
  params.push(userId);
  await c.env.DB.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
  
  return c.json({ success: true });
});

export default app;


