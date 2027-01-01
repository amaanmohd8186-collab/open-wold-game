import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Crosshair, RotateCw, Shield, Sparkles, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { createSculptedWeapon3D } from '../game/weapon3DSystem';
import type { WeaponAttachmentFlags, WeaponId, WeaponSlotInfo } from '../game/types';

interface GunWorkbenchModalProps {
  open: boolean;
  onClose: () => void;
  weapons: WeaponSlotInfo[];
  equippedWeapon: WeaponId;
  weaponMods: WeaponAttachmentFlags;
  cash: number;
  gameMode: string;
  onSelectWeapon: (id: WeaponId) => void;
  onBuyOrToggleMod: (mod: keyof WeaponAttachmentFlags) => void;
}

const MOD_DEFS: Array<{
  key: keyof WeaponAttachmentFlags;
  label: string;
  price: number;
  effect: string;
}> = [
  { key: 'suppressor', label: 'Suppressor', price: 600, effect: 'Stealth +35%' },
  { key: 'extMag', label: 'Extended Mag', price: 750, effect: 'Capacity +50%' },
  { key: 'redDot', label: 'Red Dot Optic', price: 500, effect: 'Accuracy +30%' },
  { key: 'goldFinish', label: 'Gold Finish', price: 1500, effect: '24K Billet' },
];

function applyModsToMesh(root: THREE.Object3D, mods: WeaponAttachmentFlags): void {
  root.traverse((child) => {
    if (child.userData.isSuppressor) child.visible = mods.suppressor;
    else if (child.userData.isRedDot) child.visible = mods.redDot;
    else if (child.userData.isExtMag) child.visible = mods.extMag;
    if (child instanceof THREE.Mesh) {
      const mat = child.material;
      if (mat instanceof THREE.MeshStandardMaterial && mat.userData?.isWeaponMetal) {
        mat.color.setHex(mods.goldFinish ? 0xfacc15 : 0x94a3b8);
        mat.metalness = mods.goldFinish ? 0.94 : 0.88;
        mat.roughness = mods.goldFinish ? 0.18 : 0.25;
        mat.needsUpdate = true;
      }
    }
  });
}

function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m) m.dispose();
      }
    }
  });
}

