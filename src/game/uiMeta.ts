// Pure Three.js-free UI & world metadata shared by React HUD components and both 3D & 2D engines.
import { INDIA_STATES_DATA } from './data';
import type { GymMachineHudInfo, IndiaStateInfo, StateBiomeId } from './types';

export interface StateTravelMeta {
  biome: StateBiomeId;
  iata: string;
  airportName: string;
  cityLabel: string;
  tempC: number;
  weatherLabel: string;
}

export const BIOME_LABELS: Record<StateBiomeId, string> = {
  main: 'Metro & Grand Bharat World',
  kashmir: 'Snowy Valley & Dal Lake',
  ladakh: 'Himalayan Pass & Pangong Lake',
  rajasthan: 'Thar Sand Dunes & Palaces',
  goa: 'Tropical Beach & Lighthouse',
  kerala: 'Emerald Backwaters & Lagoons',
  northeast: 'Misty Waterfall & Root Bridge',
  varanasi: 'Taj Mahal & Ganga Aarti Ghats',
  mumbai: 'Marine Drive & Bandra–Worli Sea Link',
  punjab: 'Golden Temple & Sarson Fields',
  kolkata: 'Howrah Bridge, Victoria Memorial & Trams',
  hyderabad: 'Charminar, Temple Gopuram & Hussain Sagar',
};

