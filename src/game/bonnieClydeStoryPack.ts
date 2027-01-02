import * as THREE from 'three';
import { createNpcCharacter, type CharacterRig } from './models';
import type {
  BollywoodSetPieceKind,
  BondStateLabel,
  BonnieClydeHudState,
  ChapterDualSwitchPromptDef,
  ChapterMissionDef,
  ChapterVillainBossDef,
} from './types';
import type { CutsceneScript } from './cutsceneSystem';
import type { ProceduralTextureSet } from './textures';

export interface BonnieClydeCallbacks {
  getSurfaceHeight: (x: number, z: number) => number;
  getTextures: () => ProceduralTextureSet;
  onSpawnBodyguards: (x: number, z: number, count: number, shirtHex: number) => void;
  onDamagePlayer: (dmg: number) => void;
  onAddCash: (amount: number, reason: string) => void;
  onAddRespect: (amount: number) => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onPopup: (text: string, tone: 'cash' | 'respect' | 'alert' | 'gold' | 'cyan') => void;
  onSpeak: (text: string, preferHindi?: boolean) => void;
  onPlaySfx: (kind: 'boom' | 'whoosh' | 'cash' | 'alarm') => void;
}

interface ActiveBossState {
  def: ChapterVillainBossDef;
  rig: CharacterRig;
  auraRing: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  heading: number;
  hp: number;
  maxHp: number;
  armorHp: number;
  maxArmorHp: number;
  phase: 1 | 2 | 3;
  attackCooldown: number;
  walkCycle: number;
  introTimer: number;
  phase2Spawned: boolean;
  phase3Spawned: boolean;
}

interface GunshipChopperObj {
  group: THREE.Group;
  mainRotor: THREE.Object3D;
  tailRotor: THREE.Object3D;
  x: number;
  y: number;
  z: number;
  angle: number;
  radius: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  fireCooldown: number;
}

interface ActiveSetPieceState {
  kind: BollywoodSetPieceKind;
  root: THREE.Group;
  anchorX: number;
  anchorZ: number;
  timerSec: number;
  progressPct: number;
  completed: boolean;
  actionCooldown: number;
  // Train Heist specifics
  trainZ: number;
  trainSpeed: number;
  vaultCarGroup?: THREE.Group;
  vaultProgress: number;
  guardsSpawned: boolean;
  // Chopper Chase specifics
  choppers: GunshipChopperObj[];
  strafingWarningSec: number;
}

export interface BonnieClydeSaveData {
  bondTrust: number;
  loyaltyCount: number;
  betrayalCount: number;
  betrayalFlags: string[];
}

export function getBondStateLabel(trust: number): BondStateLabel {
  if (trust >= 76) return 'Devoted Partners';
  if (trust >= 52) return 'Growing Chemistry';
  if (trust >= 30) return 'Strained Trust';
  return 'On the Brink';
}

