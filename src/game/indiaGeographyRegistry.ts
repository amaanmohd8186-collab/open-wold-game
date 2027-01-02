/**
 * Single Source of Truth — True India GPS Geography Registry.
 * Projects authentic real-world Latitude / Longitude (North = -Z, South = +Z,
 * West = -X, East = +X) onto the Bharat open-world coordinate plane so every
 * state, monument, fast-travel pin, water reflection patch, and heritage zone
 * matches its real compass direction and relative distance on the map of India.
 */

export interface GeoCoordEntry {
  id: string;
  lat: number;
  lon: number;
  worldX: number;
  worldZ: number;
  isTop12?: boolean;
  regionStyle?:
    | 'mughal_north'
    | 'rajput_pink'
    | 'himalayan'
    | 'sikh_marble_gold'
    | 'gujarat_modern'
    | 'mumbai_saracenic'
    | 'deccan_stucco'
    | 'karnataka_dravidian'
    | 'tamil_gopuram'
    | 'kalinga_stone'
    | 'bengal_colonial'
    | 'coastal_tropical';
}

export const INDIA_GEO_ANCHOR = {
  lat0: 23.0,
  lon0: 78.2,
  scaleX: 11.4,
  scaleZ: 10.6,
};

/** Pure geographic projection from decimal degrees to open-world (X, Z) meters. */
export function projectIndiaLatLon(lat: number, lon: number): { x: number; z: number } {
  const x = Math.round((lon - INDIA_GEO_ANCHOR.lon0) * INDIA_GEO_ANCHOR.scaleX);
  const z = Math.round((INDIA_GEO_ANCHOR.lat0 - lat) * INDIA_GEO_ANCHOR.scaleZ);
  return { x, z };
}

/**
 * Curated true-India coordinates anchored from real GPS data with minimal
 * spacing separation so neighboring monuments and roads never clip.
 */
export const TRUE_INDIA_GEO: Record<string, GeoCoordEntry> = {
  // ── TOP 12 ICONIC STATES (Ultra-Detailed Sculpted Non-Boxy Landmarks) ──
  punjab: { id: 'punjab', lat: 31.62, lon: 74.88, worldX: -58, worldZ: -98, isTop12: true, regionStyle: 'sikh_marble_gold' },
  uttarakhand: { id: 'uttarakhand', lat: 30.73, lon: 79.07, worldX: 28, worldZ: -96, isTop12: true, regionStyle: 'himalayan' },
  delhi: { id: 'delhi', lat: 28.65, lon: 77.24, worldX: -8, worldZ: -54, isTop12: true, regionStyle: 'mughal_north' },
  up: { id: 'up', lat: 27.18, lon: 78.04, worldX: 18, worldZ: -32, isTop12: true, regionStyle: 'mughal_north' },
  rajasthan: { id: 'rajasthan', lat: 26.92, lon: 75.83, worldX: -46, worldZ: -26, isTop12: true, regionStyle: 'rajput_pink' },
  gujarat: { id: 'gujarat', lat: 21.84, lon: 73.72, worldX: -88, worldZ: 22, isTop12: true, regionStyle: 'gujarat_modern' },
  maharashtra: { id: 'maharashtra', lat: 18.92, lon: 72.83, worldX: -104, worldZ: 62, isTop12: true, regionStyle: 'mumbai_saracenic' },
  telangana: { id: 'telangana', lat: 17.36, lon: 78.47, worldX: 6, worldZ: 74, isTop12: true, regionStyle: 'deccan_stucco' },
  karnataka: { id: 'karnataka', lat: 12.98, lon: 77.59, worldX: -18, worldZ: 118, isTop12: true, regionStyle: 'karnataka_dravidian' },
  tamil_nadu: { id: 'tamil_nadu', lat: 9.92, lon: 78.12, worldX: 8, worldZ: 152, isTop12: true, regionStyle: 'tamil_gopuram' },
  odisha: { id: 'odisha', lat: 19.89, lon: 86.09, worldX: 106, worldZ: 46, isTop12: true, regionStyle: 'kalinga_stone' },
  west_bengal: { id: 'west_bengal', lat: 22.59, lon: 88.35, worldX: 132, worldZ: 8, isTop12: true, regionStyle: 'bengal_colonial' },

  // ── ALL OTHER INDIAN STATES & UTs (True India Compass Placement) ──
  jk: { id: 'jk', lat: 34.08, lon: 74.80, worldX: -38, worldZ: -124, regionStyle: 'himalayan' },
  ladakh: { id: 'ladakh', lat: 34.15, lon: 77.58, worldX: -6, worldZ: -126, regionStyle: 'himalayan' },
  hp: { id: 'hp', lat: 31.10, lon: 77.17, worldX: -16, worldZ: -102, regionStyle: 'himalayan' },
  chandigarh: { id: 'chandigarh', lat: 30.73, lon: 76.78, worldX: -30, worldZ: -80, regionStyle: 'mughal_north' },
  haryana: { id: 'haryana', lat: 28.46, lon: 77.03, worldX: -28, worldZ: -44, regionStyle: 'gujarat_modern' },
  village: { id: 'village', lat: 29.85, lon: 75.20, worldX: -88, worldZ: -82, regionStyle: 'sikh_marble_gold' },
  bihar: { id: 'bihar', lat: 25.14, lon: 85.44, worldX: 84, worldZ: -22, regionStyle: 'kalinga_stone' },
  sikkim: { id: 'sikkim', lat: 27.33, lon: 88.61, worldX: 118, worldZ: -48, regionStyle: 'himalayan' },
  arunachal: { id: 'arunachal', lat: 27.58, lon: 91.87, worldX: 162, worldZ: -56, regionStyle: 'himalayan' },
  assam: { id: 'assam', lat: 26.14, lon: 91.74, worldX: 158, worldZ: -34, regionStyle: 'coastal_tropical' },
  nagaland: { id: 'nagaland', lat: 25.67, lon: 94.11, worldX: 186, worldZ: -28, regionStyle: 'himalayan' },
  manipur: { id: 'manipur', lat: 24.82, lon: 93.94, worldX: 184, worldZ: -12, regionStyle: 'coastal_tropical' },
  mizoram: { id: 'mizoram', lat: 23.73, lon: 92.72, worldX: 170, worldZ: 8, regionStyle: 'coastal_tropical' },
  tripura: { id: 'tripura', lat: 23.83, lon: 91.28, worldX: 152, worldZ: -6, regionStyle: 'bengal_colonial' },
  meghalaya: { id: 'meghalaya', lat: 25.58, lon: 91.89, worldX: 172, worldZ: -42, regionStyle: 'coastal_tropical' },
  jharkhand: { id: 'jharkhand', lat: 23.34, lon: 85.31, worldX: 86, worldZ: 2, regionStyle: 'kalinga_stone' },
  chhattisgarh: { id: 'chhattisgarh', lat: 21.25, lon: 81.63, worldX: 46, worldZ: 24, regionStyle: 'kalinga_stone' },
  madhya_pradesh: { id: 'madhya_pradesh', lat: 23.48, lon: 77.74, worldX: -8, worldZ: 14, regionStyle: 'mughal_north' },
  dnh_dd: { id: 'dnh_dd', lat: 20.40, lon: 72.83, worldX: -94, worldZ: 42, regionStyle: 'mumbai_saracenic' },
  goa: { id: 'goa', lat: 15.50, lon: 73.83, worldX: -88, worldZ: 98, regionStyle: 'coastal_tropical' },
  andhra_pradesh: { id: 'andhra_pradesh', lat: 16.51, lon: 80.65, worldX: 44, worldZ: 86, regionStyle: 'tamil_gopuram' },
  puducherry: { id: 'puducherry', lat: 11.94, lon: 79.81, worldX: 34, worldZ: 132, regionStyle: 'coastal_tropical' },
  kerala: { id: 'kerala', lat: 9.49, lon: 76.33, worldX: -48, worldZ: 154, regionStyle: 'coastal_tropical' },
  lakshadweep: { id: 'lakshadweep', lat: 10.57, lon: 72.64, worldX: -122, worldZ: 144, regionStyle: 'coastal_tropical' },
  andaman: { id: 'andaman', lat: 11.62, lon: 92.73, worldX: 174, worldZ: 134, regionStyle: 'coastal_tropical' },
};