export const STATE_TRAVEL_META: Record<string, StateTravelMeta> = {
  jk: { biome: 'kashmir', iata: 'SXR', airportName: 'Srinagar International', cityLabel: 'Srinagar', tempC: 1, weatherLabel: 'Snowfall' },
  ladakh: { biome: 'ladakh', iata: 'IXL', airportName: 'Kushok Bakula Leh', cityLabel: 'Leh', tempC: -3, weatherLabel: 'Crisp Alpine' },
  hp: { biome: 'kashmir', iata: 'SLV', airportName: 'Shimla-Kullu Alpine', cityLabel: 'Shimla', tempC: 3, weatherLabel: 'Light Snow' },
  punjab: { biome: 'punjab', iata: 'ATQ', airportName: 'Amritsar International', cityLabel: 'Amritsar', tempC: 24, weatherLabel: 'Sunny' },
  chandigarh: { biome: 'punjab', iata: 'IXC', airportName: 'Shaheed Bhagat Singh Intl', cityLabel: 'Chandigarh', tempC: 25, weatherLabel: 'Clear' },
  uttarakhand: { biome: 'kashmir', iata: 'DED', airportName: 'Jolly Grant Himalayan', cityLabel: 'Dehradun', tempC: 4, weatherLabel: 'Snow Mist' },
  haryana: { biome: 'punjab', iata: 'DEL', airportName: 'Delhi NCR CyberHub', cityLabel: 'Gurugram', tempC: 28, weatherLabel: 'Clear' },
  village: { biome: 'main', iata: 'GWN', airportName: 'Swades Kisan Airstrip', cityLabel: 'Kisan Gaon', tempC: 26, weatherLabel: 'Breezy' },
  delhi: { biome: 'main', iata: 'DEL', airportName: 'Indira Gandhi Intl', cityLabel: 'New Delhi', tempC: 27, weatherLabel: 'Sunny' },
  rajasthan: { biome: 'rajasthan', iata: 'JAI', airportName: 'Jaipur Pink City Intl', cityLabel: 'Jaipur', tempC: 36, weatherLabel: 'Golden Haze' },
  up: { biome: 'varanasi', iata: 'VNS', airportName: 'Kashi-Taj Heritage Intl', cityLabel: 'Agra · Varanasi', tempC: 24, weatherLabel: 'Ganga Twilight' },
  bihar: { biome: 'kolkata', iata: 'PAT', airportName: 'Jay Prakash Narayan', cityLabel: 'Patna · East Heritage', tempC: 25, weatherLabel: 'Warm Dusk' },
  sikkim: { biome: 'ladakh', iata: 'PYG', airportName: 'Pakyong Mountain', cityLabel: 'Gangtok', tempC: 2, weatherLabel: 'Mountain Air' },
  arunachal: { biome: 'ladakh', iata: 'HGI', airportName: 'Donyi Polo Highland', cityLabel: 'Tawang', tempC: 0, weatherLabel: 'Cold Ridge' },
  assam: { biome: 'northeast', iata: 'GAU', airportName: 'Lokpriya Guwahati Intl', cityLabel: 'Guwahati', tempC: 21, weatherLabel: 'Monsoon Mist' },
  nagaland: { biome: 'northeast', iata: 'DMU', airportName: 'Dimapur Hills Airport', cityLabel: 'Kohima', tempC: 19, weatherLabel: 'Cloud Drizzle' },
  manipur: { biome: 'northeast', iata: 'IMF', airportName: 'Bir Tikendrajit Intl', cityLabel: 'Imphal', tempC: 20, weatherLabel: 'Misty Valley' },
  mizoram: { biome: 'northeast', iata: 'AJL', airportName: 'Lengpui Ridge Airport', cityLabel: 'Aizawl', tempC: 19, weatherLabel: 'Light Rain' },
  tripura: { biome: 'northeast', iata: 'IXA', airportName: 'Maharaja Bir Bikram', cityLabel: 'Agartala', tempC: 22, weatherLabel: 'Soft Shower' },
  meghalaya: { biome: 'northeast', iata: 'SHL', airportName: 'Shillong Umroi Airport', cityLabel: 'Shillong', tempC: 17, weatherLabel: 'Cloud Falls' },
  west_bengal: { biome: 'kolkata', iata: 'CCU', airportName: 'Netaji Subhas Kolkata', cityLabel: 'Kolkata', tempC: 26, weatherLabel: 'River Breeze' },
  jharkhand: { biome: 'kolkata', iata: 'IXR', airportName: 'Birsa Munda Ranchi', cityLabel: 'Ranchi', tempC: 26, weatherLabel: 'Clear' },
  odisha: { biome: 'kolkata', iata: 'BBI', airportName: 'Biju Patnaik Coastal', cityLabel: 'Puri · Bhubaneswar', tempC: 29, weatherLabel: 'Sea Breeze' },
  chhattisgarh: { biome: 'main', iata: 'RPR', airportName: 'Swami Vivekananda', cityLabel: 'Raipur', tempC: 28, weatherLabel: 'Sunny' },
  madhya_pradesh: { biome: 'rajasthan', iata: 'BHO', airportName: 'Raja Bhoj Heritage', cityLabel: 'Bhopal', tempC: 33, weatherLabel: 'Warm Sun' },
  gujarat: { biome: 'rajasthan', iata: 'AMD', airportName: 'Sardar Patel Intl', cityLabel: 'Kutch', tempC: 35, weatherLabel: 'Desert Sun' },
  dnh_dd: { biome: 'mumbai', iata: 'NMB', airportName: 'Daman-Diu Coastal', cityLabel: 'Diu', tempC: 29, weatherLabel: 'Sunny Coast' },
  maharashtra: { biome: 'mumbai', iata: 'BOM', airportName: 'Chhatrapati Shivaji Intl', cityLabel: 'Mumbai', tempC: 30, weatherLabel: 'Arabian Sunset' },
  goa: { biome: 'goa', iata: 'GOI', airportName: 'Goa Dabolim Intl', cityLabel: 'Panaji', tempC: 30, weatherLabel: 'Tropical Sun' },
  telangana: { biome: 'hyderabad', iata: 'HYD', airportName: 'Rajiv Gandhi Intl', cityLabel: 'Hyderabad', tempC: 30, weatherLabel: 'Golden Dusk' },
  andhra_pradesh: { biome: 'hyderabad', iata: 'VTZ', airportName: 'Visakhapatnam Bay', cityLabel: 'Vizag', tempC: 30, weatherLabel: 'Bay Breeze' },
  karnataka: { biome: 'hyderabad', iata: 'BLR', airportName: 'Kempegowda Intl', cityLabel: 'Bengaluru', tempC: 23, weatherLabel: 'Pleasant' },
  tamil_nadu: { biome: 'hyderabad', iata: 'MAA', airportName: 'Chennai Marina Intl', cityLabel: 'Chennai', tempC: 31, weatherLabel: 'Warm Breeze' },
  puducherry: { biome: 'hyderabad', iata: 'PNY', airportName: 'Puducherry Coastal', cityLabel: 'Puducherry', tempC: 29, weatherLabel: 'Sea Sun' },
  kerala: { biome: 'kerala', iata: 'COK', airportName: 'Cochin International', cityLabel: 'Alleppey', tempC: 26, weatherLabel: 'Lush Mist' },
  lakshadweep: { biome: 'goa', iata: 'AGX', airportName: 'Agatti Coral Atoll', cityLabel: 'Kavaratti', tempC: 29, weatherLabel: 'Lagoon Clear' },
  andaman: { biome: 'goa', iata: 'IXZ', airportName: 'Veer Savarkar Port Blair', cityLabel: 'Port Blair', tempC: 28, weatherLabel: 'Island Sun' },
};

