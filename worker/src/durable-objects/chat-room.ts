import { DurableObject } from "cloudflare:workers";

export class ChatRoom extends DurableObject {
  sessions: Map<WebSocket, any>;

  constructor(ctx: DurableObjectState, env: any) {
    super(ctx, env);
    this.sessions = new Map();
  }

  private getActiveCount(): number {
    try {
      if (typeof (this.ctx as any).getWebSockets === "function") {
        const sockets = (this.ctx as any).getWebSockets();
        if (sockets && sockets.length > 0) {
          const openSockets = sockets.filter((s: WebSocket) => s.readyState === 1);
          return Math.max(openSockets.length, this.sessions.size);
        }
      }
    } catch (e) {}
    let openCount = 0;
    for (const [ws] of this.sessions) {
      if (ws.readyState === 1) openCount++;
    }
    return openCount;
  }

  private getMeta(ws: WebSocket): any {
    let meta = this.sessions.get(ws);
    if (!meta) {
      try {
        if (typeof (ws as any).deserializeAttachment === "function") {
          meta = (ws as any).deserializeAttachment();
          if (meta) {
            this.sessions.set(ws, meta);
          }
        }
      } catch (e) {}
    }
    return meta;
  }

  async fetch(request: Request): Promise<Response> {
    if (request.url.includes("/broadcast")) {
      try {
        const body = await request.text();
        this.broadcast(body);
        return new Response("OK");
      } catch (e: any) {
        return new Response(e.message, { status: 500 });
      }
    }

    if (request.url.includes("/count")) {
      return new Response(JSON.stringify({ count: this.getActiveCount() }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    const upgradeHeader = request.headers.get("Upgrade");
    if (!upgradeHeader || upgradeHeader !== "websocket") {
      return new Response("Expected Upgrade: websocket", { status: 426 });
    }

    const url = new URL(request.url);
    const userId = url.searchParams.get("userId") || "anonymous";
    const userName = url.searchParams.get("userName") || "User";
    const peerId = url.searchParams.get("peerId") || crypto.randomUUID();

    const [client, server] = Object.values(new WebSocketPair());

    this.ctx.acceptWebSocket(server);
    const meta = { userId, userName, peerId };
    this.sessions.set(server, meta);
    try {
      if (typeof (server as any).serializeAttachment === "function") {
        (server as any).serializeAttachment(meta);
      }
    } catch (e) {}

    const currentCount = this.getActiveCount();

    // Send existing participants and real-time current count to the new user
    let allSockets: WebSocket[] = [];
    try {
      if (typeof (this.ctx as any).getWebSockets === "function") {
        allSockets = (this.ctx as any).getWebSockets();
      }
    } catch (e) {}
    if (!allSockets || allSockets.length === 0) {
      allSockets = Array.from(this.sessions.keys());
    }

    const existingParticipants = [];
    for (const s of allSockets) {
      const m = this.getMeta(s);
      if (m && m.peerId !== peerId) {
        existingParticipants.push(m);
      }
    }
    server.send(JSON.stringify({ type: "room-state", participants: existingParticipants, currentCount }));

    // Broadcast that a new peer joined with updated currentCount
    this.broadcast(JSON.stringify({ type: "peer-joined", userId, userName, peerId, currentCount }), server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== "string") return;
    
    try {
      const data = JSON.parse(message);
      
      // If it is a targeted WebRTC message, send only to target
      if (data.targetUserId) {
        let sockets: WebSocket[] = [];
        try {
          if (typeof (this.ctx as any).getWebSockets === "function") {
            sockets = (this.ctx as any).getWebSockets();
          }
        } catch (e) {}
        if (!sockets || sockets.length === 0) {
          sockets = Array.from(this.sessions.keys());
        }

        for (const sessionWs of sockets) {
          const meta = this.getMeta(sessionWs);
          if (meta && meta.userId === data.targetUserId && sessionWs !== ws) {
            try {
              if (sessionWs.readyState === 1) {
                sessionWs.send(message);
              }
            } catch (err) {}
          }
        }
      } else {
        // Broadcast to all others
        this.broadcast(message, ws);
      }
    } catch (err) {
      // If not JSON or error, just broadcast as is
      this.broadcast(message, ws);
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string, wasClean: boolean) {
    this.handleLeave(ws);
  }

  async webSocketError(ws: WebSocket, error: unknown) {
    this.handleLeave(ws);
  }

  private handleLeave(ws: WebSocket) {
    const meta = this.getMeta(ws);
    this.sessions.delete(ws);
    const currentCount = this.getActiveCount();
    if (meta) {
      this.broadcast(JSON.stringify({ type: "peer-left", peerId: meta.peerId, userId: meta.userId, currentCount }));
    } else {
      this.broadcast(JSON.stringify({ type: "peer-left", currentCount }));
    }
  }

  private broadcast(message: string | ArrayBuffer, excludeWs?: WebSocket) {
    let sockets: WebSocket[] = [];
    try {
      if (typeof (this.ctx as any).getWebSockets === "function") {
        sockets = (this.ctx as any).getWebSockets();
      }
    } catch (e) {}
    if (!sockets || sockets.length === 0) {
      sockets = Array.from(this.sessions.keys());
    }

    for (const ws of sockets) {
      if (ws !== excludeWs) {
        try {
          if (ws.readyState === 1) {
            ws.send(message);
          }
        } catch (err) {
          try { ws.close(); } catch (e) {}
          this.sessions.delete(ws);
        }
      }
    }
  }
}
