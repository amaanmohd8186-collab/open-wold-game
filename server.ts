import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

export interface PeerModSnapshot {
  paintHex: number | null;
  underglowHex: number | null;
  rimFinish: 'stock' | 'chrome' | 'gold' | 'matte_black';
  rideHeightOffset: number;
  plateText?: string;
  plateStyle?: 'private' | 'taxi' | 'ev' | 'vip_gold' | 'army';
  livery?: 'none' | 'twin_stripes' | 'tricolor' | 'carbon_hood' | 'neon_side';
}

export interface PeerSnapshot {
  id: string;
  name: string;
  protagonist: 'jason' | 'lucia';
  x: number;
  y: number;
  z: number;
  heading: number;
  speedKmh: number;
  vehicleKind: string | null;
  stateId: string;
  wantedStars?: number;
  carMod?: PeerModSnapshot | null;
  updatedAt: number;
}

interface ConnectedClient {
  ws: WebSocket;
  id: string;
  roomCode: string | null;
  peer: PeerSnapshot;
  isAlive: boolean;
  lastStateAt: number;
  lastEventAt: number;
}

const rooms = new Map<string, Set<ConnectedClient>>();

function genId(len = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function safeJson(raw: unknown): string {
  return JSON.stringify(raw);
}

function broadcastRoom(roomCode: string, payload: unknown, except?: ConnectedClient): void {
  const members = rooms.get(roomCode);
  if (!members) return;
  const msg = safeJson(payload);
  for (const c of members) {
    if (c === except || c.ws.readyState !== WebSocket.OPEN) continue;
    c.ws.send(msg);
  }
}

function removeFromRoom(client: ConnectedClient): void {
  const code = client.roomCode;
  if (!code) return;
  const members = rooms.get(code);
  if (!members) return;
  members.delete(client);
  client.roomCode = null;
  broadcastRoom(code, { type: 'peer:left', id: client.id });
  if (members.size === 0) rooms.delete(code);
}

async function start(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      rooms: rooms.size,
      players: Array.from(rooms.values()).reduce((sum, s) => sum + s.size, 0),
    });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) res.sendFile(indexFile);
      else res.status(404).send('Build missing.');
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/multiplayer' });

  wss.on('connection', (ws) => {
    const client: ConnectedClient = {
      ws,
      id: `p_${genId(8)}`,
      roomCode: null,
      isAlive: true,
      lastStateAt: 0,
      lastEventAt: 0,
      peer: {
        id: '',
        name: 'Bharat Driver',
        protagonist: 'jason',
        x: 0,
        y: 0,
        z: 0,
        heading: 0,
        speedKmh: 0,
        vehicleKind: null,
        stateId: 'delhi',
        updatedAt: Date.now(),
      },
    };
    client.peer.id = client.id;

    ws.on('pong', () => {
      client.isAlive = true;
    });

    ws.on('message', (data) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(data)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = String(msg.type ?? '');

      if (type === 'room:create' || type === 'room:join') {
        removeFromRoom(client);
        const requested = String(msg.roomCode ?? '')
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 6);
        const code = type === 'room:create' ? requested || genId(5) : requested;
        if (!code || (type === 'room:join' && !rooms.has(code))) {
          ws.send(safeJson({ type: 'room:error', message: `Room ${code || '?'} not found. Check code or Create Room.` }));
          return;
        }
        let members = rooms.get(code);
        if (!members) {
          members = new Set();
          rooms.set(code, members);
        }
        if (members.size >= 16) {
          ws.send(safeJson({ type: 'room:error', message: 'Room is full (max 16 players).' }));
          return;
        }

        client.peer.name = String(msg.name ?? 'Bharat Driver').slice(0, 28) || 'Bharat Driver';
        client.peer.protagonist = msg.protagonist === 'lucia' ? 'lucia' : 'jason';
        client.peer.stateId = String(msg.stateId ?? 'delhi').slice(0, 32);
        client.roomCode = code;
        members.add(client);

        const peers = Array.from(members)
          .filter((m) => m !== client)
          .map((m) => m.peer);

        ws.send(
          safeJson({
            type: 'room:init',
            selfId: client.id,
            roomCode: code,
            peers,
          }),
        );
        broadcastRoom(code, { type: 'peer:joined', peer: client.peer }, client);
        return;
      }

      if (type === 'room:leave') {
        removeFromRoom(client);
        ws.send(safeJson({ type: 'room:left' }));
        return;
      }

      if (type === 'player:state' && client.roomCode) {
        const now = Date.now();
        if (now - client.lastStateAt < 40) return;
        client.lastStateAt = now;
        const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
        client.peer.x = num(msg.x, client.peer.x);
        client.peer.y = num(msg.y, client.peer.y);
        client.peer.z = num(msg.z, client.peer.z);
        client.peer.heading = num(msg.heading, client.peer.heading);
        client.peer.speedKmh = Math.min(480, Math.max(0, num(msg.speedKmh, 0)));
        client.peer.vehicleKind = typeof msg.vehicleKind === 'string' ? msg.vehicleKind.slice(0, 28) : null;
        client.peer.protagonist = msg.protagonist === 'lucia' ? 'lucia' : 'jason';
        client.peer.stateId = String(msg.stateId ?? 'delhi').slice(0, 32);
        client.peer.wantedStars = Math.min(5, Math.max(0, Math.round(num(msg.wantedStars, 0))));
        if (msg.carMod && typeof msg.carMod === 'object') {
          const rm = msg.carMod as Record<string, unknown>;
          const rim =
            rm.rimFinish === 'chrome' || rm.rimFinish === 'gold' || rm.rimFinish === 'matte_black'
              ? rm.rimFinish
              : 'stock';
          const hexOrNull = (v: unknown) =>
            typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 0xffffff ? Math.round(v) : null;
          const plateStyle =
            rm.plateStyle === 'taxi' ||
            rm.plateStyle === 'ev' ||
            rm.plateStyle === 'vip_gold' ||
            rm.plateStyle === 'army'
              ? rm.plateStyle
              : 'private';
          const livery =
            rm.livery === 'twin_stripes' ||
            rm.livery === 'tricolor' ||
            rm.livery === 'carbon_hood' ||
            rm.livery === 'neon_side'
              ? rm.livery
              : 'none';
          const plateText = String(rm.plateText ?? 'DL 01 VI 0001')
            .toUpperCase()
            .replace(/[^A-Z0-9 ]/g, '')
            .slice(0, 14);
          client.peer.carMod = {
            paintHex: hexOrNull(rm.paintHex),
            underglowHex: hexOrNull(rm.underglowHex),
            rimFinish: rim,
            rideHeightOffset: Math.max(-0.22, Math.min(0.26, num(rm.rideHeightOffset, 0))),
            plateText,
            plateStyle,
            livery,
          };
        } else {
          client.peer.carMod = null;
        }
        client.peer.updatedAt = Date.now();
        broadcastRoom(client.roomCode, { type: 'peer:update', peer: client.peer }, client);
        return;
      }

      if (type === 'player:event' && client.roomCode) {
        const now = Date.now();
        if (now - client.lastEventAt < 180) return;
        client.lastEventAt = now;
        const rawKind = String(msg.kind ?? 'horn').slice(0, 20);
        const allowed = ['horn', 'wave', 'follow', 'race', 'help', 'police', 'gg'];
        const kind = allowed.includes(rawKind) ? rawKind : 'horn';
        broadcastRoom(
          client.roomCode,
          {
            type: 'peer:event',
            id: client.id,
            name: client.peer.name,
            kind,
            x: client.peer.x,
            y: client.peer.y,
            z: client.peer.z,
          },
          client,
        );
        return;
      }

      if (
        (type === 'coop:race_start' || type === 'coop:race_score' || type === 'coop:race_finish') &&
        client.roomCode
      ) {
        const mode = msg.mode === 'drift' ? 'drift' : 'drag';
        const score = typeof msg.score === 'number' && Number.isFinite(msg.score) ? msg.score : 0;
        broadcastRoom(client.roomCode, {
          type,
          id: client.id,
          name: client.peer.name,
          mode,
          score,
          ts: Date.now(),
        });
        return;
      }

      if (type === 'rtc:signal' && client.roomCode) {
        const toId = String(msg.toId ?? '').slice(0, 24);
        const kind = msg.kind === 'offer' || msg.kind === 'answer' || msg.kind === 'ice' ? msg.kind : null;
        if (!toId || !kind) return;
        const members = rooms.get(client.roomCode);
        if (!members) return;
        for (const m of members) {
          if (m.id === toId && m.ws.readyState === WebSocket.OPEN) {
            m.ws.send(
              safeJson({
                type: 'rtc:signal',
                fromId: client.id,
                kind,
                data: msg.data,
              }),
            );
            break;
          }
        }
      }
    });

    ws.on('close', () => {
      removeFromRoom(client);
    });
  });

  // Periodic heartbeat cleanup for dropped sockets
  const hb = setInterval(() => {
    wss.clients.forEach((ws) => {
      const client = Array.from(rooms.values())
        .flatMap((s) => Array.from(s))
        .find((c) => c.ws === ws);
      if (!client) return;
      if (!client.isAlive) {
        removeFromRoom(client);
        ws.terminate();
        return;
      }
      client.isAlive = false;
      ws.ping();
    });
  }, 25000);

  wss.on('close', () => clearInterval(hb));

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT} (WS: /ws/multiplayer)`);
  });
}

void start();
