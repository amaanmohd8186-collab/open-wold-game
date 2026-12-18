import type {
  CustomMapHudState,
  CustomMapSettings,
  InventoryItemState,
  VehicleKind,
  WeaponSlotInfo,
} from './types';

export type LobbyCameraPreset = 'duo' | 'hero' | 'ride' | 'wide';
export type LobbySpawnId = 'ocean_drive' | 'central_park' | 'starfish' | 'airfield' | 'custom_map';

export const SAVE_STORAGE_KEY = 'leonida_vi_save_v1';

export const LOBBY_STARTER_KINDS: VehicleKind[] = [
  'pegassi',
  'convertible',
  'cheetah',
  'thar_4x4',
  'superbike',
  'bullet_350',
  'bmx',
  'rickshaw',
  'truck',
];

export const LOBBY_PAINT_SWATCHES: Array<{ hex: number | null; label: string; css: string }> = [
  { hex: 0x565e6b, label: 'Gunmetal', css: '#565e6b' },
  {
    hex: null,
    label: 'Factory',
    css: 'linear-gradient(135deg, #94a3b8 0%, #f8fafc 50%, #334155 100%)',
  },
  { hex: 0xf43f5e, label: 'Vice Coral', css: '#f43f5e' },
  { hex: 0x22d3ee, label: 'Ocean Cyan', css: '#22d3ee' },
  { hex: 0xfbbf24, label: 'Sunset Gold', css: '#fbbf24' },
  { hex: 0x10b981, label: 'Emerald', css: '#10b981' },
  { hex: 0x18181b, label: 'Obsidian', css: '#18181b' },
  { hex: 0xf8fafc, label: 'Pearl', css: '#f8fafc' },
];

export const DEFAULT_LOBBY_PAINT_HEX = 0x565e6b;

export const SHARED_CUSTOM_MAP_SETTINGS: CustomMapSettings = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  offsetZ: 0,
  rotationDeg: 0,
  flipZUp: false,
  hideDefaultCity: true,
  autoCollision: true,
};

export const SHARED_CUSTOM_MAP_HUD: CustomMapHudState = {
  active: false,
  loading: false,
  fileName: null,
  meshCount: 0,
  triangleCount: 0,
  widthM: 0,
  depthM: 0,
  settings: { ...SHARED_CUSTOM_MAP_SETTINGS },
  error: null,
  savedLocally: false,
};

export function createStarterWeapons(): WeaponSlotInfo[] {
  return [
    { id: 'fists', name: 'Street Brawl', shortName: 'Fists', unlocked: true, ammo: 0, maxMag: 0, reserveAmmo: 0, damage: 25, fireRate: 0.34, range: 2.8, isMelee: true },
    { id: 'bat', name: 'Desi Cricket Bat', shortName: 'Bat', unlocked: true, ammo: 0, maxMag: 0, reserveAmmo: 0, damage: 48, fireRate: 0.44, range: 3.3, isMelee: true },
    { id: 'katana', name: 'Neon Cyber Katana', shortName: 'Katana', unlocked: false, ammo: 0, maxMag: 0, reserveAmmo: 0, damage: 82, fireRate: 0.3, range: 3.7, isMelee: true },
    { id: 'chainsaw', name: 'Vice Street Chainsaw', shortName: 'Saw', unlocked: false, ammo: 0, maxMag: 0, reserveAmmo: 0, damage: 98, fireRate: 0.2, range: 3.4, isMelee: true },
    { id: 'pistol', name: 'Vice 9mm Pistol', shortName: '9mm', unlocked: true, ammo: 12, maxMag: 12, reserveAmmo: 84, damage: 38, fireRate: 0.24, range: 44, isMelee: false },
    { id: 'smg', name: 'Tec-9 Micro SMG', shortName: 'SMG', unlocked: false, ammo: 32, maxMag: 32, reserveAmmo: 128, damage: 24, fireRate: 0.085, range: 38, isMelee: false },
    { id: 'shotgun', name: 'Pump Shotgun', shortName: 'Shotgun', unlocked: false, ammo: 6, maxMag: 6, reserveAmmo: 18, damage: 84, fireRate: 0.72, range: 22, isMelee: false },
    { id: 'rifle', name: 'AK-47 Carbine', shortName: 'AK-47', unlocked: false, ammo: 30, maxMag: 30, reserveAmmo: 90, damage: 34, fireRate: 0.115, range: 54, isMelee: false },
    { id: 'sniper', name: 'Longshot 50 Sniper', shortName: 'Sniper', unlocked: false, ammo: 5, maxMag: 5, reserveAmmo: 20, damage: 145, fireRate: 0.92, range: 90, isMelee: false },
    { id: 'minigun', name: 'V8 Vulcan Minigun', shortName: 'Minigun', unlocked: false, ammo: 200, maxMag: 200, reserveAmmo: 400, damage: 28, fireRate: 0.055, range: 64, isMelee: false },
    { id: 'rpg', name: 'RPG-7 Launcher', shortName: 'RPG', unlocked: false, ammo: 1, maxMag: 1, reserveAmmo: 4, damage: 220, fireRate: 1.35, range: 78, isMelee: false },
    { id: 'grenade', name: 'Frag Grenade', shortName: 'Frag', unlocked: false, ammo: 3, maxMag: 3, reserveAmmo: 6, damage: 175, fireRate: 0.72, range: 30, isMelee: false },
    { id: 'katta', name: 'Desi Sawed-Off Katta', shortName: 'Katta', unlocked: false, ammo: 2, maxMag: 2, reserveAmmo: 16, damage: 120, fireRate: 0.65, range: 18, isMelee: false },
    { id: 'taser', name: 'Shock Stun Taser', shortName: 'Taser', unlocked: false, ammo: 8, maxMag: 8, reserveAmmo: 24, damage: 10, fireRate: 0.48, range: 16, isMelee: false },
    { id: 'flamethrower', name: 'Inferno Flamethrower', shortName: 'Flame', unlocked: false, ammo: 100, maxMag: 100, reserveAmmo: 200, damage: 22, fireRate: 0.09, range: 15, isMelee: false },
    { id: 'stinger', name: 'Stinger Homing Launcher', shortName: 'Stinger', unlocked: false, ammo: 1, maxMag: 1, reserveAmmo: 5, damage: 250, fireRate: 1.45, range: 90, isMelee: false },
    { id: 'sticky_c4', name: 'Remote Sticky C4', shortName: 'C4', unlocked: false, ammo: 4, maxMag: 4, reserveAmmo: 8, damage: 240, fireRate: 0.52, range: 22, isMelee: false },
    { id: 'molotov', name: 'Molotov Cocktail', shortName: 'Molotov', unlocked: false, ammo: 3, maxMag: 3, reserveAmmo: 6, damage: 95, fireRate: 0.68, range: 26, isMelee: false },
  ];
}

export function createStarterInventory(): InventoryItemState[] {
  return [
    { id: 'chai', name: 'Masala Chai', shortName: 'Chai', effectLabel: '+15 HP · +40 Stam', count: 1 },
    { id: 'lassi', name: 'Cold Lassi & Snacks', shortName: 'Lassi', effectLabel: '+35 HP · +100 Stam', count: 1 },
    { id: 'medkit', name: 'First Aid Medkit', shortName: 'Medkit', effectLabel: '+75 HP', count: 1 },
    { id: 'vest', name: 'Kevlar Armor Vest', shortName: 'Vest', effectLabel: '+100 Armor', count: 0 },
    { id: 'disguise', name: 'Street Kurta Disguise', shortName: 'Kurta', effectLabel: '-2 Wanted Stars', count: 0 },
  ];
}
