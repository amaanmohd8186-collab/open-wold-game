import type { SyncedCarMod } from './carModGaragePack';

export type CoopEventKind = 'horn' | 'wave' | 'follow' | 'race' | 'help' | 'police' | 'gg';

export interface RemotePeerState {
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
  carMod?: SyncedCarMod | null;
  updatedAt: number;
}

export interface MultiplayerStatus {
  connected: boolean;
  roomCode: string | null;
  selfId: string | null;
  peers: RemotePeerState[];
  lastError: string | null;
  lastEvent: string | null;
}

export interface MultiplayerCallbacks {
  onStatusChange: (status: MultiplayerStatus) => void;
  onPeerEvent?: (ev: { id: string; name: string; kind: string; x: number; y: number; z: number }) => void;
  onPeerJoined?: (id: string) => void;
  onPeerLeft?: (id: string) => void;
  onRtcSignal?: (ev: { fromId: string; kind: 'offer' | 'answer' | 'ice'; data: unknown }) => void;
  onCoopRaceEvent?: (ev: {
    type: 'coop:race_start' | 'coop:race_score' | 'coop:race_finish';
    id: string;
    name: string;
    mode: 'drag' | 'drift';
    score: number;
  }) => void;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private roomCode: string | null = null;
  private selfId: string | null = null;
  private connected = false;
  private lastError: string | null = null;
  private lastEvent: string | null = null;
  private peers = new Map<string, RemotePeerState>();
  private lastSendAt = 0;
  private pendingAction: Record<string, unknown> | null = null;
  private cb: MultiplayerCallbacks;

  constructor(cb: MultiplayerCallbacks) {
    this.cb = cb;
  }

  public getStatus(): MultiplayerStatus {
    return {
      connected: this.connected,
      roomCode: this.roomCode,
      selfId: this.selfId,
      peers: Array.from(this.peers.values()),
      lastError: this.lastError,
      lastEvent: this.lastEvent,
    };
  }

  public getPeers(): RemotePeerState[] {
    return Array.from(this.peers.values());
  }

  private emit(): void {
    this.cb.onStatusChange(this.getStatus());
  }