/**
 * Exact anchor coordinates for sub-monuments within the Top 12 states so
 * nearby heritage icons, water patches, and regional buildings align tightly.
 */
export const MONUMENT_ANCHORS = {
  indiaGate: { x: -8, z: -54 },
  redFort: { x: -28, z: -64 },
  tajMahal: { x: 18, z: -32 },
  varanasiGhat: { x: 54, z: -26 },
  hawaMahal: { x: -46, z: -26 },
  goldenTemple: { x: -58, z: -98 },
  kedarnath: { x: 28, z: -96 },
  statueOfUnity: { x: -88, z: 22 },
  gatewayOfIndia: { x: -104, z: 62 },
  charminar: { x: 6, z: 74 },
  vidhanaSoudha: { x: -18, z: 118 },
  mysorePalace: { x: -34, z: 126 },
  meenakshiTemple: { x: 8, z: 152 },
  konarkSunTemple: { x: 106, z: 46 },
  howrahBridge: { x: 132, z: 8 },
  victoriaMemorial: { x: 114, z: 24 },
  sanchiStupa: { x: -8, z: 14 },
  mahabodhi: { x: 84, z: -22 },
  tawangMonastery: { x: 162, z: -56 },
  matrimandir: { x: 34, z: 132 },
  keralaPavilion: { x: -48, z: 154 },
  meghalayaFalls: { x: 172, z: -42 },
} as const;

export const TOP_12_STATE_IDS = [
  'delhi',
  'up',
  'punjab',
  'uttarakhand',
  'rajasthan',
  'gujarat',
  'maharashtra',
  'telangana',
  'karnataka',
  'tamil_nadu',
  'odisha',
  'west_bengal',
] as const;

export function getTrueIndiaPos(stateId: string): { x: number; z: number } | null {
  const e = TRUE_INDIA_GEO[stateId];
  return e ? { x: e.worldX, z: e.worldZ } : null;
}