export function buildBonnieClydeCutscene(
  def: ChapterMissionDef,
  px: number,
  py: number,
  pz: number,
  heroName: string,
  heading: number,
  targetX: number,
  targetY: number,
  targetZ: number,
  bondTrust: number,
): CutsceneScript {
  const firstLabel = def.waypoints[0]?.label ?? def.district;
  const dirToTarget = Math.atan2(targetX - px, targetZ - pz);
  const isKavya = /kavya/i.test(heroName);
  const displayHero = isKavya ? 'Kavya Nair' : 'Arjun Rathore';
  const partnerName = isKavya ? 'Arjun Rathore' : 'Kavya Nair';

  let partnerLine: string;
  if (bondTrust >= 74) {
    partnerLine = isKavya
      ? `"Arjun, tum wheel sambhalo — main spotlight aur snipers sambhalti hoon. Hum dono saath hain toh koi jail nahi rok sakti!"`
      : `"Kavya darling, engine garam hai aur mags full hain — aaja shahar ko dikha dein hum kaun hain!"`;
  } else if (bondTrust < 40) {
    partnerLine = isKavya
      ? `"Arjun, pichhle score ka hisaab abhi baaki hai... mission par dhyan do, is baar koi secret cut nahi."`
      : `"Bharosa rakh Kavya — aakhiri score ke baad saare hisaab barabar kar doonga."`;
  } else {
    partnerLine = isKavya
      ? `"Route locked hai Arjun! ${firstLabel} par crossfire tight hoga — ready rehna!"`
      : `"Copy that Kavya! ${firstLabel} par aag lagate hain — cover mein rehna!"`;
  }

  return {
    id: `bc_chapter_${def.id}`,
    title: `${def.actLabel ?? 'BONNIE & CLYDE'} · Ch.${def.chapterNum} ${def.chapterName}`,
    beats: [
      {
        speaker: def.speaker,
        role: `${def.district} · Trust ${bondTrust}%`,
        line: `"${def.briefing}"`,
        voiceText: def.briefing,
        preferHindi: true,
        duration: 4.0,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 5.2,
        heightOffset: 2.25,
        startYaw: heading + Math.PI - 0.65,
        endYaw: heading + Math.PI + 0.22,
        cameraStyle: 'hero_low_angle',
        titleCard: `CHAPTER ${def.chapterNum}`,
        titleSub: def.chapterName.toUpperCase(),
        acting: 'look_target',
        scoreCue: 'swell',
      },
      {
        speaker: `${displayHero} ↔ ${partnerName}`,
        role: getBondStateLabel(bondTrust),
        line: partnerLine,
        preferHindi: true,
        duration: 3.4,
        focusX: px,
        focusY: py + 0.14,
        focusZ: pz,
        orbitDist: 3.35,
        heightOffset: 1.55,
        startYaw: heading + Math.PI + 0.48,
        endYaw: heading + Math.PI - 0.18,
        cameraStyle: 'dolly_closeup',
        acting: 'talk',
      },
      {
        speaker: 'Heist Blueprint',
        role: `${def.title} · $${def.rewardCash.toLocaleString()} Score`,
        line: `"Target: ${firstLabel}. Time Limit ${def.timeLimit}s."`,
        preferHindi: false,
        duration: 2.7,
        focusX: THREE.MathUtils.lerp(px, targetX, 0.35),
        focusY: THREE.MathUtils.lerp(py, targetY, 0.35),
        focusZ: THREE.MathUtils.lerp(pz, targetZ, 0.35),
        orbitDist: 15.8,
        heightOffset: 8.2,
        startYaw: dirToTarget - 0.34,
        endYaw: dirToTarget + 0.34,
        cameraStyle: 'target_reveal',
        acting: 'weapon_check',
        scoreCue: 'boom',
      },
    ],
  };
}

export class BonnieClydeStoryPack {
  private readonly scene: THREE.Scene;
  private readonly cb: BonnieClydeCallbacks;

  private bondTrust = 68;
  private loyaltyCount = 0;
  private betrayalCount = 0;
  private betrayalFlags: string[] = [];

  private activeBoss: ActiveBossState | null = null;
  private activeSetPiece: ActiveSetPieceState | null = null;
  private activeSwitchPrompt: ChapterDualSwitchPromptDef | null = null;

  constructor(scene: THREE.Scene, cb: BonnieClydeCallbacks) {
    this.scene = scene;
    this.cb = cb;
  }

  public getBondTrust(): number {
    return this.bondTrust;
  }

  public adjustBondTrust(delta: number, reasonTag?: string): void {
    this.bondTrust = Math.max(0, Math.min(100, Math.round(this.bondTrust + delta)));
    if (delta >= 0) {
      this.loyaltyCount += 1;
    } else {
      this.betrayalCount += 1;
      if (reasonTag && !this.betrayalFlags.includes(reasonTag)) {
        this.betrayalFlags.push(reasonTag);
      }
    }
  }

  public setDualSwitchPrompt(prompt: ChapterDualSwitchPromptDef | null): void {
    this.activeSwitchPrompt = prompt;
    if (prompt) {
      const targetName = prompt.target === 'lucia' ? 'Kavya' : 'Arjun';
      this.cb.onBanner(
        `CO-OP SWITCH · ${targetName.toUpperCase()}`,
        `${prompt.roleLabel} — ${prompt.hint}`,
        'neon',
      );
      this.cb.onSpeak(`${targetName}, tumhari baari! ${prompt.hint}`, true);
    }
  }

