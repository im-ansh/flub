import { DurableObject } from 'cloudflare:workers';

export class ChatRoom extends DurableObject {
  sessions: Map<WebSocket, any>;

  constructor(ctx: DurableObjectState, env: any) {
    super(ctx, env);
    this.sessions = new Map();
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

    const upgradeHeader = request.headers.get('Upgrade');
    if (!upgradeHeader || upgradeHeader !== 'websocket') {
      return new Response('Expected Upgrade: websocket', { status: 426 });
    }

    const url = new URL(request.url);
    const userId = url.searchParams.get('userId') || 'anonymous';
    const userName = url.searchParams.get('userName') || 'User';
    const peerId = url.searchParams.get('peerId') || crypto.randomUUID();

    const [client, server] = Object.values(new WebSocketPair());

    this.ctx.acceptWebSocket(server);
    this.sessions.set(server, { userId, userName, peerId });

    // Send existing participants to the new user
    const existingParticipants = Array.from(this.sessions.values()).filter(p => p.peerId !== peerId);
    server.send(JSON.stringify({ type: 'room-state', participants: existingParticipants }));

    // Broadcast that a new peer joined
    this.broadcast(JSON.stringify({ type: 'peer-joined', userId, userName, peerId }), server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== 'string') return;
    
    try {
      const data = JSON.parse(message);
      
      // If it's a targeted WebRTC message, send only to target
      if (data.targetUserId) {
        for (const [sessionWs, meta] of this.sessions) {
          if (meta.userId === data.targetUserId && sessionWs !== ws) {
            sessionWs.send(message);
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
    const meta = this.sessions.get(ws);
    if (meta) {
      this.broadcast(JSON.stringify({ type: 'peer-left', peerId: meta.peerId, userId: meta.userId }));
    }
    this.sessions.delete(ws);
  }

  private broadcast(message: string | ArrayBuffer, excludeWs?: WebSocket) {
    for (const [sessionWs] of this.sessions) {
      if (sessionWs !== excludeWs) {
        try {
          sessionWs.send(message);
        } catch (err) {
          this.sessions.delete(sessionWs);
        }
      }
    }
  }
}