  private ensureSocket(): WebSocket {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return this.ws;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/multiplayer`);
    this.ws = ws;

    ws.onopen = () => {
      this.connected = true;
      this.lastError = null;
      if (this.pendingAction) {
        ws.send(JSON.stringify(this.pendingAction));
        this.pendingAction = null;
      }
      this.emit();
    };

    ws.onmessage = (ev) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
      } catch {
        return;
      }
      const type = String(msg.type ?? '');
      if (type === 'room:init') {
        this.selfId = String(msg.selfId ?? '');
        this.roomCode = String(msg.roomCode ?? '');
        this.lastError = null;
        this.peers.clear();
        const list = Array.isArray(msg.peers) ? (msg.peers as RemotePeerState[]) : [];
        for (const p of list) {
          if (p && p.id && p.id !== this.selfId) this.peers.set(p.id, p);
        }
        this.lastEvent = `Joined room ${this.roomCode}`;
        this.emit();
      } else if (type === 'room:left') {
        this.roomCode = null;
        this.peers.clear();
        this.lastEvent = 'Left room';
        this.emit();
      } else if (type === 'room:error') {
        this.lastError = String(msg.message ?? 'Connection error');
        this.emit();
      } else if (type === 'peer:joined') {
        const p = msg.peer as RemotePeerState | undefined;
        if (p && p.id && p.id !== this.selfId) {
          this.peers.set(p.id, p);
          this.lastEvent = `${p.name} joined!`;
          this.cb.onPeerJoined?.(p.id);
          this.emit();
        }
      } else if (type === 'peer:update') {
        const p = msg.peer as RemotePeerState | undefined;
        if (p && p.id && p.id !== this.selfId) {
          this.peers.set(p.id, p);
        }
      } else if (type === 'peer:left') {
        const id = String(msg.id ?? '');
        const prev = this.peers.get(id);
        this.peers.delete(id);
        this.cb.onPeerLeft?.(id);
        if (prev) this.lastEvent = `${prev.name} left`;
        this.emit();
      } else if (type === 'rtc:signal') {
        const fromId = String(msg.fromId ?? '');
        const kind = msg.kind === 'offer' || msg.kind === 'answer' || msg.kind === 'ice' ? msg.kind : null;
        if (fromId && kind) {
          this.cb.onRtcSignal?.({ fromId, kind, data: msg.data });
        }
      } else if (type === 'peer:event') {
        const id = String(msg.id ?? '');
        const name = String(msg.name ?? 'Friend');
        const kind = String(msg.kind ?? 'horn');
        this.lastEvent = `${name}: ${kind === 'wave' ? 'Wave' : 'Horn!'}`;
        this.cb.onPeerEvent?.({
          id,
          name,
          kind,
          x: Number(msg.x ?? 0),
          y: Number(msg.y ?? 0),
          z: Number(msg.z ?? 0),
        });
        this.emit();
      } else if (type === 'coop:race_start' || type === 'coop:race_score' || type === 'coop:race_finish') {
        const mode = msg.mode === 'drift' ? 'drift' : 'drag';
        const score = Number(msg.score ?? 0);
        const name = String(msg.name ?? 'Friend');
        const id = String(msg.id ?? '');
        if (type === 'coop:race_start') this.lastEvent = `${name} started Co-op ${mode.toUpperCase()}!`;
        else if (type === 'coop:race_finish') {
          this.lastEvent = `${name} finished ${mode.toUpperCase()}: ${mode === 'drag' ? `${score.toFixed(1)}s` : `${Math.round(score)} pts`}`;
        }
        this.cb.onCoopRaceEvent?.({ type, id, name, mode, score });
        this.emit();
      }
    };

    ws.onerror = () => {
      this.lastError = 'Multiplayer server unreachable. Try again.';
      this.emit();
    };

    ws.onclose = () => {
      this.connected = false;
      this.ws = null;
      this.emit();
    };

    return ws;
  }

  public createRoom(name: string, protagonist: 'jason' | 'lucia', stateId: string): void {
    const payload = { type: 'room:create', name, protagonist, stateId };
    const ws = this.ensureSocket();
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
    else this.pendingAction = payload;
  }

  public joinRoom(roomCode: string, name: string, protagonist: 'jason' | 'lucia', stateId: string): void {
    const payload = {
      type: 'room:join',
      roomCode: roomCode.trim().toUpperCase(),
      name,
      protagonist,
      stateId,
    };
    const ws = this.ensureSocket();
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
    else this.pendingAction = payload;
  }

  public leaveRoom(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'room:leave' }));
    }
    this.roomCode = null;
    this.peers.clear();
    this.emit();
  }

  public sendState(state: {
    x: number;
    y: number;
    z: number;
    heading: number;
    speedKmh: number;
    vehicleKind: string | null;
    protagonist: 'jason' | 'lucia';
    stateId: string;
    wantedStars?: number;
    carMod?: SyncedCarMod | null;
  }): void {
    if (!this.roomCode || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const now = performance.now();
    if (now - this.lastSendAt < 85) return; // ~12Hz cap
    this.lastSendAt = now;
    this.ws.send(JSON.stringify({ type: 'player:state', ...state }));
  }

  public sendEvent(kind: CoopEventKind): void {
    if (!this.roomCode || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'player:event', kind }));
  }

  public sendCoopRace(
    type: 'coop:race_start' | 'coop:race_score' | 'coop:race_finish',
    mode: 'drag' | 'drift',
    score = 0,
  ): void {
    if (!this.roomCode || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type, mode, score }));
  }

  public sendRtcSignal(toId: string, kind: 'offer' | 'answer' | 'ice', data: unknown): void {
    if (!this.roomCode || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'rtc:signal', toId, kind, data }));
  }

  public dispose(): void {
    try {
      this.ws?.close();
    } catch {
      // ignore
    }
    this.ws = null;
    this.peers.clear();
  }
}