export const GunWorkbenchModal: React.FC<GunWorkbenchModalProps> = ({
  open,
  onClose,
  weapons,
  equippedWeapon,
  weaponMods,
  cash,
  gameMode,
  onSelectWeapon,
  onBuyOrToggleMod,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<WeaponId>(equippedWeapon === 'fists' ? 'pistol' : equippedWeapon);
  const [autoSpin, setAutoSpin] = useState(true);
  const [mutedPreview, setMutedPreview] = useState(false);

  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, yaw: 0.65, pitch: 0.18, zoom: 1.45 });
  const autoSpinRef = useRef(autoSpin);
  autoSpinRef.current = autoSpin;
  const weaponGroupRef = useRef<THREE.Group | null>(null);
  const modsRef = useRef(weaponMods);
  modsRef.current = weaponMods;

  const inspectableWeapons = useMemo(
    () => weapons.filter((w) => w.id !== 'fists'),
    [weapons],
  );

  useEffect(() => {
    if (open) {
      setSelectedId(equippedWeapon === 'fists' ? 'pistol' : equippedWeapon);
    }
  }, [open, equippedWeapon]);

  const activeSpec = useMemo(
    () => inspectableWeapons.find((w) => w.id === selectedId) ?? inspectableWeapons[0],
    [inspectableWeapons, selectedId],
  );

  const stats = useMemo(() => {
    if (!activeSpec) return { dmg: 40, acc: 50, range: 50, stealth: 30 };
    const isMelee = activeSpec.isMelee;
    const dmg = Math.min(100, Math.round((activeSpec.damage / 110) * 100));
    const acc = Math.min(
      100,
      Math.round((isMelee ? 92 : activeSpec.id === 'sniper' ? 94 : activeSpec.id === 'rifle' ? 76 : 62) + (weaponMods.redDot && !isMelee ? 16 : 0)),
    );
    const range = Math.min(100, Math.round((activeSpec.range / 115) * 100));
    const stealth = Math.min(
      100,
      Math.round((isMelee ? 88 : activeSpec.id === 'sniper' ? 48 : 28) + (weaponMods.suppressor && !isMelee ? 46 : 0)),
    );
    return { dmg, acc, range, stealth };
  }, [activeSpec, weaponMods]);

  // Mount Three.js studio turntable
  useEffect(() => {
    if (!open || !mountRef.current) return;
    const container = mountRef.current;
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 30);

    // Three-point studio armory lighting
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x0f172a, 0.72);
    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.3);
    keyLight.position.set(2.4, 3.2, 2.8);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-2.6, 1.8, -2.0);
    const fillLight = new THREE.DirectionalLight(0xf59e0b, 0.55);
    fillLight.position.set(0.4, -1.2, 2.4);
    scene.add(hemi, keyLight, rimLight, fillLight);

    // Sleek dark anodized turntable base
    const baseGroup = new THREE.Group();
    const discGeo = new THREE.CylinderGeometry(0.95, 1.02, 0.08, 48);
    const discMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.34, metalness: 0.72 });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = -0.34;
    const ringGeo = new THREE.RingGeometry(0.84, 0.875, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.298;
    const innerRingGeo = new THREE.RingGeometry(0.52, 0.535, 48);
    const innerRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -0.297;
    baseGroup.add(disc, ring, innerRing);
    scene.add(baseGroup);

    const mountPivot = new THREE.Group();
    mountPivot.position.y = -0.02;
    scene.add(mountPivot);
    weaponGroupRef.current = mountPivot;

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = Math.max(240, mountRef.current.clientWidth);
      const h = Math.max(220, mountRef.current.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTs = performance.now();
    const animate = (ts: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (autoSpinRef.current && !dragRef.current.active) {
        dragRef.current.yaw += dt * 0.42;
      }
      const { yaw, pitch, zoom } = dragRef.current;
      mountPivot.rotation.y = yaw;
      mountPivot.rotation.x = pitch * 0.35;
      mountPivot.position.y = -0.02 + Math.sin(ts * 0.0018) * 0.012;
      baseGroup.rotation.y = yaw;
      camera.position.set(0, 0.26 + pitch * 0.42, zoom);
      camera.lookAt(0, -0.04, 0);
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (weaponGroupRef.current) {
        while (weaponGroupRef.current.children.length > 0) {
          const c = weaponGroupRef.current.children[0];
          disposeObject3D(c);
          weaponGroupRef.current.remove(c);
        }
        weaponGroupRef.current = null;
      }
      discGeo.dispose();
      discMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [open]);

  // Swap sculpted 3D weapon whenever selection changes
  useEffect(() => {
    if (!open || !weaponGroupRef.current) return;
    const pivot = weaponGroupRef.current;
    while (pivot.children.length > 0) {
      const c = pivot.children[0];
      disposeObject3D(c);
      pivot.remove(c);
    }

    const rawWeapon = createSculptedWeapon3D(selectedId);
    // Align barrel horizontally along X for classic armory turntable framing
    rawWeapon.rotation.set(0, Math.PI / 2, 0);
    const box = new THREE.Box3().setFromObject(rawWeapon);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.2);
    const targetSpan = 1.28;
    const s = targetSpan / maxDim;
    rawWeapon.scale.setScalar(s);
    rawWeapon.position.set(-center.x * s, -center.y * s, -center.z * s);
    applyModsToMesh(rawWeapon, modsRef.current);
    pivot.add(rawWeapon);
  }, [open, selectedId]);

  // Live-sync attachment visibility & gold finish without recreating mesh
  useEffect(() => {
    if (!open || !weaponGroupRef.current) return;
    applyModsToMesh(weaponGroupRef.current, weaponMods);
  }, [open, weaponMods]);

  if (!open) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.yaw += dx * 0.011;
    dragRef.current.pitch = THREE.MathUtils.clamp(dragRef.current.pitch + dy * 0.008, -0.55, 0.72);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    dragRef.current.zoom = THREE.MathUtils.clamp(dragRef.current.zoom + e.deltaY * 0.0012, 0.85, 2.5);
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/88 backdrop-blur-md p-3 md:p-6 select-none"
      role="dialog"
      aria-label="3D Gun Workbench"
    >
      <div className="relative flex flex-col w-full max-w-6xl h-[min(86vh,720px)] bg-slate-950/95 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
        {/* Hairline Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Crosshair className="w-4 h-4 text-amber-400" />
            <div>
              <h2 className="text-sm font-semibold tracking-[0.2em] uppercase text-white">
                3D Gun Workbench
              </h2>
              <p className="text-[11px] text-slate-400 tracking-wide">
                Drag to inspect · Scroll to zoom · Live PBR attachments
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-amber-300 tabular-nums">
              {gameMode === 'sandbox' ? 'SANDBOX' : `$${cash.toLocaleString()}`}
            </span>
            <button
              type="button"
              onClick={() => setAutoSpin((v) => !v)}
              className={`p-1.5 rounded-md border transition-colors ${
                autoSpin
                  ? 'border-amber-400/50 text-amber-300 bg-amber-400/10'
                  : 'border-white/10 text-slate-400 hover:text-white'
              }`}
              title="Toggle turntable spin"
            >
              <RotateCw className={`w-4 h-4 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
            </button>
            <button
              type="button"
              onClick={() => setMutedPreview((v) => !v)}
              className="p-1.5 rounded-md border border-white/10 text-slate-400 hover:text-white transition-colors"
              title="Toggle preview sound"
            >
              {mutedPreview ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md border border-white/10 text-slate-300 hover:text-white hover:border-white/30 transition-colors"
              title="Close workbench"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 3-Column Studio Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[210px_1fr_270px]">
          {/* Left: Arsenal Selector */}
          <div className="hidden md:flex flex-col border-r border-white/10 overflow-y-auto py-2">
            {inspectableWeapons.map((w) => {
              const selected = w.id === selectedId;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(w.id);
                    if (w.unlocked) onSelectWeapon(w.id);
                  }}
                  className={`flex items-center justify-between px-4 py-2.5 text-left border-l-2 transition-colors ${
                    selected
                      ? 'border-amber-400 bg-white/[0.06] text-white'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-medium tracking-wide">{w.shortName}</div>
                    <div className="text-[10px] text-slate-500 tabular-nums">
                      {w.isMelee ? 'Melee' : `${w.maxMag} rnd`}
                    </div>
                  </div>
                  {!w.unlocked && (
                    <span className="text-[10px] uppercase tracking-wider text-slate-600">Lock</span>
                  )}
                  {equippedWeapon === w.id && w.unlocked && (
                    <span className="text-[9px] uppercase tracking-widest text-amber-400">Eq</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Center: Interactive 3D PBR Turntable */}
          <div className="relative flex flex-col min-h-[260px] bg-[radial-gradient(ellipse_at_center,rgba(30,41,59,0.58)_0%,rgba(2,6,23,0.96)_72%)]">
            <div
              ref={mountRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              className="flex-1 w-full cursor-grab active:cursor-grabbing touch-none"
            />
            {activeSpec && (
              <div className="pointer-events-none absolute left-5 bottom-4 right-5 flex items-end justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-amber-400/90">
                    {activeSpec.isMelee ? 'Close Quarters' : 'Tactical Firearm'}
                  </div>
                  <div className="text-xl font-semibold text-white tracking-tight">
                    {activeSpec.name}
                  </div>
                </div>
                {activeSpec.unlocked && equippedWeapon !== activeSpec.id && (
                  <button
                    type="button"
                    onClick={() => onSelectWeapon(activeSpec.id)}
                    className="pointer-events-auto px-4 py-1.5 rounded-md bg-amber-400 text-slate-950 text-xs font-semibold tracking-wider uppercase hover:bg-amber-300 transition-colors"
                  >
                    Equip
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Live Attachments & Stats */}
          <div className="flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/10 p-5 overflow-y-auto gap-5">
            <div className="space-y-3">
              <div className="text-[10px] uppercase tracking-[0.22em] text-slate-400">
                Live Attachments
              </div>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {MOD_DEFS.map((m) => {
                  const active = weaponMods[m.key];
                  const costLabel = gameMode === 'sandbox' ? 'FREE' : `$${m.price}`;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => onBuyOrToggleMod(m.key)}
                      className="w-full py-3 flex items-center justify-between text-left group hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        {m.key === 'goldFinish' ? (
                          <Sparkles className={`w-3.5 h-3.5 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                        ) : m.key === 'suppressor' ? (
                          <Shield className={`w-3.5 h-3.5 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                        ) : (
                          <Zap className={`w-3.5 h-3.5 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                        )}
                        <div>
                          <div className={`text-xs font-medium ${active ? 'text-white' : 'text-slate-300'}`}>
                            {m.label}
                          </div>
                          <div className="text-[10px] text-slate-500">{m.effect}</div>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold tracking-wider uppercase tabular-nums ${
                          active ? 'text-emerald-400' : 'text-amber-300/90'
                        }`}
                      >
                        {active ? 'ON' : costLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-[10px] uppercase tracking-[0.22em] text-slate-400">
                Ballistics
              </div>
              <div className="space-y-2.5">
                {[
                  { label: 'Damage', val: stats.dmg, bar: 'bg-rose-400' },
                  { label: 'Accuracy', val: stats.acc, bar: 'bg-cyan-400' },
                  { label: 'Range', val: stats.range, bar: 'bg-amber-400' },
                  { label: 'Stealth', val: stats.stealth, bar: 'bg-emerald-400' },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400">{s.label}</span>
                      <span className="text-white tabular-nums font-medium">{s.val}</span>
                    </div>
                    <div className="h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${s.bar} transition-all duration-300`}
                        style={{ width: `${s.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
