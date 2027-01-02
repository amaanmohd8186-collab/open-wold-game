import React, { useRef, useState } from 'react';
import {
  Backpack,
  BedDouble,
  Building2,
  BusFront,
  CarFront,
  Coffee,
  Crosshair,
  Dices,
  Dumbbell,
  Flag,
  Flame,
  HeartPulse,
  RotateCw,
  Scissors,
  Shield,
  ShieldAlert,
  Ship,
  Smartphone,
  Store,
  Swords,
  TrainFront,
  Users,
  Volume2,
  Wrench,
} from 'lucide-react';
import {
  CameraMode,
  CustomAmmoType,
  FunExtrasHudState,
  InteractiveSpot,
  InventoryItemId,
  InventoryItemState,
  SquadOrderMode,
  VehicleKind,
  WeaponId,
  WeaponSlotInfo,
} from '../game/types';
import { Item3dThumb } from './Item3dThumb';

interface MobileTouchControlsProps {
  mode: 'foot' | 'driving';
  vehicleKind: VehicleKind | null;
  isParachuting: boolean;
  parachuteOpen: boolean;
  isSwimming: boolean;
  nearbyVehicleName: string | null;
  nearbySpot: InteractiveSpot | null;
  nearbyZiplineLabel: string | null;
  workoutActive: boolean;
  equippedWeapon: WeaponId;
  weapons: WeaponSlotInfo[];
  reloading: boolean;
  inventory: InventoryItemState[];
  itemIcons?: Record<string, string>;
  aimTargetHostile: boolean;
  isAiming: boolean;
  isCrouching: boolean;
  partnerMode: SquadOrderMode;
  ammoType?: CustomAmmoType;
  onCycleCustomAmmo?: () => void;
  underwaterHarpoonCooldown?: number;
  onTriggerHarpoon?: () => void;
  nitroFuel: number;
  nitroActive: boolean;
  plantedC4Count: number;
  onAnalogStick: (x: number, y: number) => void;
  onCameraLook: (deltaYaw: number, deltaPitch: number) => void;
  onVirtualControl: (key: 'gas' | 'brake' | 'action', pressed: boolean) => void;
  onNitroControl: (pressed: boolean) => void;
  onFlightControl: (dir: 'ascend' | 'descend', pressed: boolean) => void;
  onJump: () => void;
  onHonk: () => void;
  onEnterExitVehicle: () => void;
  onInteractSpot: () => void;
  onCycleWeapon: () => void;
  onFire: (firing: boolean) => void;
  onSetAiming: (aiming: boolean) => void;
  onToggleCrouch: () => void;
  onDodgeRoll: () => void;
  isInCover?: boolean;
  onToggleCover?: () => void;
  onTogglePartnerMode: () => void;
  onReload: () => void;
  onUseItem: (id: InventoryItemId) => void;
  onOpenPhone: () => void;
  onDetonateC4: () => void;
  seatbeltOn?: boolean;
  lookBehind?: boolean;
  droneActive?: boolean;
  onToggleSeatbelt?: () => void;
  onLookBehind?: (active: boolean) => void;
  onWheelieControl?: (pressed: boolean) => void;
  onDroneEmp?: () => void;
  onRecallDrone?: () => void;
  onSnapDronePhoto?: () => void;
  funExtras?: FunExtrasHudState;
  onFireGrapple?: () => void;
  onToggleWingsuit?: () => void;
  onLaunchFirework?: () => void;
  onThrowGulal?: () => void;
  onExitFunRide?: () => void;
  cameraMode?: CameraMode;
  onToggleInteriorCamera?: () => void;
}

