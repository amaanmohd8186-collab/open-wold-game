/**
 * Real browser WebGL canvas video clip recorder (MediaRecorder WebM export).
 * Records up to `maxSeconds` (default 8s) and auto-downloads the `.webm` clip.
 */
export class VideoRecorderPack {
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private timerId: number | null = null;
  private tickId: number | null = null;
  private recording = false;
  private startedAt = 0;

  public isRecording(): boolean {
    return this.recording;
  }

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof MediaRecorder !== 'undefined' &&
      typeof HTMLCanvasElement !== 'undefined' &&
      typeof HTMLCanvasElement.prototype.captureStream === 'function'
    );
  }

  public start(
    canvas: HTMLCanvasElement | null,
    opts: {
      maxSeconds?: number;
      onTick?: (elapsedSec: number, maxSec: number) => void;
      onFinish?: (ok: boolean, message: string) => void;
    } = {},
  ): boolean {
    if (this.recording) {
      this.stop();
      return false;
    }
    if (!canvas || !this.isSupported()) {
      opts.onFinish?.(false, 'Video recording is not supported on this browser.');
      return false;
    }

    const maxSec = opts.maxSeconds ?? 8;
    try {
      const stream = canvas.captureStream(30);
      const mimeTypes = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      const mimeType = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m));
      const rec = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 })
        : new MediaRecorder(stream);

      this.chunks = [];
      this.recorder = rec;
      this.recording = true;
      this.startedAt = performance.now();

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.chunks.push(ev.data);
      };

      rec.onstop = () => {
        this.clearTimers();
        this.recording = false;
        this.recorder = null;
        stream.getTracks().forEach((t) => t.stop());

        if (this.chunks.length === 0) {
          opts.onFinish?.(false, 'Empty recording — try again while driving.');
          return;
        }
        const blob = new Blob(this.chunks, { type: mimeType ?? 'video/webm' });
        this.chunks = [];
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bharat-vi-clip-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        opts.onFinish?.(true, '8s WebM clip downloaded!');
      };

      rec.onerror = () => {
        this.clearTimers();
        this.recording = false;
        this.recorder = null;
        opts.onFinish?.(false, 'Recording interrupted.');
      };

      rec.start(200);
      opts.onTick?.(0, maxSec);
      this.tickId = window.setInterval(() => {
        const el = (performance.now() - this.startedAt) / 1000;
        opts.onTick?.(Math.min(maxSec, el), maxSec);
      }, 150);
      this.timerId = window.setTimeout(() => {
        this.stop();
      }, maxSec * 1000);
      return true;
    } catch {
      this.clearTimers();
      this.recording = false;
      this.recorder = null;
      opts.onFinish?.(false, 'Could not start video capture.');
      return false;
    }
  }

  public stop(): void {
    this.clearTimers();
    if (this.recorder && this.recorder.state !== 'inactive') {
      try {
        this.recorder.stop();
      } catch {
        // ignore
      }
    }
  }

  private clearTimers(): void {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.tickId !== null) {
      window.clearInterval(this.tickId);
      this.tickId = null;
    }
  }

  public dispose(): void {
    this.stop();
  }
}
