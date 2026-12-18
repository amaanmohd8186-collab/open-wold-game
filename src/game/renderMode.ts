export type RenderModePreference = 'auto' | '3d' | '2d';
export type ActiveRenderMode = '3d' | '2d';

export const RENDER_MODE_STORAGE_KEY = 'bharat_vi_render_mode_v1';

export interface WebGLCapability {
  supported: boolean;
  hardware: boolean;
  renderer: string;
}

const SOFTWARE_RENDERER_RE =
  /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Direct3D9|D3D9Ex|vs_3_0/i;

let cachedCapability: WebGLCapability | null = null;

/**
 * Probes WebGL2 support once (immediately releasing the probe context so zero
 * GPU slots are leaked). Returns whether Three.js WebGL2 can run and whether it
 * is hardware-accelerated vs CPU software rasterization.
 */
export function detectWebGL2Support(): WebGLCapability {
  if (cachedCapability) return cachedCapability;
  if (typeof document === 'undefined') {
    cachedCapability = { supported: false, hardware: false, renderer: 'unavailable' };
    return cachedCapability;
  }

  let gl: WebGL2RenderingContext | null = null;
  try {
    const probe = document.createElement('canvas');
    probe.width = 1;
    probe.height = 1;
    gl = probe.getContext('webgl2', {
      antialias: false,
      depth: false,
      stencil: false,
      failIfMajorPerformanceCaveat: false,
    });
  } catch {
    gl = null;
  }

  if (!gl || gl.isContextLost()) {
    cachedCapability = { supported: false, hardware: false, renderer: 'none' };
    return cachedCapability;
  }

  let renderer = '';
  let hardware = true;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    renderer = String(gl.getParameter(param) ?? '');
    if (renderer && SOFTWARE_RENDERER_RE.test(renderer)) {
      hardware = false;
    } else if (!renderer) {
      // Some privacy-hardened browsers hide UNMASKED_RENDERER_WEBGL; check caveat flag
      const fastProbe = document.createElement('canvas');
      fastProbe.width = 1;
      fastProbe.height = 1;
      const fastGl = fastProbe.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      if (!fastGl) {
        hardware = false;
      } else {
        fastGl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }
  } catch {
    hardware = false;
  } finally {
    try {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Ignore cleanup errors on constrained drivers
    }
  }

  cachedCapability = { supported: true, hardware, renderer: renderer || 'WebGL2' };
  return cachedCapability;
}

export function loadRenderModePreference(): RenderModePreference {
  try {
    const raw = window.localStorage.getItem(RENDER_MODE_STORAGE_KEY);
    if (raw === 'auto' || raw === '3d' || raw === '2d') return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'auto';
}

export function saveRenderModePreference(pref: RenderModePreference): void {
  try {
    window.localStorage.setItem(RENDER_MODE_STORAGE_KEY, pref);
  } catch {
    // Ignore storage access errors
  }
}

export function resolveRenderMode(
  pref: RenderModePreference,
  cap: WebGLCapability,
): ActiveRenderMode {
  if (pref === '2d') return '2d';
  if (!cap.supported) return '2d';
  if (pref === '3d') return '3d';
  // 'auto': run full 3D on hardware GPUs, automatically use fast 2D Canvas when GPU is absent/software-only
  return cap.hardware ? '3d' : '2d';
}