export function getStateTravelMeta(stateId: string): StateTravelMeta {
  return (
    STATE_TRAVEL_META[stateId] ?? {
      biome: 'main',
      iata: 'DEL',
      airportName: 'Bharat International',
      cityLabel: 'New Delhi',
      tempC: 27,
      weatherLabel: 'Clear',
    }
  );
}

export function getStateInfo(stateId: string): IndiaStateInfo {
  return INDIA_STATES_DATA.find((s) => s.id === stateId) ?? INDIA_STATES_DATA[8];
}

export const STATION_CODE_MAP: Record<string, { code: string; name: string }> = {
  delhi: { code: 'NDLS', name: 'New Delhi Jn' },
  haryana: { code: 'GGN', name: 'Gurugram Jn' },
  punjab: { code: 'ASR', name: 'Amritsar Jn' },
  chandigarh: { code: 'CDG', name: 'Chandigarh Jn' },
  jk: { code: 'SXR', name: 'Srinagar Stn' },
  ladakh: { code: 'LEH', name: 'Leh Highland' },
  hp: { code: 'SML', name: 'Shimla Heritage' },
  uttarakhand: { code: 'DDN', name: 'Dehradun Jn' },
  rajasthan: { code: 'JP', name: 'Jaipur Jn' },
  up: { code: 'BSB', name: 'Varanasi Jn' },
  bihar: { code: 'PNBE', name: 'Patna Jn' },
  maharashtra: { code: 'CSMT', name: 'Mumbai CSMT' },
  gujarat: { code: 'ADI', name: 'Ahmedabad Jn' },
  goa: { code: 'MAO', name: 'Madgaon Jn' },
  kerala: { code: 'ERS', name: 'Ernakulam Jn' },
  karnataka: { code: 'SBC', name: 'Bengaluru City' },
  tamil_nadu: { code: 'MAS', name: 'Chennai Central' },
  telangana: { code: 'SC', name: 'Secunderabad Jn' },
  andhra_pradesh: { code: 'VSKP', name: 'Visakhapatnam' },
  west_bengal: { code: 'HWH', name: 'Howrah Jn' },
  odisha: { code: 'PURI', name: 'Puri Terminus' },
  madhya_pradesh: { code: 'BPL', name: 'Bhopal Jn' },
  chhattisgarh: { code: 'R', name: 'Raipur Jn' },
  jharkhand: { code: 'RNC', name: 'Ranchi Jn' },
  assam: { code: 'GHY', name: 'Guwahati Jn' },
  meghalaya: { code: 'SHLG', name: 'Shillong Stn' },
  sikkim: { code: 'NJP', name: 'New Jalpaiguri' },
  arunachal: { code: 'NHLN', name: 'Naharlagun' },
  nagaland: { code: 'DMV', name: 'Dimapur' },
  manipur: { code: 'IMPL', name: 'Imphal Stn' },
  mizoram: { code: 'BAIR', name: 'Bairabi' },
  tripura: { code: 'AGTL', name: 'Agartala' },
  village: { code: 'KSGN', name: 'Kisan Gaon Halt' },
  puducherry: { code: 'PDY', name: 'Puducherry' },
  dnh_dd: { code: 'VAPI', name: 'Vapi Coastal' },
  lakshadweep: { code: 'KWRT', name: 'Kavaratti Jetty' },
  andaman: { code: 'PRTB', name: 'Port Blair' },
};

