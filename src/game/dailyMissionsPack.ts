export interface DailyMissionItem {
  id: 'speed' | 'drift' | 'distance' | 'wanted' | 'horn';
  title: string;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
  unit: string;
}

export interface DailyMissionsState {
  dateKey: string;
  streak: number;
  allClaimedBonus: boolean;
  missions: DailyMissionItem[];
}

const STORAGE_KEY = 'bharat_vi_daily_v1';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayKey(): string {
  const d = new Date(Date.now() - 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateMissions(dateKey: string): DailyMissionItem[] {
  const seed = dateKey.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const pool: DailyMissionItem[] = [
    {
      id: 'speed',
      title: 'Top Speed Run',
      target: 140 + (seed % 4) * 20,
      progress: 0,
      reward: 2000,
      claimed: false,
      unit: 'km/h',
    },
    {
      id: 'drift',
      title: 'Sideways Drift',
      target: 250 + (seed % 3) * 150,
      progress: 0,
      reward: 2500,
      claimed: false,
      unit: 'pts',
    },
    {
      id: 'distance',
      title: 'City Cruiser',
      target: 500 + (seed % 3) * 250,
      progress: 0,
      reward: 1800,
      claimed: false,
      unit: 'm',
    },
    {
      id: 'wanted',
      title: 'Outrun Police Heat',
      target: 2,
      progress: 0,
      reward: 3200,
      claimed: false,
      unit: '★',
    },
    {
      id: 'horn',
      title: 'Desi Horn Salute',
      target: 3,
      progress: 0,
      reward: 1200,
      claimed: false,
      unit: 'x',
    },
  ];
  const idxA = seed % pool.length;
  const idxB = (idxA + 1) % pool.length;
  const idxC = (idxA + 2) % pool.length;
  return [pool[idxA], pool[idxB], pool[idxC]];
}

export class DailyMissionsPack {
  private state: DailyMissionsState;
  private dirty = false;
  private lastPersistAt = 0;

  constructor() {
    this.state = this.load();
  }

  private load(): DailyMissionsState {
    const today = todayKey();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DailyMissionsState;
        if (parsed && parsed.dateKey === today && Array.isArray(parsed.missions) && parsed.missions.length === 3) {
          return parsed;
        }
        const continued = parsed?.dateKey === yesterdayKey() && parsed?.allClaimedBonus;
        const fresh: DailyMissionsState = {
          dateKey: today,
          streak: continued ? (parsed.streak ?? 0) : 0,
          allClaimedBonus: false,
          missions: generateMissions(today),
        };
        this.persist(fresh, true);
        return fresh;
      }
    } catch {
      // ignore corrupted storage
    }
    const fresh: DailyMissionsState = {
      dateKey: today,
      streak: 0,
      allClaimedBonus: false,
      missions: generateMissions(today),
    };
    this.persist(fresh, true);
    return fresh;
  }

  private persist(s: DailyMissionsState, force = false): void {
    const now = performance.now();
    if (!force && now - this.lastPersistAt < 5000) {
      this.dirty = true;
      return;
    }
    this.dirty = false;
    this.lastPersistAt = now;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {
      // ignore quota error
    }
  }

  public getState(): DailyMissionsState {
    return {
      ...this.state,
      missions: this.state.missions.map((m) => ({ ...m })),
    };
  }

  public recordProgress(patch: {
    speedKmh?: number;
    driftBest?: number;
    distanceDeltaM?: number;
    wantedStars?: number;
    hornDelta?: number;
  }): boolean {
    let changed = false;
    let justCompleted = false;
    for (const m of this.state.missions) {
      if (m.claimed) continue;
      const wasDone = m.progress >= m.target;
      if (m.id === 'speed' && patch.speedKmh && patch.speedKmh > m.progress) {
        m.progress = Math.min(m.target, Math.round(patch.speedKmh));
        changed = true;
      } else if (m.id === 'drift' && patch.driftBest && patch.driftBest > m.progress) {
        m.progress = Math.min(m.target, Math.round(patch.driftBest));
        changed = true;
      } else if (m.id === 'distance' && patch.distanceDeltaM && patch.distanceDeltaM > 0) {
        const next = Math.min(m.target, m.progress + patch.distanceDeltaM);
        if (Math.floor(next) !== Math.floor(m.progress)) changed = true;
        m.progress = next;
      } else if (m.id === 'wanted' && patch.wantedStars && patch.wantedStars > m.progress) {
        m.progress = Math.min(m.target, Math.round(patch.wantedStars));
        changed = true;
      } else if (m.id === 'horn' && patch.hornDelta && patch.hornDelta > 0) {
        m.progress = Math.min(m.target, m.progress + patch.hornDelta);
        changed = true;
      }
      if (!wasDone && m.progress >= m.target) {
        justCompleted = true;
      }
    }
    if (changed || this.dirty) {
      this.persist(this.state, justCompleted);
    }
    return changed;
  }

  public claim(id: DailyMissionItem['id']): { reward: number; jackpot: boolean; streak: number } {
    const m = this.state.missions.find((x) => x.id === id);
    if (!m || m.claimed || m.progress < m.target) return { reward: 0, jackpot: false, streak: this.state.streak };
    m.claimed = true;
    let reward = m.reward;
    let jackpot = false;
    if (!this.state.allClaimedBonus && this.state.missions.every((x) => x.claimed)) {
      this.state.allClaimedBonus = true;
      this.state.streak += 1;
      reward += 5000 + Math.min(10000, this.state.streak * 1000);
      jackpot = true;
    }
    this.persist(this.state, true);
    return { reward, jackpot, streak: this.state.streak };
  }
}