  public getDualSwitchPrompt(): ChapterDualSwitchPromptDef | null {
    return this.activeSwitchPrompt;
  }

  public clearDualSwitchPrompt(): void {
    this.activeSwitchPrompt = null;
  }

  public isVillainIntroActive(): boolean {
    return Boolean(this.activeBoss && this.activeBoss.introTimer > 0);
  }

  public skipVillainIntro(): void {
    if (this.activeBoss && this.activeBoss.introTimer > 0) {
      this.activeBoss.introTimer = 0;
    }
  }

  public hasActiveBoss(): boolean {
    return this.activeBoss !== null && this.activeBoss.hp > 0;
  }

  public hasActiveSetPiece(): boolean {
    return this.activeSetPiece !== null && !this.activeSetPiece.completed;
  }

  public startVillainBossEncounter(def: ChapterVillainBossDef, cx: number, cz: number): void {
    this.clearBoss();
    const gy = this.cb.getSurfaceHeight(cx, cz);
    const rig = createNpcCharacter(
      def.shirtColor ?? 0x7f1d1d,
      0x0f172a,
      0xb67b56,
      false,
      this.cb.getTextures(),
      def.weapon,
      'gang',
      0xfbbf24,
    );
    rig.group.scale.setScalar(1.12);
    rig.group.position.set(cx, gy, cz);
    this.scene.add(rig.group);

    const ringGeo = new THREE.RingGeometry(1.1, 1.45, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const auraRing = new THREE.Mesh(ringGeo, ringMat);
    auraRing.position.set(cx, gy + 0.08, cz);
    this.scene.add(auraRing);

    const maxArmorHp = def.armorShield ? Math.round(def.hp * 0.45) : 0;
    this.activeBoss = {
      def,
      rig,
      auraRing,
      x: cx,
      y: gy,
      z: cz,
      heading: Math.PI,
      hp: def.hp,
      maxHp: def.hp,
      armorHp: maxArmorHp,
      maxArmorHp,
      phase: 1,
      attackCooldown: 0.9,
      walkCycle: 0,
      introTimer: 2.6,
      phase2Spawned: false,
      phase3Spawned: false,
    };

    this.cb.onPlaySfx('boom');
    this.cb.onSpeak(`${def.name}: ${def.quote}`, true);
  }

  public getVillainIntroCamera(): {
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
  } | null {
    if (!this.activeBoss || this.activeBoss.introTimer <= 0) return null;
    const b = this.activeBoss;
    const t = 1 - b.introTimer / 2.6;
    const yaw = b.heading + Math.sin(t * 1.6) * 0.38;
    const dist = THREE.MathUtils.lerp(5.2, 2.9, t);
    const pos = new THREE.Vector3(
      b.x + Math.sin(yaw) * dist,
      b.y + THREE.MathUtils.lerp(1.4, 1.72, t),
      b.z + Math.cos(yaw) * dist,
    );
    const lookAt = new THREE.Vector3(b.x, b.y + 1.48, b.z);
    return { pos, lookAt };
  }

  public damageBossAtPoint(
    hitX: number,
    hitY: number,
    hitZ: number,
    radius: number,
    dmg: number,
  ): { hit: boolean; defeated: boolean } {
    const b = this.activeBoss;
    if (!b || b.hp <= 0) return { hit: false, defeated: false };
    const dist = Math.hypot(hitX - b.x, hitZ - b.z);
    if (dist > radius + 0.95 || hitY < b.y - 0.5 || hitY > b.y + 2.7) {
      return { hit: false, defeated: false };
    }

    let rem = dmg;
    if (b.armorHp > 0) {
      const absorbed = Math.min(b.armorHp, Math.round(rem * 0.75));
      b.armorHp -= absorbed;
      rem = Math.max(4, rem - absorbed);
      this.cb.onBurst(b.x, b.y + 1.35, b.z, 6, 0x38bdf8, 3.8);
    } else {
      this.cb.onBurst(b.x, b.y + 1.35, b.z, 6, 0xf43f5e, 4.2);
    }
    b.hp = Math.max(0, b.hp - rem);

    const hpPct = b.hp / Math.max(1, b.maxHp);
    if (hpPct <= 0.65 && !b.phase2Spawned) {
      b.phase2Spawned = true;
      b.phase = 2;
      this.cb.onSpawnBodyguards(b.x, b.z, 2, 0x991b1b);
      this.cb.onBanner(`${b.def.name} — PHASE 2`, 'Enforcers deployed! Break his guard!', 'alert');
      this.cb.onSpeak('Guards! In dono ko yahin khatam karo!', true);
    } else if (hpPct <= 0.3 && !b.phase3Spawned) {
      b.phase3Spawned = true;
      b.phase = 3;
      this.cb.onBurst(b.x, b.y + 1.2, b.z, 18, 0xfbbf24, 6.2);
      this.cb.onBanner(`${b.def.name} — LAST STAND`, 'Boss enraged! Finish him now!', 'alert');
    }

    if (b.hp <= 0) {
      const bounty = b.def.bountyCash;
      this.cb.onAddCash(bounty, `Boss Bounty: ${b.def.name}`);
      this.cb.onAddRespect(380);
      this.cb.onBurst(b.x, b.y + 1.4, b.z, 28, 0xfbbf24, 8.2);
      this.cb.onPlaySfx('cash');
      this.cb.onPopup(`${b.def.name} DEFEATED (+$${bounty.toLocaleString()})`, 'gold');
      this.clearBoss();
      return { hit: true, defeated: true };
    }
    return { hit: true, defeated: false };
  }

  public updateBoss(dt: number, playerX: number, playerZ: number, pauseCombat: boolean): void {
    const b = this.activeBoss;
    if (!b) return;
    if (b.introTimer > 0) {
      b.introTimer = Math.max(0, b.introTimer - dt);
      b.heading = Math.atan2(playerX - b.x, playerZ - b.z);
      b.rig.group.rotation.y = b.heading;
      return;
    }
    if (pauseCombat) return;

    const dx = playerX - b.x;
    const dz = playerZ - b.z;
    const dist = Math.hypot(dx, dz);
    b.heading = Math.atan2(dx, dz);
    b.rig.group.rotation.y = b.heading;

    const preferredDist = b.phase === 3 ? 6.5 : 10.5;
    if (dist > preferredDist && dist < 70) {
      const spd = b.phase === 3 ? 4.4 : 3.2;
      b.x += (dx / dist) * spd * dt;
      b.z += (dz / dist) * spd * dt;
      b.y = this.cb.getSurfaceHeight(b.x, b.z);
      b.walkCycle += dt * 7.5;
      b.rig.group.position.set(b.x, b.y, b.z);
      b.auraRing.position.set(b.x, b.y + 0.08, b.z);
      b.rig.leftThigh.rotation.x = Math.sin(b.walkCycle) * 0.48;
      b.rig.rightThigh.rotation.x = -Math.sin(b.walkCycle) * 0.48;
      b.rig.leftShin.rotation.x = Math.max(0, -Math.sin(b.walkCycle) * 0.45);
      b.rig.rightShin.rotation.x = Math.max(0, Math.sin(b.walkCycle) * 0.45);
    }
    b.auraRing.rotation.z += dt * 1.4;

    b.attackCooldown -= dt;
    if (b.attackCooldown <= 0 && dist < 44) {
      b.attackCooldown = b.phase === 3 ? 1.05 : b.phase === 2 ? 1.45 : 1.85;
      const dmg = b.phase === 3 ? 9 : 6;
      this.cb.onBurst(b.x, b.y + 1.45, b.z, 4, 0xf97316, 4.5);
      if (Math.random() < 0.72) {
        this.cb.onDamagePlayer(dmg);
      }
    }
  }

  public clearBoss(): void {
    if (!this.activeBoss) return;
    this.scene.remove(this.activeBoss.rig.group);
    this.scene.remove(this.activeBoss.auraRing);
    this.activeBoss.auraRing.geometry.dispose();
    (this.activeBoss.auraRing.material as THREE.Material).dispose();
    this.activeBoss = null;
  }

  // ===================== PLAYABLE BOLLYWOOD SET-PIECES =====================

  public startSetPiece(kind: BollywoodSetPieceKind, anchorX: number, anchorZ: number): void {
    this.clearSetPiece();
    const root = new THREE.Group();
    root.name = `BollywoodSetPiece_${kind}`;
    this.scene.add(root);

    if (kind === 'konkan_train_heist') {
      const gy = this.cb.getSurfaceHeight(anchorX, anchorZ);
      // Streamlined moving 3-carriage Konkan Express Bullion Train
      const railGroup = new THREE.Group();
      const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.35 });
      const tieMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 150), railMat);
      railL.position.set(anchorX - 1.15, gy + 0.08, anchorZ);
      const railR = railL.clone();
      railR.position.x = anchorX + 1.15;
      railGroup.add(railL, railR);

      const tieGeo = new THREE.BoxGeometry(3.2, 0.1, 0.35);
      const ties = new THREE.InstancedMesh(tieGeo, tieMat, 50);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 50; i++) {
        dummy.position.set(anchorX, gy + 0.04, anchorZ - 75 + i * 3);
        dummy.updateMatrix();
        ties.setMatrixAt(i, dummy.matrix);
      }
      ties.instanceMatrix.needsUpdate = true;
      railGroup.add(ties);
      root.add(railGroup);

      const trainGroup = new THREE.Group();
      const locoMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.55, roughness: 0.3 });
      const vaultMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.25 });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.2,
      });

      // Locomotive
      const loco = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 10.5), locoMat);
      loco.position.set(0, 1.85, 11.5);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.45, 10.55), goldMat);
      stripe.position.set(0, 1.9, 11.5);
      trainGroup.add(loco, stripe);

      // Armored Bullion Vault Car (center)
      const vaultCar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 10.2), vaultMat);
      vaultCar.position.set(0, 1.8, 0);
      const vaultBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(3.3, 0.55, 2.2),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
      );
      vaultBeacon.position.set(0, 2.1, 0);
      trainGroup.add(vaultCar, vaultBeacon);

      // Rear Caboose
      const rear = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.9, 9.6), locoMat);
      rear.position.set(0, 1.75, -11.2);
      trainGroup.add(rear);

      trainGroup.position.set(anchorX, gy, anchorZ - 18);
      root.add(trainGroup);

      this.activeSetPiece = {
        kind,
        root,
        anchorX,
        anchorZ,
        timerSec: 75,
        progressPct: 0,
        completed: false,
        actionCooldown: 0,
        trainZ: anchorZ - 18,
        trainSpeed: 4.8,
        vaultCarGroup: trainGroup,
        vaultProgress: 0,
        guardsSpawned: true,
        choppers: [],
        strafingWarningSec: 0,
      };
      this.cb.onSpawnBodyguards(anchorX + 3, anchorZ - 10, 3, 0x1e3a8a);
      this.cb.onBanner(
        'KONKAN EXPRESS TRAIN HEIST',
        'Sprint/Jump onto the Bullion Vault Car & Breach the Gold Safe!',
        'sunset',
      );
      this.cb.onSpeak('Konkan Express aage badh rahi hai! Vault car par chadh ke gold safe todo!', true);
    } else {
      // Marine Drive Chopper Gunship Chase
      const choppers: GunshipChopperObj[] = [];
      const hullMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.3 });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 });
      const cockpitMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.65,
      });

      for (let i = 0; i < 2; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.6, 5.2), hullMat);
        const nose = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 1.6), cockpitMat);
        nose.position.set(0, -0.1, 2.8);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 4.4), hullMat);
        tail.position.set(0, 0.25, -3.9);
        const mainRotor = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 0.35), bladeMat);
        mainRotor.position.set(0, 1.1, 0);
        const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.25), bladeMat);
        tailRotor.position.set(0.35, 0.45, -5.8);
        g.add(body, nose, tail, mainRotor, tailRotor);
        const ang = i * Math.PI;
        const rad = 26 + i * 7;
        const cx = anchorX + Math.cos(ang) * rad;
        const cz = anchorZ + Math.sin(ang) * rad;
        const cy = this.cb.getSurfaceHeight(cx, cz) + 14.5 + i * 2.5;
        g.position.set(cx, cy, cz);
        root.add(g);
        choppers.push({
          group: g,
          mainRotor,
          tailRotor,
          x: cx,
          y: cy,
          z: cz,
          angle: ang,
          radius: rad,
          hp: 160,
          maxHp: 160,
          alive: true,
          fireCooldown: 2.2 + i * 1.1,
        });
      }

      this.activeSetPiece = {
        kind,
        root,
        anchorX,
        anchorZ,
        timerSec: 85,
        progressPct: 0,
        completed: false,
        actionCooldown: 0,
        trainZ: anchorZ,
        trainSpeed: 0,
        vaultProgress: 0,
        guardsSpawned: true,
        choppers,
        strafingWarningSec: 0,
      };
      this.cb.onBanner(
        'MARINE DRIVE CHOPPER CHASE',
        'Shoot or Trigger Kavya Lock-On RPG Strike to down both Syndicate Gunships!',
        'alert',
      );
      this.cb.onSpeak('Do Syndicate Gunships upar hain! Kavya RPG lock-on use karo!', true);
    }
  }

  public triggerSetPieceAction(px: number, py: number, pz: number): boolean {
    const sp = this.activeSetPiece;
    if (!sp || sp.completed) return false;

    if (sp.kind === 'konkan_train_heist') {
      const dist = Math.hypot(px - sp.anchorX, pz - sp.trainZ);
      if (dist > 11.5) {
        this.cb.onPopup('Get closer to the Konkan Express Bullion Vault Car!', 'alert');
        return false;
      }
      if (sp.actionCooldown > 0) return false;
      sp.actionCooldown = 1.0;
      sp.vaultProgress = Math.min(100, sp.vaultProgress + 34);
      sp.progressPct = Math.round(sp.vaultProgress);
      this.cb.onBurst(sp.anchorX, py + 1.5, sp.trainZ, 16, 0x22d3ee, 6.0);
      this.cb.onPlaySfx('whoosh');
      if (sp.vaultProgress >= 100) {
        this.completeSetPiece();
      } else {
        this.cb.onPopup(`Vault Lock Torch ${sp.progressPct}%!`, 'cyan');
      }
      return true;
    }

    // Marine Drive Chopper Chase: Kavya Lock-On RPG Strike!
    if (sp.actionCooldown > 0) return false;
    const aliveChopper = sp.choppers.find((c) => c.alive);
    if (!aliveChopper) return false;
    sp.actionCooldown = 2.8;
    aliveChopper.hp = Math.max(0, aliveChopper.hp - 85);
    this.cb.onBurst(aliveChopper.x, aliveChopper.y, aliveChopper.z, 24, 0xf97316, 8.5);
    this.cb.onPlaySfx('boom');
    if (aliveChopper.hp <= 0) {
      aliveChopper.alive = false;
      aliveChopper.group.visible = false;
      this.cb.onPopup('SYNDICATE GUNSHIP DESTROYED!', 'gold');
    } else {
      this.cb.onPopup('RPG Direct Hit on Gunship!', 'cyan');
    }
    this.refreshChopperProgress();
    return true;
  }

  public damageSetPieceTarget(hitX: number, hitY: number, hitZ: number, radius: number, dmg: number): boolean {
    const sp = this.activeSetPiece;
    if (!sp || sp.completed || sp.kind !== 'marine_chopper_chase') return false;
    for (const c of sp.choppers) {
      if (!c.alive) continue;
      if (Math.hypot(hitX - c.x, hitZ - c.z) <= radius + 4.0 && Math.abs(hitY - c.y) <= 4.0) {
        c.hp = Math.max(0, c.hp - dmg);
        this.cb.onBurst(c.x, c.y, c.z, 8, 0xfbbf24, 5.2);
        if (c.hp <= 0) {
          c.alive = false;
          c.group.visible = false;
          this.cb.onBurst(c.x, c.y, c.z, 30, 0xf97316, 9.5);
          this.cb.onPlaySfx('boom');
          this.cb.onPopup('GUNSHIP SHOT DOWN!', 'gold');
        }
        this.refreshChopperProgress();
        return true;
      }
    }
    return false;
  }

  private refreshChopperProgress(): void {
    const sp = this.activeSetPiece;
    if (!sp) return;
    const totalMax = sp.choppers.reduce((s, c) => s + c.maxHp, 0) || 1;
    const curHp = sp.choppers.reduce((s, c) => s + c.hp, 0);
    sp.progressPct = Math.round(((totalMax - curHp) / totalMax) * 100);
    if (sp.choppers.every((c) => !c.alive)) {
      this.completeSetPiece();
    }
  }

  private completeSetPiece(): void {
    const sp = this.activeSetPiece;
    if (!sp || sp.completed) return;
    sp.completed = true;
    sp.progressPct = 100;
    const reward = sp.kind === 'konkan_train_heist' ? 35000 : 40000;
    this.cb.onAddCash(reward, `Bollywood Set-Piece: ${sp.kind}`);
    this.cb.onAddRespect(450);
    this.cb.onPlaySfx('cash');
    this.cb.onBanner(
      sp.kind === 'konkan_train_heist' ? 'GOLD VAULT BREACHED!' : 'SKIES CLEARED!',
      `Set-Piece Complete! +$${reward.toLocaleString()} · Proceed to extraction point`,
      'sunset',
    );
    this.clearSetPiece();
  }

  public updateSetPiece(dt: number, px: number, pz: number, pauseCombat: boolean): void {
    const sp = this.activeSetPiece;
    if (!sp || sp.completed) return;
    sp.actionCooldown = Math.max(0, sp.actionCooldown - dt);
    if (!pauseCombat) {
      sp.timerSec = Math.max(0, sp.timerSec - dt);
    }

    if (sp.kind === 'konkan_train_heist' && sp.vaultCarGroup) {
      sp.trainZ += sp.trainSpeed * dt;
      if (sp.trainZ > sp.anchorZ + 48) {
        sp.trainZ = sp.anchorZ - 48;
      }
      const gy = this.cb.getSurfaceHeight(sp.anchorX, sp.trainZ);
      sp.vaultCarGroup.position.set(sp.anchorX, gy, sp.trainZ);

      // Auto-drill slightly when standing right next to or on top of the Vault Car
      const dist = Math.hypot(px - sp.anchorX, pz - sp.trainZ);
      if (dist < 6.8 && !pauseCombat) {
        sp.vaultProgress = Math.min(100, sp.vaultProgress + dt * 11.5);
        sp.progressPct = Math.round(sp.vaultProgress);
        if (sp.vaultProgress >= 100) {
          this.completeSetPiece();
        }
      }
    } else if (sp.kind === 'marine_chopper_chase') {
      for (const c of sp.choppers) {
        if (!c.alive) continue;
        c.angle += dt * 0.52;
        c.x = sp.anchorX + Math.cos(c.angle) * c.radius;
        c.z = sp.anchorZ + Math.sin(c.angle) * c.radius;
        c.y = this.cb.getSurfaceHeight(c.x, c.z) + 15.0 + Math.sin(c.angle * 2) * 1.4;
        c.group.position.set(c.x, c.y, c.z);
        c.group.rotation.y = Math.atan2(px - c.x, pz - c.z);
        c.mainRotor.rotation.y += dt * 26;
        c.tailRotor.rotation.x += dt * 32;

        if (!pauseCombat) {
          c.fireCooldown -= dt;
          if (c.fireCooldown <= 0 && Math.hypot(px - c.x, pz - c.z) < 75) {
            c.fireCooldown = 2.9;
            this.cb.onBurst(c.x, c.y - 0.8, c.z, 5, 0xf43f5e, 6.0);
            if (Math.random() < 0.65) {
              this.cb.onDamagePlayer(5);
            }
          }
        }
      }
    }
  }

  public clearSetPiece(): void {
    if (!this.activeSetPiece) return;
    this.scene.remove(this.activeSetPiece.root);
    this.activeSetPiece.root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) mat.dispose();
      }
    });
    this.activeSetPiece = null;
  }

  public getHudState(px: number, pz: number): BonnieClydeHudState {
    const b = this.activeBoss;
    const sp = this.activeSetPiece;

    return {
      bondTrust: this.bondTrust,
      bondLabel: getBondStateLabel(this.bondTrust),
      betrayalCount: this.betrayalCount,
      loyaltyCount: this.loyaltyCount,
      dualSwitchPrompt: this.activeSwitchPrompt
        ? {
            target: this.activeSwitchPrompt.target,
            targetName: this.activeSwitchPrompt.target === 'lucia' ? 'Kavya' : 'Arjun',
            roleLabel: this.activeSwitchPrompt.roleLabel,
            hint: this.activeSwitchPrompt.hint,
          }
        : null,
      villainIntroCard:
        b && b.introTimer > 0
          ? {
              name: b.def.name,
              title: b.def.title,
              quote: b.def.quote,
              bountyCash: b.def.bountyCash,
              timerSec: Number(b.introTimer.toFixed(1)),
            }
          : null,
      activeBoss:
        b && b.hp > 0
          ? {
              name: b.def.name,
              title: b.def.title,
              hp: Math.round(b.hp),
              maxHp: b.maxHp,
              phase: b.phase,
              armorPct: b.maxArmorHp > 0 ? Math.round((b.armorHp / b.maxArmorHp) * 100) : 0,
              distM: Math.round(Math.hypot(px - b.x, pz - b.z)),
            }
          : null,
      setPiece:
        sp && !sp.completed
          ? {
              kind: sp.kind,
              title:
                sp.kind === 'konkan_train_heist'
                  ? 'Konkan Express Bullion Heist'
                  : 'Marine Drive Gunship Chase',
              phaseLabel:
                sp.kind === 'konkan_train_heist' ? 'Moving Train Vault' : 'Aerial Intercept',
              objective:
                sp.kind === 'konkan_train_heist'
                  ? `Stay near/on Vault Car (${Math.round(Math.hypot(px - sp.anchorX, pz - sp.trainZ))}m) & Torch Safe`
                  : `Down both Gunships (${sp.choppers.filter((c) => c.alive).length} Left)`,
              progressPct: sp.progressPct,
              hullOrSafePct:
                sp.kind === 'konkan_train_heist'
                  ? Math.round(sp.vaultProgress)
                  : Math.round(
                      (sp.choppers.reduce((s, c) => s + c.hp, 0) /
                        Math.max(
                          1,
                          sp.choppers.reduce((s, c) => s + c.maxHp, 0),
                        )) *
                        100,
                    ),
              timerSec: Math.round(sp.timerSec),
              targetsLeft:
                sp.kind === 'konkan_train_heist'
                  ? Math.max(0, 100 - sp.progressPct)
                  : sp.choppers.filter((c) => c.alive).length,
              actionLabel:
                sp.kind === 'konkan_train_heist'
                  ? sp.actionCooldown > 0
                    ? 'Cutting...'
                    : 'Torch Vault [E]'
                  : sp.actionCooldown > 0
                    ? `Locking ${sp.actionCooldown.toFixed(1)}s`
                    : 'Kavya RPG Lock-On [E]',
              actionReady:
                sp.actionCooldown <= 0.05 &&
                (sp.kind !== 'konkan_train_heist' ||
                  Math.hypot(px - sp.anchorX, pz - sp.trainZ) <= 11.5),
            }
          : null,
    };
  }

  public getSaveData(): BonnieClydeSaveData {
    return {
      bondTrust: this.bondTrust,
      loyaltyCount: this.loyaltyCount,
      betrayalCount: this.betrayalCount,
      betrayalFlags: [...this.betrayalFlags],
    };
  }

  public loadSave(data?: Partial<BonnieClydeSaveData>): void {
    if (!data) return;
    if (typeof data.bondTrust === 'number') {
      this.bondTrust = Math.max(0, Math.min(100, data.bondTrust));
    }
    if (typeof data.loyaltyCount === 'number') this.loyaltyCount = data.loyaltyCount;
    if (typeof data.betrayalCount === 'number') this.betrayalCount = data.betrayalCount;
    if (Array.isArray(data.betrayalFlags)) {
      this.betrayalFlags = data.betrayalFlags.filter((x): x is string => typeof x === 'string');
    }
  }

  public dispose(): void {
    this.clearBoss();
    this.clearSetPiece();
    this.activeSwitchPrompt = null;
  }
}