export const MobileTouchControls: React.FC<MobileTouchControlsProps> = ({
  mode,
  vehicleKind,
  isParachuting,
  parachuteOpen,
  isSwimming,
  nearbyVehicleName,
  nearbySpot,
  nearbyZiplineLabel,
  workoutActive,
  equippedWeapon,
  weapons,
  reloading,
  inventory,
  itemIcons,
  aimTargetHostile,
  isAiming,
  isCrouching,
  partnerMode,
  ammoType = 'standard',
  onCycleCustomAmmo,
  underwaterHarpoonCooldown = 0,
  onTriggerHarpoon,
  nitroFuel,
  nitroActive,
  plantedC4Count,
  onAnalogStick,
  onCameraLook,
  onVirtualControl,
  onNitroControl,
  onFlightControl,
  onJump,
  onHonk,
  onEnterExitVehicle,
  onInteractSpot,
  onCycleWeapon,
  onFire,
  onSetAiming,
  onToggleCrouch,
  onDodgeRoll,
  isInCover = false,
  onToggleCover,
  onTogglePartnerMode,
  onReload,
  onUseItem,
  onOpenPhone,
  onDetonateC4,
  seatbeltOn = false,
  lookBehind = false,
  droneActive = false,
  onToggleSeatbelt,
  onLookBehind,
  onWheelieControl,
  onDroneEmp,
  onRecallDrone,
  onSnapDronePhoto,
  funExtras,
  onFireGrapple,
  onToggleWingsuit,
  onLaunchFirework,
  onThrowGulal,
  onExitFunRide,
  cameraMode,
  onToggleInteriorCamera,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const stickPointerId = useRef<number | null>(null);
  const lookPointerId = useRef<number | null>(null);
  const lastLookPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [bagOpen, setBagOpen] = useState(false);
  const maxRadius = 32;

  const activeWeapon = weapons.find((w) => w.id === equippedWeapon);
  const quickHealItem =
    inventory.find((i) => i.id === 'medkit' && i.count > 0) ??
    inventory.find((i) => i.id === 'lassi' && i.count > 0) ??
    inventory.find((i) => i.id === 'chai' && i.count > 0);
  const totalBagCount = inventory.reduce((sum, i) => sum + i.count, 0);

  const updateStickFromPoint = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    onAnalogStick(dx / maxRadius, -dy / maxRadius);
  };

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== null) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    stickPointerId.current = e.pointerId;
    updateStickFromPoint(e.clientX, e.clientY);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    e.preventDefault();
    updateStickFromPoint(e.clientX, e.clientY);
  };

  const resetStick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    stickPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onAnalogStick(0, 0);
  };

  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPointerId.current = e.pointerId;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lastLookPos.current.x;
    const dy = e.clientY - lastLookPos.current.y;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
    onCameraLook(-dx * 0.0065, dy * 0.0035);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    lookPointerId.current = null;
  };

  const bindHold = (key: 'gas' | 'brake' | 'action') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      onVirtualControl(key, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onVirtualControl(key, false);
    },
    onPointerCancel: () => onVirtualControl(key, false),
    onLostPointerCapture: () => onVirtualControl(key, false),
  });

  const bindFlight = (dir: 'ascend' | 'descend') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      onFlightControl(dir, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onFlightControl(dir, false);
    },
    onPointerCancel: () => onFlightControl(dir, false),
    onLostPointerCapture: () => onFlightControl(dir, false),
  });

  return (
    <>
      {/* Full-viewport Touch Camera Look surface behind HUD buttons */}
      <div
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        className="pointer-events-auto fixed inset-0 z-0 touch-none"
        aria-hidden="true"
      />

      <div className="pointer-events-none relative z-10 flex w-full items-end justify-between gap-1 pl-[max(0.35rem,env(safe-area-inset-left))] pr-[max(0.35rem,env(safe-area-inset-right))] pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        {/* Left Thumb Zone: Analog Joystick + Quick Bag */}
        <div className="pointer-events-auto flex items-end gap-1.5">
          <div
            ref={padRef}
            onPointerDown={handleStickDown}
            onPointerMove={handleStickMove}
            onPointerUp={resetStick}
            onPointerCancel={resetStick}
            onLostPointerCapture={resetStick}
            role="application"
            aria-label={mode === 'driving' ? 'Steering stick' : 'Movement stick'}
            className="relative flex h-[84px] w-[84px] touch-none items-center justify-center rounded-full border-2 border-[#f43f5e]/45 bg-[#0b101a]/65 shadow-xl sm:h-[96px] sm:w-[96px] [@media(max-height:500px)]:h-[82px] [@media(max-height:500px)]:w-[82px]"
          >
            <div className="pointer-events-none absolute inset-2.5 rounded-full border border-white/15" />
            <div
              className="pointer-events-none h-9 w-9 rounded-full border border-white/60 bg-[#f43f5e] shadow-md transition-transform duration-75 sm:h-10 sm:w-10"
              style={{
                transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              }}
            />
          </div>

          <div className="relative flex flex-col gap-1.5">
            {bagOpen && (
              <div className="absolute bottom-14 left-0 flex w-56 flex-col gap-1 rounded-xl border border-[#22d3ee]/45 bg-[#0b101a]/95 p-2 shadow-2xl">
                <div className="text-[10px] font-semibold tracking-wider text-[#22d3ee] uppercase">
                  Inventory Bag
                </div>
                {inventory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.count <= 0}
                    onClick={() => {
                      onUseItem(item.id);
                      setBagOpen(false);
                    }}
                    className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs ${
                      item.count > 0
                        ? 'bg-[#141c2b] text-[#f8fafc] active:bg-[#1e293b]'
                        : 'bg-[#141c2b]/40 text-[#64748b]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Item3dThumb id={item.id} icons={itemIcons} label={item.shortName} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{item.shortName}</div>
                        <div className="truncate text-[10px] text-[#94a3b8]">{item.effectLabel}</div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono-num font-bold text-[#fbbf24]">×{item.count}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onOpenPhone}
              aria-label="Open smartphone"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22d3ee]/60 bg-[#0b101a]/88 text-[#22d3ee] shadow active:scale-95 sm:h-10 sm:w-10"
            >
              <Smartphone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            {quickHealItem && (
              <button
                type="button"
                onClick={() => onUseItem(quickHealItem.id)}
                aria-label={`Use ${quickHealItem.shortName}`}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#34d399]/60 bg-[#0b101a]/88 text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_12px_rgba(0,0,0,0.55)] active:scale-95 sm:h-10 sm:w-10"
              >
                {itemIcons?.[quickHealItem.id] ? (
                  <img
                    src={itemIcons[quickHealItem.id]}
                    alt={quickHealItem.shortName}
                    draggable={false}
                    className="h-6 w-6 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] sm:h-7 sm:w-7"
                  />
                ) : (
                  <HeartPulse className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setBagOpen((v) => !v)}
              aria-label="Open inventory bag"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#22d3ee]/50 bg-[#0b101a]/82 text-[#f8fafc] shadow active:scale-95 sm:h-10 sm:w-10"
            >
              <Backpack className="h-3.5 w-3.5 text-[#22d3ee] sm:h-4 sm:w-4" />
              <span className="font-mono-num absolute -top-1 -right-1 rounded-full bg-[#f43f5e] px-1 text-[8px] font-bold text-white sm:px-1.5 sm:text-[9px]">
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>

        {/* Center Compact Weapon Strip (On Foot) */}
        {mode === 'foot' &&
          activeWeapon &&
          !droneActive &&
          !funExtras?.balloonActive &&
          !funExtras?.ropewayActive && (
          <div className="pointer-events-auto hidden items-center gap-1.5 min-[540px]:flex">
            <button
              type="button"
              onClick={onCycleWeapon}
              className="flex h-11 items-center gap-2 rounded-full border border-white/25 bg-[#0b101a]/92 pr-3.5 pl-1.5 text-xs font-semibold text-[#f8fafc] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(0,0,0,0.6)] active:scale-95"
            >
              <Item3dThumb
                id={activeWeapon.id}
                icons={itemIcons}
                label={activeWeapon.shortName}
                size="xs"
                className="h-8 w-8 rounded-full border-white/15"
              />
              <span className="text-[#fbbf24]">{activeWeapon.shortName}</span>
              <span className="font-mono-num text-[11px] text-[#cbd5e1]">
                {activeWeapon.isMelee
                  ? 'Melee'
                  : reloading
                    ? 'Reload...'
                    : `${activeWeapon.ammo}/${activeWeapon.reserveAmmo}`}
              </span>
            </button>
            {!activeWeapon.isMelee && (
              <button
                type="button"
                onClick={onReload}
                aria-label="Reload weapon"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0b101a]/88 text-[#22d3ee] active:scale-95"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            )}
            {plantedC4Count > 0 && (
              <button
                type="button"
                onClick={onDetonateC4}
                aria-label="Detonate Sticky C4"
                className="flex h-11 items-center justify-center rounded-full border-2 border-[#fda4af] bg-[#e11d48] px-3 text-[11px] font-bold text-white shadow-lg active:scale-95"
              >
                BOOM ×{plantedC4Count}
              </button>
            )}
          </div>
        )}

        {/* Right Thumb Zone: Free Fire Combat & Action Cluster */}
        <div className="pointer-events-auto flex max-w-[66vw] touch-none flex-col items-end gap-1.5 sm:max-w-none sm:gap-2">
          {nearbySpot && !workoutActive && (
            <button
              type="button"
              onClick={onInteractSpot}
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border-2 border-[#fb923c] bg-[#f97316] px-4 text-xs font-bold text-[#0b101a] shadow-lg active:scale-95"
            >
              {nearbySpot.kind === 'gym' ? (
                <Dumbbell className="h-4 w-4" />
              ) : nearbySpot.kind === 'chai' ? (
                <Coffee className="h-4 w-4" />
              ) : nearbySpot.kind === 'arms' ? (
                <Shield className="h-4 w-4" />
              ) : nearbySpot.kind === 'safehouse' ? (
                <BedDouble className="h-4 w-4" />
              ) : nearbySpot.kind === 'barber' ? (
                <Scissors className="h-4 w-4" />
              ) : nearbySpot.kind === 'garage' || nearbySpot.kind === 'pay_n_spray' ? (
                <Wrench className="h-4 w-4" />
              ) : nearbySpot.kind === 'street_race' ? (
                <Flag className="h-4 w-4" />
              ) : nearbySpot.kind === 'heist' ? (
                <ShieldAlert className="h-4 w-4" />
              ) : nearbySpot.kind === 'casino' ? (
                <Dices className="h-4 w-4" />
              ) : nearbySpot.kind === 'metro_station' || nearbySpot.kind === 'biome_railway' ? (
                <TrainFront className="h-4 w-4" />
              ) : nearbySpot.kind === 'transit_bus' ? (
                <BusFront className="h-4 w-4" />
              ) : nearbySpot.kind === 'transit_cruise' ? (
                <Ship className="h-4 w-4" />
              ) : nearbySpot.kind === 'gta6_showroom' || nearbySpot.kind === 'gta6_penthouse' || nearbySpot.kind === 'gta6_hospital' || nearbySpot.kind === 'gta6_police_hq' ? (
                <Building2 className="h-4 w-4" />
              ) : (
                <Store className="h-4 w-4" />
              )}
              <span className="max-w-[165px] truncate">{nearbySpot.actionLabel}</span>
            </button>
          )}
          {!nearbySpot && nearbyZiplineLabel && !workoutActive && (
            <button
              type="button"
              onClick={onInteractSpot}
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border-2 border-[#67e8f9] bg-[#22d3ee] px-4 text-xs font-bold text-[#0b101a] shadow-lg active:scale-95"
            >
              <span className="max-w-[180px] truncate">{nearbyZiplineLabel}</span>
            </button>
          )}

          {droneActive ? (
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1.5">
                {onSnapDronePhoto && (
                  <button
                    type="button"
                    onClick={onSnapDronePhoto}
                    className="flex h-11 items-center justify-center rounded-full border border-[#38bdf8] bg-[#0b101a]/90 px-3 text-[11px] font-bold text-[#7dd3fc] active:scale-95"
                  >
                    PHOTO
                  </button>
                )}
                {onDroneEmp && (
                  <button
                    type="button"
                    onClick={onDroneEmp}
                    className="flex h-11 items-center justify-center rounded-full border border-[#22d3ee] bg-[#0891b2] px-3.5 text-[11px] font-bold text-white active:scale-95"
                  >
                    EMP
                  </button>
                )}
                {onRecallDrone && (
                  <button
                    type="button"
                    onClick={onRecallDrone}
                    className="flex h-11 items-center justify-center rounded-full border border-[#f43f5e] bg-[#0b101a]/90 px-3 text-[11px] font-bold text-[#fda4af] active:scale-95"
                  >
                    RECALL
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  {...bindFlight('descend')}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/60 bg-[#0b101a]/90 text-[11px] font-bold text-rose-300 active:scale-95"
                >
                  DOWN
                </button>
                <button
                  type="button"
                  {...bindFlight('ascend')}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-[#22d3ee] bg-[#0b101a]/90 text-[11px] font-bold text-[#22d3ee] active:scale-95"
                >
                  UP
                </button>
              </div>
            </div>
          ) : funExtras?.balloonActive ? (
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1.5">
                {funExtras.diwaliActive && onLaunchFirework && (
                  <button
                    type="button"
                    onClick={onLaunchFirework}
                    className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#fb923c] bg-[#0b101a] px-3 text-[11px] font-bold whitespace-nowrap text-[#fed7aa] active:scale-95"
                  >
                    ROCKET
                  </button>
                )}
                {funExtras.holiActive && onThrowGulal && (
                  <button
                    type="button"
                    onClick={onThrowGulal}
                    className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#f472b6] bg-[#0b101a] px-3 text-[11px] font-bold whitespace-nowrap text-[#fbcfe8] active:scale-95"
                  >
                    GULAL
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => (onExitFunRide ? onExitFunRide() : onEnterExitVehicle())}
                  className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#f43f5e] bg-[#0b101a] px-3.5 text-[11px] font-bold whitespace-nowrap text-[#fda4af] active:scale-95"
                >
                  EXIT
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  {...bindFlight('descend')}
                  className="flex h-14 min-w-[58px] items-center justify-center rounded-xl border border-rose-400/70 bg-[#141c2b] px-3 text-[11px] font-bold whitespace-nowrap text-rose-300 active:scale-95"
                >
                  DOWN
                </button>
                <button
                  type="button"
                  {...bindFlight('ascend')}
                  className="flex h-14 min-w-[58px] items-center justify-center rounded-xl border border-[#fbbf24] bg-[#141c2b] px-3 text-[11px] font-bold whitespace-nowrap text-[#fde68a] active:scale-95"
                >
                  UP
                </button>
              </div>
            </div>
          ) : funExtras?.ropewayActive ? (
            <div className="flex items-center gap-1.5">
              {funExtras.diwaliActive && onLaunchFirework && (
                <button
                  type="button"
                  onClick={onLaunchFirework}
                  className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#fb923c] bg-[#0b101a] px-3 text-[11px] font-bold whitespace-nowrap text-[#fed7aa] active:scale-95"
                >
                  ROCKET
                </button>
              )}
              {funExtras.holiActive && onThrowGulal && (
                <button
                  type="button"
                  onClick={onThrowGulal}
                  className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#f472b6] bg-[#0b101a] px-3 text-[11px] font-bold whitespace-nowrap text-[#fbcfe8] active:scale-95"
                >
                  GULAL
                </button>
              )}
              <button
                type="button"
                onClick={() => (onExitFunRide ? onExitFunRide() : onEnterExitVehicle())}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#f43f5e] bg-[#0b101a] px-4 text-xs font-bold whitespace-nowrap text-[#fda4af] active:scale-95"
              >
                EXIT
              </button>
            </div>
          ) : funExtras?.activeRide ? (
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1.5">
                {funExtras.diwaliActive && onLaunchFirework && (
                  <button
                    type="button"
                    onClick={onLaunchFirework}
                    className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#fb923c] bg-[#0b101a] px-3 text-[11px] font-bold whitespace-nowrap text-[#fed7aa] active:scale-95"
                  >
                    ROCKET
                  </button>
                )}
                {funExtras.holiActive && onThrowGulal && (
                  <button
                    type="button"
                    onClick={onThrowGulal}
                    className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#f472b6] bg-[#0b101a] px-3 text-[11px] font-bold whitespace-nowrap text-[#fbcfe8] active:scale-95"
                  >
                    GULAL
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => (onExitFunRide ? onExitFunRide() : onEnterExitVehicle())}
                  className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#f43f5e] bg-[#0b101a] px-3.5 text-[11px] font-bold whitespace-nowrap text-[#fda4af] active:scale-95"
                >
                  EXIT
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onJump();
                  }}
                  className="flex h-14 min-w-[68px] items-center justify-center rounded-xl border-2 border-[#34d399] bg-[#141c2b] px-4 text-xs font-bold whitespace-nowrap text-[#6ee7b7] active:scale-95"
                >
                  {funExtras.activeRide === 'skateboard' || funExtras.activeRide === 'hoverboard'
                    ? 'TRICK'
                    : 'JUMP'}
                </button>
              </div>
            </div>
          ) : mode === 'driving' ? (
            <>
              <div className="flex max-w-full flex-wrap items-center justify-end gap-1 sm:gap-1.5">
                {onWheelieControl &&
                  (vehicleKind === 'bike' ||
                    vehicleKind === 'superbike' ||
                    vehicleKind === 'bullet_350' ||
                    vehicleKind === 'bmx' ||
                    vehicleKind === 'pizza_boy') && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        onWheelieControl(true);
                      }}
                      onPointerUp={(e) => {
                        e.preventDefault();
                        onWheelieControl(false);
                      }}
                      onPointerCancel={() => onWheelieControl(false)}
                      onLostPointerCapture={() => onWheelieControl(false)}
                      className="flex h-11 items-center rounded-full border border-[#f59e0b]/70 bg-[#0b101a]/88 px-2.5 text-[10px] font-bold text-[#fde68a] active:bg-[#f59e0b] active:text-[#0b101a]"
                    >
                      WHEELIE
                    </button>
                  )}
                {onToggleSeatbelt &&
                  vehicleKind !== 'bike' &&
                  vehicleKind !== 'superbike' &&
                  vehicleKind !== 'bullet_350' &&
                  vehicleKind !== 'bmx' &&
                  vehicleKind !== 'pizza_boy' &&
                  vehicleKind !== 'quad_bike' && (
                    <button
                      type="button"
                      onClick={onToggleSeatbelt}
                      className={`flex h-11 items-center rounded-full border px-2.5 text-[10px] font-bold active:scale-95 ${
                        seatbeltOn
                          ? 'border-[#34d399] bg-[#064e3b] text-[#6ee7b7]'
                          : 'border-[#f59e0b]/70 bg-[#0b101a]/88 text-[#fde68a]'
                      }`}
                    >
                      BELT
                    </button>
                  )}
                {onToggleInteriorCamera && (
                  <button
                    type="button"
                    onClick={onToggleInteriorCamera}
                    className={`flex h-11 items-center rounded-lg border px-2.5 text-[10px] font-bold tracking-wide active:scale-95 ${
                      cameraMode === 'cockpit'
                        ? 'border-[#22d3ee] bg-[#0891b2] text-white'
                        : 'border-white/25 bg-[#0b101a]/88 text-[#e2e8f0]'
                    }`}
                  >
                    {cameraMode === 'cockpit' ? 'OUT' : 'INSIDE'}
                  </button>
                )}
                {onLookBehind && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      onLookBehind(true);
                    }}
                    onPointerUp={(e) => {
                      e.preventDefault();
                      onLookBehind(false);
                    }}
                    onPointerCancel={() => onLookBehind(false)}
                    onLostPointerCapture={() => onLookBehind(false)}
                    className={`flex h-11 items-center rounded-full border px-2.5 text-[10px] font-bold active:scale-95 ${
                      lookBehind
                        ? 'border-[#22d3ee] bg-[#0891b2] text-white'
                        : 'border-white/25 bg-[#0b101a]/88 text-[#e2e8f0]'
                    }`}
                  >
                    REAR
                  </button>
                )}
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onFire(true);
                  }}
                  onPointerUp={(e) => {
                    e.preventDefault();
                    onFire(false);
                  }}
                  onPointerCancel={() => onFire(false)}
                  onLostPointerCapture={() => onFire(false)}
                  aria-label="Drive-by fire"
                  className="flex h-11 items-center gap-1 rounded-full border border-[#f43f5e] bg-[#f43f5e]/85 px-3 text-[11px] font-bold text-white active:scale-95"
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  <span>SHOOT</span>
                </button>
                <button
                  type="button"
                  onClick={onHonk}
                  aria-label="Honk horn"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0b101a]/80 text-[#f8fafc] active:scale-95"
                >
                  <Volume2 className="h-4 w-4 text-[#fbbf24]" />
                </button>
                <button
                  type="button"
                  onClick={onEnterExitVehicle}
                  aria-label="Exit vehicle"
                  className="flex h-11 min-w-[64px] items-center justify-center gap-1 rounded-full border border-[#fbbf24]/65 bg-[#0b101a]/80 px-3 text-xs font-semibold text-[#f8fafc] active:scale-95"
                >
                  <CarFront className="h-4 w-4 text-[#fbbf24]" />
                  <span>Exit</span>
                </button>
              </div>
              <div className="flex items-end gap-1.5 sm:gap-2">
                {vehicleKind === 'helicopter' ||
                vehicleKind === 'seaplane' ||
                vehicleKind === 'fighter_jet' ||
                vehicleKind === 'submarine' ||
                vehicleKind === 'jetpack' ? (
                  <>
                    <button
                      type="button"
                      {...bindFlight('descend')}
                      className="flex h-10 min-w-[44px] items-center justify-center rounded-full border border-rose-400/60 bg-[#0b101a]/88 px-2 text-[9px] font-bold tracking-wide text-rose-300 active:scale-95 active:bg-rose-500 active:text-white sm:h-11 sm:min-w-[48px] sm:text-[10px]"
                    >
                      {vehicleKind === 'submarine' ? 'DIVE' : 'DOWN'}
                    </button>
                    <button
                      type="button"
                      {...bindFlight('ascend')}
                      className="flex h-10 min-w-[44px] items-center justify-center rounded-full border border-[#22d3ee]/70 bg-[#0b101a]/88 px-2 text-[9px] font-bold tracking-wide text-[#22d3ee] active:scale-95 active:bg-[#22d3ee] active:text-[#0b101a] sm:h-11 sm:min-w-[48px] sm:text-[10px]"
                    >
                      {vehicleKind === 'submarine' ? 'RISE' : 'UP'}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        onNitroControl(true);
                      }}
                      onPointerUp={(e) => {
                        e.preventDefault();
                        onNitroControl(false);
                      }}
                      onPointerCancel={() => onNitroControl(false)}
                      onLostPointerCapture={() => onNitroControl(false)}
                      aria-label="Activate Nitro boost"
                      className={`flex h-10 w-10 flex-col items-center justify-center rounded-full border text-[9px] font-bold tracking-wide active:scale-95 sm:h-11 sm:w-11 sm:text-[10px] ${
                        nitroActive
                          ? 'border-[#22d3ee] bg-[#22d3ee] text-[#082f49]'
                          : nitroFuel > 10
                            ? 'border-[#22d3ee]/60 bg-[#0b101a]/85 text-[#22d3ee]'
                            : 'border-white/15 bg-[#0b101a]/70 text-[#64748b]'
                      }`}
                    >
                      <Flame className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span>NOS</span>
                    </button>
                    <button
                      type="button"
                      {...bindHold('action')}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f59e0b]/60 bg-[#0b101a]/80 text-[9px] font-bold tracking-wide text-[#fbbf24] active:scale-95 active:bg-[#f59e0b] active:text-[#0b101a] sm:h-11 sm:w-11 sm:text-[10px]"
                    >
                      DRIFT
                    </button>
                  </>
                )}
                <button
                  type="button"
                  {...bindHold('brake')}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-400/60 bg-[#0b101a]/80 text-[10px] font-bold tracking-wide text-rose-300 active:scale-95 active:bg-rose-500 active:text-white sm:h-12 sm:w-12 sm:text-[11px]"
                >
                  REV
                </button>
                <button
                  type="button"
                  {...bindHold('gas')}
                  className="flex h-13 w-13 items-center justify-center rounded-full border-2 border-[#10b981] bg-[#10b981]/90 text-[11px] font-bold tracking-wider text-[#062016] shadow-lg active:scale-95 active:bg-[#34d399] sm:h-15 sm:w-15 sm:text-xs"
                >
                  {vehicleKind === 'helicopter' ||
                  vehicleKind === 'seaplane' ||
                  vehicleKind === 'fighter_jet' ||
                  vehicleKind === 'jetpack'
                    ? 'FLY'
                    : vehicleKind === 'submarine'
                      ? 'SUB'
                      : 'GAS'}
                </button>
              </div>
            </>
          ) : (
            <>
              {nearbyVehicleName && !workoutActive && (
                <button
                  type="button"
                  onClick={onEnterExitVehicle}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#fbbf24] bg-[#fbbf24] px-3.5 text-xs font-bold text-[#0b101a] shadow-lg active:scale-95"
                >
                  <CarFront className="h-4 w-4" />
                  <span className="max-w-[140px] truncate">Drive {nearbyVehicleName}</span>
                </button>
              )}
              {(funExtras || onFireGrapple) && (
                <div className="flex items-center gap-1.5">
                  {funExtras?.diwaliActive && onLaunchFirework && (
                    <button
                      type="button"
                      onClick={onLaunchFirework}
                      className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#fb923c] bg-[#0b101a] px-2.5 text-[10px] font-bold whitespace-nowrap text-[#fed7aa] active:scale-95"
                    >
                      ROCKET
                    </button>
                  )}
                  {funExtras?.holiActive && onThrowGulal && (
                    <button
                      type="button"
                      onClick={onThrowGulal}
                      className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#f472b6] bg-[#0b101a] px-2.5 text-[10px] font-bold whitespace-nowrap text-[#fbcfe8] active:scale-95"
                    >
                      GULAL
                    </button>
                  )}
                  {(isParachuting || funExtras?.wingsuitActive) && onToggleWingsuit && (
                    <button
                      type="button"
                      onClick={onToggleWingsuit}
                      className={`flex min-h-[40px] items-center justify-center rounded-xl border px-3 text-[10px] font-bold whitespace-nowrap active:scale-95 ${
                        funExtras?.wingsuitActive
                          ? 'border-[#22d3ee] bg-[#141c2b] text-[#67e8f9]'
                          : 'border-white/25 bg-[#0b101a] text-[#e2e8f0]'
                      }`}
                    >
                      WINGSUIT
                    </button>
                  )}
                  {!isParachuting && !isSwimming && onFireGrapple && (
                    <button
                      type="button"
                      disabled={(funExtras?.grappleCooldown ?? 0) > 0.05}
                      onClick={onFireGrapple}
                      className={`flex min-h-[40px] items-center justify-center rounded-xl border px-2.5 text-[10px] font-bold whitespace-nowrap active:scale-95 disabled:opacity-55 ${
                        funExtras?.grappleActive
                          ? 'border-[#38bdf8] bg-[#141c2b] text-[#7dd3fc]'
                          : 'border-[#38bdf8]/65 bg-[#0b101a] text-[#bae6fd]'
                      }`}
                    >
                      {(funExtras?.grappleCooldown ?? 0) > 0.05 ? (
                        <span className="font-mono">{funExtras!.grappleCooldown.toFixed(1)}s</span>
                      ) : (
                        'HOOK'
                      )}
                    </button>
                  )}
                </div>
              )}
              <div className="flex max-w-full flex-wrap items-center justify-end gap-1 sm:gap-1.5">
                {isSwimming && onTriggerHarpoon && (
                  <button
                    type="button"
                    disabled={underwaterHarpoonCooldown > 0.05}
                    onClick={onTriggerHarpoon}
                    className="flex h-8 items-center gap-1 rounded-full border border-cyan-400/75 bg-[#0b101a]/90 px-2.5 text-[9px] font-bold text-cyan-200 active:scale-95 disabled:opacity-55 sm:h-9 sm:text-[10px]"
                  >
                    <span>
                      {underwaterHarpoonCooldown > 0.05
                        ? `HARPOON ${underwaterHarpoonCooldown.toFixed(1)}s`
                        : 'HARPOON'}
                    </span>
                  </button>
                )}
                {onCycleCustomAmmo && !activeWeapon?.isMelee && (
                  <button
                    type="button"
                    onClick={onCycleCustomAmmo}
                    className={`flex h-8 items-center gap-1 rounded-full border px-2 text-[9px] font-bold active:scale-95 sm:h-9 sm:px-2.5 sm:text-[10px] ${
                      ammoType === 'incendiary'
                        ? 'border-orange-400 bg-[#1a120a] text-orange-300'
                        : ammoType === 'ap'
                          ? 'border-sky-400 bg-[#0b1524] text-sky-300'
                          : 'border-white/25 bg-[#0b101a]/88 text-slate-200'
                    }`}
                  >
                    <span>{ammoType === 'incendiary' ? 'INC' : ammoType === 'ap' ? 'AP' : 'STD'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onTogglePartnerMode}
                  className="flex h-8 items-center gap-1 rounded-full border border-[#34d399]/60 bg-[#0b101a]/88 px-2 text-[9px] font-bold text-[#6ee7b7] active:scale-95 sm:h-9 sm:px-2.5 sm:text-[10px]"
                >
                  <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>{partnerMode.toUpperCase()}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleCrouch}
                  className={`flex h-8 items-center justify-center rounded-full border px-2 text-[9px] font-bold active:scale-95 sm:h-9 sm:px-2.5 sm:text-[10px] ${
                    isCrouching
                      ? 'border-[#22d3ee] bg-[#22d3ee] text-[#082f49]'
                      : 'border-white/25 bg-[#0b101a]/88 text-[#e2e8f0]'
                  }`}
                >
                  {isSwimming ? (isCrouching ? 'DIVE ON' : 'DIVE') : 'CROUCH'}
                </button>
                <button
                  type="button"
                  onClick={onDodgeRoll}
                  className="flex h-8 items-center justify-center rounded-full border border-[#fbbf24]/60 bg-[#0b101a]/88 px-2 text-[9px] font-bold text-[#fde68a] active:scale-95 sm:h-9 sm:px-2.5 sm:text-[10px]"
                >
                  ROLL
                </button>
                {onToggleCover && !isSwimming && !isParachuting && (
                  <button
                    type="button"
                    onClick={onToggleCover}
                    className={`flex h-8 items-center justify-center gap-1 rounded-full border px-2 text-[9px] font-bold active:scale-95 sm:h-9 sm:px-2.5 sm:text-[10px] ${
                      isInCover
                        ? 'border-[#38bdf8] bg-[#38bdf8] text-[#082f49]'
                        : 'border-white/25 bg-[#0b101a]/88 text-[#e2e8f0]'
                    }`}
                  >
                    <Shield className="h-3 w-3" />
                    <span>{isInCover ? 'PEEK' : 'COVER'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSetAiming(!isAiming)}
                  className={`flex h-8 items-center justify-center rounded-full border px-2.5 text-[9px] font-bold active:scale-95 sm:h-9 sm:px-3 sm:text-[10px] ${
                    isAiming
                      ? 'border-[#f43f5e] bg-[#f43f5e] text-white'
                      : 'border-white/30 bg-[#0b101a]/88 text-[#f8fafc]'
                  }`}
                >
                  {equippedWeapon === 'sniper' ? 'SCOPE' : 'AIM'}
                </button>
              </div>
              <div className="flex items-end gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onJump();
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-[9px] font-bold tracking-wide active:scale-95 sm:h-11 sm:w-11 sm:text-[10px] ${
                    isParachuting && !parachuteOpen
                      ? 'border-[#22d3ee] bg-[#22d3ee] text-[#082f49]'
                      : 'border-white/30 bg-[#0b101a]/80 text-[#f8fafc]'
                  }`}
                >
                  {isParachuting ? (parachuteOpen ? 'GLIDE' : 'CHUTE') : isSwimming ? 'RISE' : 'JUMP'}
                </button>
                <button
                  type="button"
                  {...bindHold('action')}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#22d3ee]/55 bg-[#0b101a]/80 text-[9px] font-bold tracking-wide text-[#ecfeff] active:scale-95 active:bg-[#22d3ee] active:text-[#0b101a] sm:h-11 sm:w-11 sm:text-[10px]"
                >
                  RUN
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onFire(true);
                  }}
                  onPointerUp={(e) => {
                    e.preventDefault();
                    onFire(false);
                  }}
                  onPointerCancel={() => onFire(false)}
                  onLostPointerCapture={() => onFire(false)}
                  aria-label="Fire weapon or punch"
                  className={`flex h-13 w-13 flex-col items-center justify-center rounded-full border-2 text-[9px] font-bold tracking-wider shadow-lg active:scale-95 sm:h-15 sm:w-15 sm:text-[10px] ${
                    aimTargetHostile
                      ? 'border-[#fda4af] bg-[#e11d48] text-white'
                      : 'border-[#f43f5e] bg-[#f43f5e]/90 text-white'
                  }`}
                >
                  {activeWeapon?.isMelee ? (
                    <Swords className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : (
                    <Crosshair className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                  <span>{activeWeapon?.isMelee ? 'HIT' : 'FIRE'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};
