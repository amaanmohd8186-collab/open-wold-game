export interface GamepadFrameInput {
  connected: boolean;
  justConnected: boolean;
  justDisconnected: boolean;
  name: string;
  steerX: number;
  moveY: number;
  gas: boolean;
  brake: boolean;
  nitro: boolean;
  handbrake: boolean;
  shoot: boolean;
  hornOrEnterJustPressed: boolean;
  cameraJustPressed: boolean;
  waveJustPressed: boolean;
}

const DEADZONE = 0.14;

function deadzone(val: number): number {
  if (Math.abs(val) < DEADZONE) return 0;
  return (val - Math.sign(val) * DEADZONE) / (1 - DEADZONE);
}

/**
 * Standard Xbox / PlayStation / Bluetooth Web Gamepad poller with dual-rumble vibration feedback.
 */
export class GamepadPack {
  private wasConnected = false;
  private prevBtn: Record<number, boolean> = {};
  private activePadIndex: number | null = null;
  private lastRumbleAt = 0;

  public poll(): GamepadFrameInput {
    const empty: GamepadFrameInput = {
      connected: false,
      justConnected: false,
      justDisconnected: false,
      name: '',
      steerX: 0,
      moveY: 0,
      gas: false,
      brake: false,
      nitro: false,
      handbrake: false,
      shoot: false,
      hornOrEnterJustPressed: false,
      cameraJustPressed: false,
      waveJustPressed: false,
    };
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return empty;
    }

    const pads = navigator.getGamepads();
    let pad: Gamepad | null = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i]!.connected) {
        pad = pads[i];
        this.activePadIndex = i;
        break;
      }
    }

    if (!pad) {
      empty.justDisconnected = this.wasConnected;
      this.wasConnected = false;
      this.activePadIndex = null;
      this.prevBtn = {};
      return empty;
    }

    const justConnected = !this.wasConnected;
    this.wasConnected = true;

    const btn = (idx: number) => Boolean(pad!.buttons[idx]?.pressed);
    const just = (idx: number) => {
      const cur = btn(idx);
      const prev = Boolean(this.prevBtn[idx]);
      this.prevBtn[idx] = cur;
      return cur && !prev;
    };

    const rt = pad.buttons[7]?.value ?? 0;
    const lt = pad.buttons[6]?.value ?? 0;
    const steerX = deadzone(pad.axes[0] ?? 0);
    const moveY = deadzone(pad.axes[1] ?? 0);
    const hornOrEnterJustPressed = just(2); // X / Square
    const cameraJustPressed = just(3); // Y / Triangle
    const waveJustPressed = just(12); // D-Pad Up

    // Keep previous state updated for held triggers/buttons not read via just()
    this.prevBtn[0] = btn(0);
    this.prevBtn[1] = btn(1);
    this.prevBtn[5] = btn(5);

    return {
      connected: true,
      justConnected,
      justDisconnected: false,
      name: pad.id.split('(')[0].trim().slice(0, 32) || 'Controller',
      steerX,
      moveY,
      gas: rt > 0.18 || btn(7) || moveY < -0.25,
      brake: lt > 0.18 || btn(6) || moveY > 0.35,
      nitro: btn(0), // A / Cross
      handbrake: btn(1), // B / Circle
      shoot: btn(5) || btn(4), // RB / LB
      hornOrEnterJustPressed,
      cameraJustPressed,
      waveJustPressed,
    };
  }

  public rumble(durationMs = 140, strongMagnitude = 0.45, weakMagnitude = 0.25): void {
    if (this.activePadIndex === null || typeof navigator === 'undefined' || !navigator.getGamepads) {
      return;
    }
    const now = performance.now();
    if (now - this.lastRumbleAt < 90) return;
    this.lastRumbleAt = now;

    const pad = navigator.getGamepads()[this.activePadIndex];
    const actuator = (pad as unknown as {
      vibrationActuator?: {
        playEffect?: (
          type: string,
          params: { startDelay: number; duration: number; strongMagnitude: number; weakMagnitude: number },
        ) => Promise<void>;
      };
    })?.vibrationActuator;

    if (actuator && typeof actuator.playEffect === 'function') {
      void actuator
        .playEffect('dual-rumble', {
          startDelay: 0,
          duration: Math.min(800, Math.max(40, durationMs)),
          strongMagnitude: Math.min(1, Math.max(0, strongMagnitude)),
          weakMagnitude: Math.min(1, Math.max(0, weakMagnitude)),
        })
        .catch(() => {
          // unsupported by browser/device
        });
    }
  }
}