export function getStationMeta(stateId: string): { code: string; name: string } {
  const hit = STATION_CODE_MAP[stateId];
  if (hit) return hit;
  const meta = getStateTravelMeta(stateId);
  return { code: meta.iata, name: `${meta.cityLabel} Jn` };
}

export const COASTAL_STATE_IDS = new Set<string>([
  'delhi',
  'maharashtra',
  'goa',
  'kerala',
  'gujarat',
  'tamil_nadu',
  'andhra_pradesh',
  'odisha',
  'west_bengal',
  'karnataka',
  'puducherry',
  'dnh_dd',
  'lakshadweep',
  'andaman',
]);

export function isCoastalState(stateId: string): boolean {
  return COASTAL_STATE_IDS.has(stateId);
}

export interface GymStationDef extends GymMachineHudInfo {
  localX: number;
  localZ: number;
  anchorX: number;
  anchorY: number;
  anchorZ: number;
  anchorHeading: number;
  exitX: number;
  exitZ: number;
  durationSec: number;
  strengthGain: number;
  staminaSkillGain: number;
  respectGain: number;
  usesDumbbells: boolean;
  cameraDist: number;
  cameraYaw: number;
  cameraHeight: number;
  lookY: number;
}

export const GYM_STATIONS: GymStationDef[] = [
  { id: 'bench_press', name: 'Bench Press', muscleGroup: 'Chest', posture: 'Lying', repsTarget: 6, muscleGain: 14, fatBurn: 6, strengthGain: 4.5, staminaSkillGain: 1.0, respectGain: 40, usesDumbbells: false, localX: -4.4, localZ: -8.6, anchorX: -4.4, anchorY: 0, anchorZ: -8.35, anchorHeading: 0, exitX: -4.4, exitZ: -6.1, durationSec: 5.8, cameraDist: 3.7, cameraYaw: 0.78, cameraHeight: 1.95, lookY: 0.85 },
  { id: 'incline_press', name: 'Incline DB Press', muscleGroup: 'Upper Chest', posture: 'Seated', repsTarget: 6, muscleGain: 12, fatBurn: 5, strengthGain: 3.8, staminaSkillGain: 1.0, respectGain: 35, usesDumbbells: true, localX: 0.4, localZ: -8.6, anchorX: 0.4, anchorY: 0, anchorZ: -8.45, anchorHeading: 0, exitX: 0.4, exitZ: -6.3, durationSec: 5.6, cameraDist: 3.4, cameraYaw: 0.65, cameraHeight: 1.85, lookY: 1.0 },
  { id: 'squat_rack', name: 'Barbell Squat', muscleGroup: 'Legs', posture: 'Standing', repsTarget: 6, muscleGain: 16, fatBurn: 9, strengthGain: 5.0, staminaSkillGain: 2.2, respectGain: 48, usesDumbbells: false, localX: 5.4, localZ: -8.6, anchorX: 5.4, anchorY: 0, anchorZ: -8.45, anchorHeading: 0, exitX: 5.4, exitZ: -6.0, durationSec: 6.2, cameraDist: 4.1, cameraYaw: 0.68, cameraHeight: 2.05, lookY: 1.15 },
  { id: 'bicep_curl', name: 'Bicep Curls', muscleGroup: 'Arms', posture: 'Standing', repsTarget: 8, muscleGain: 11, fatBurn: 5, strengthGain: 3.2, staminaSkillGain: 1.0, respectGain: 32, usesDumbbells: true, localX: -4.4, localZ: -1.4, anchorX: -4.4, anchorY: 0, anchorZ: -0.45, anchorHeading: Math.PI, exitX: -4.4, exitZ: 1.2, durationSec: 5.4, cameraDist: 3.2, cameraYaw: Math.PI + 0.62, cameraHeight: 1.85, lookY: 1.15 },
  { id: 'shoulder_press', name: 'Shoulder Press', muscleGroup: 'Shoulders', posture: 'Seated', repsTarget: 6, muscleGain: 12, fatBurn: 5, strengthGain: 3.6, staminaSkillGain: 1.1, respectGain: 35, usesDumbbells: true, localX: 0.4, localZ: -1.4, anchorX: 0.4, anchorY: 0, anchorZ: -1.18, anchorHeading: 0, exitX: 0.4, exitZ: 0.9, durationSec: 5.6, cameraDist: 3.4, cameraYaw: 0.58, cameraHeight: 1.9, lookY: 1.1 },
  { id: 'deadlift', name: 'Barbell Deadlift', muscleGroup: 'Full Body', posture: 'Standing', repsTarget: 5, muscleGain: 17, fatBurn: 10, strengthGain: 5.5, staminaSkillGain: 2.0, respectGain: 52, usesDumbbells: false, localX: 5.4, localZ: -1.4, anchorX: 5.4, anchorY: 0.08, anchorZ: -1.55, anchorHeading: 0, exitX: 5.4, exitZ: 1.1, durationSec: 6.0, cameraDist: 3.9, cameraYaw: 0.72, cameraHeight: 1.8, lookY: 0.95 },
  { id: 'lat_pulldown', name: 'Lat Pulldown', muscleGroup: 'Back', posture: 'Seated', repsTarget: 6, muscleGain: 13, fatBurn: 6, strengthGain: 4.0, staminaSkillGain: 1.2, respectGain: 38, usesDumbbells: false, localX: 11.8, localZ: -8.0, anchorX: 11.2, anchorY: 0, anchorZ: -8.0, anchorHeading: Math.PI / 2, exitX: 9.0, exitZ: -8.0, durationSec: 5.8, cameraDist: 3.8, cameraYaw: -0.95, cameraHeight: 2.05, lookY: 1.25 },
  { id: 'pec_deck', name: 'Pec Deck Fly', muscleGroup: 'Chest', posture: 'Seated', repsTarget: 7, muscleGain: 12, fatBurn: 5, strengthGain: 3.6, staminaSkillGain: 1.0, respectGain: 35, usesDumbbells: false, localX: 11.8, localZ: -3.2, anchorX: 11.55, anchorY: 0, anchorZ: -3.2, anchorHeading: -Math.PI / 2, exitX: 9.0, exitZ: -3.2, durationSec: 5.8, cameraDist: 3.6, cameraYaw: -Math.PI / 2 + 0.65, cameraHeight: 1.9, lookY: 1.12 },
  { id: 'leg_press', name: '45° Leg Press', muscleGroup: 'Legs', posture: 'Seated', repsTarget: 6, muscleGain: 15, fatBurn: 8, strengthGain: 4.8, staminaSkillGain: 1.8, respectGain: 44, usesDumbbells: false, localX: 11.4, localZ: 1.8, anchorX: 10.75, anchorY: 0, anchorZ: 1.8, anchorHeading: Math.PI / 2, exitX: 8.4, exitZ: 1.8, durationSec: 6.0, cameraDist: 4.1, cameraYaw: 0.18, cameraHeight: 1.95, lookY: 0.98 },
  { id: 'pullup_bar', name: 'Pull-Up Tower', muscleGroup: 'Back & Arms', posture: 'Hanging', repsTarget: 6, muscleGain: 14, fatBurn: 7, strengthGain: 4.4, staminaSkillGain: 1.8, respectGain: 42, usesDumbbells: false, localX: 5.4, localZ: 5.0, anchorX: 5.4, anchorY: 0, anchorZ: 5.38, anchorHeading: 0, exitX: 5.4, exitZ: 7.4, durationSec: 6.0, cameraDist: 3.9, cameraYaw: 0.52, cameraHeight: 2.15, lookY: 1.45 },
  { id: 'treadmill', name: 'Treadmill Run', muscleGroup: 'Cardio', posture: 'Running', repsTarget: 8, muscleGain: 4, fatBurn: 16, strengthGain: 1.0, staminaSkillGain: 5.5, respectGain: 34, usesDumbbells: false, localX: -12.0, localZ: -5.0, anchorX: -11.9, anchorY: 0.2, anchorZ: -5.0, anchorHeading: -Math.PI / 2, exitX: -9.0, exitZ: -5.0, durationSec: 6.4, cameraDist: 3.8, cameraYaw: 0.95, cameraHeight: 1.95, lookY: 1.2 },
  { id: 'spin_bike', name: 'Spin Cycle', muscleGroup: 'Cardio', posture: 'Seated', repsTarget: 8, muscleGain: 5, fatBurn: 14, strengthGain: 1.2, staminaSkillGain: 5.0, respectGain: 32, usesDumbbells: false, localX: -12.0, localZ: 2.0, anchorX: -12.15, anchorY: 0, anchorZ: 2.0, anchorHeading: -Math.PI / 2, exitX: -9.2, exitZ: 2.0, durationSec: 6.0, cameraDist: 3.5, cameraYaw: 0.65, cameraHeight: 1.8, lookY: 1.08 },
  { id: 'abs_crunch', name: 'Abs Bench', muscleGroup: 'Core', posture: 'Lying', repsTarget: 8, muscleGain: 8, fatBurn: 12, strengthGain: 2.2, staminaSkillGain: 2.4, respectGain: 34, usesDumbbells: false, localX: -11.4, localZ: 8.2, anchorX: -11.55, anchorY: 0, anchorZ: 8.2, anchorHeading: Math.PI / 2, exitX: -8.6, exitZ: 8.2, durationSec: 5.6, cameraDist: 3.5, cameraYaw: -0.25, cameraHeight: 1.75, lookY: 0.78 },
  { id: 'punching_bag', name: 'Punching Bag', muscleGroup: 'Boxing', posture: 'Standing', repsTarget: 8, muscleGain: 9, fatBurn: 13, strengthGain: 3.5, staminaSkillGain: 3.8, respectGain: 40, usesDumbbells: false, localX: -4.4, localZ: 5.0, anchorX: -4.4, anchorY: 0, anchorZ: 5.95, anchorHeading: Math.PI, exitX: -4.4, exitZ: 7.9, durationSec: 5.6, cameraDist: 3.6, cameraYaw: Math.PI - 0.85, cameraHeight: 1.9, lookY: 1.25 },
  { id: 'hiit_treadmill', name: 'HIIT Sprint Treadmill', muscleGroup: 'HIIT Cardio', posture: 'Running', miniGame: 'hiit', repsTarget: 8, muscleGain: 7, fatBurn: 24, strengthGain: 2.2, staminaSkillGain: 7.5, respectGain: 56, usesDumbbells: false, localX: -12.0, localZ: -1.8, anchorX: -11.9, anchorY: 0.24, anchorZ: -1.8, anchorHeading: -Math.PI / 2, exitX: -9.6, exitZ: -1.8, durationSec: 11.5, cameraDist: 3.6, cameraYaw: 1.05, cameraHeight: 1.85, lookY: 1.15 },
  { id: 'yoga_mat', name: 'Yoga & Breath Mat', muscleGroup: 'Yoga & Core', posture: 'Yoga', miniGame: 'yoga', repsTarget: 6, muscleGain: 8, fatBurn: 14, strengthGain: 2.0, staminaSkillGain: 6.5, respectGain: 48, usesDumbbells: false, localX: 0.4, localZ: 4.8, anchorX: 0.4, anchorY: 0.04, anchorZ: 4.8, anchorHeading: 0, exitX: 0.4, exitZ: 7.1, durationSec: 12.0, cameraDist: 3.7, cameraYaw: 0.45, cameraHeight: 1.75, lookY: 0.78 },
];

export const YOGA_POSE_NAMES = ['Lotus Breath', 'Sun Reach', 'Warrior II', 'Cobra Stretch'] as const;
