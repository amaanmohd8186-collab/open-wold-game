export type RtcSignalKind = 'offer' | 'answer' | 'ice';

export interface VoiceChatCallbacks {
  sendSignal: (toId: string, kind: RtcSignalKind, data: unknown) => void;
  onStatusChange: (state: { active: boolean; muted: boolean; error: string | null }) => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

/**
 * Real peer-to-peer WebRTC mesh voice chat for Co-op rooms.
 * Signaling flows over the existing /ws/multiplayer WebSocket room.
 */
export class CoopVoiceChat {
  private cb: VoiceChatCallbacks;
  private localStream: MediaStream | null = null;
  private peers = new Map<string, RTCPeerConnection>();
  private audioEls = new Map<string, HTMLAudioElement>();
  private active = false;
  private muted = false;
  private error: string | null = null;

  constructor(cb: VoiceChatCallbacks) {
    this.cb = cb;
  }

  private emit(): void {
    this.cb.onStatusChange({ active: this.active, muted: this.muted, error: this.error });
  }

  public getState(): { active: boolean; muted: boolean; error: string | null } {
    return { active: this.active, muted: this.muted, error: this.error };
  }

  public async enable(peerIds: string[]): Promise<boolean> {
    if (this.active) return true;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.error = 'Microphone not supported on this browser.';
      this.emit();
      return false;
    }
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      this.active = true;
      this.muted = false;
      this.error = null;
      this.emit();
      for (const id of peerIds) {
        await this.callPeer(id);
      }
      return true;
    } catch {
      this.error = 'Mic permission denied.';
      this.active = false;
      this.emit();
      return false;
    }
  }

  public toggleMute(): void {
    if (!this.localStream) return;
    this.muted = !this.muted;
    for (const track of this.localStream.getAudioTracks()) {
      track.enabled = !this.muted;
    }
    this.emit();
  }

  public disable(): void {
    this.active = false;
    this.muted = false;
    this.error = null;
    for (const pc of this.peers.values()) {
      try {
        pc.close();
      } catch {
        // ignore
      }
    }
    this.peers.clear();
    for (const el of this.audioEls.values()) {
      el.pause();
      el.srcObject = null;
      el.remove();
    }
    this.audioEls.clear();
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    this.emit();
  }

  private getOrCreatePc(peerId: string): RTCPeerConnection {
    const existing = this.peers.get(peerId);
    if (existing) return existing;
    const pc = new RTCPeerConnection(RTC_CONFIG);
    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        this.cb.sendSignal(peerId, 'ice', ev.candidate.toJSON());
      }
    };
    pc.ontrack = (ev) => {
      const stream = ev.streams[0];
      if (!stream) return;
      let audio = this.audioEls.get(peerId);
      if (!audio) {
        audio = document.createElement('audio');
        audio.autoplay = true;
        audio.setAttribute('playsinline', 'true');
        document.body.appendChild(audio);
        this.audioEls.set(peerId, audio);
      }
      audio.srcObject = stream;
      void audio.play().catch(() => {
        // autoplay may await gesture
      });
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.removePeer(peerId);
      }
    };
    this.peers.set(peerId, pc);
    return pc;
  }

  public removePeer(peerId: string): void {
    const pc = this.peers.get(peerId);
    if (pc) {
      try {
        pc.close();
      } catch {
        // ignore
      }
      this.peers.delete(peerId);
    }
    const el = this.audioEls.get(peerId);
    if (el) {
      el.pause();
      el.srcObject = null;
      el.remove();
      this.audioEls.delete(peerId);
    }
  }

  public async callPeer(peerId: string): Promise<void> {
    if (!this.active || !this.localStream) return;
    try {
      const pc = this.getOrCreatePc(peerId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      this.cb.sendSignal(peerId, 'offer', offer);
    } catch {
      // ignore transient ICE failure
    }
  }

  public async handleSignal(fromId: string, kind: RtcSignalKind, data: unknown): Promise<void> {
    if (!this.active) return;
    try {
      const pc = this.getOrCreatePc(fromId);
      if (kind === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(data as RTCSessionDescriptionInit));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        this.cb.sendSignal(fromId, 'answer', answer);
      } else if (kind === 'answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(data as RTCSessionDescriptionInit));
      } else if (kind === 'ice' && data) {
        await pc.addIceCandidate(new RTCIceCandidate(data as RTCIceCandidateInit));
      }
    } catch {
      // ignore stale signaling message
    }
  }
}
