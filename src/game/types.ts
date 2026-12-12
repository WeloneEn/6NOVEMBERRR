export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type OutcomeKind = 'none' | 'defeat' | 'chapter_clear' | 'finale';

export type ChapterTheme = 'autumn' | 'winter' | 'sea' | 'waltz';

export type CharacterAppearance =
  | 'wife_casual'
  | 'wife_winter'
  | 'wife_bride'
  | 'husband_casual'
  | 'husband_rotunda'
  | 'husband_groom'
  | 'kitten'
  | 'calico'
  | 'boy_bear'
  | 'family_group';

export interface MemoryPhoto {
  id: string;
  chapterIndex: number;
  src: string;
  title: string;
  dateLabel: string;
  caption: string;
  speaker: string;
  speakerRole: string;
}

export interface DialogueLine {
  speaker: string;
  appearance: CharacterAppearance;
  text: string;
  photoId?: string;
}

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'bouncy' | 'moving' | 'ice' | 'marble' | 'cloud';
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  phaseOffset?: number;
}

export interface UpdraftDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  liftForce: number;
}

export interface SparkDef {
  id: string;
  x: number;
  y: number;
}

export interface HeartPickupDef {
  id: string;
  x: number;
  y: number;
}

export interface DashCrystalDef {
  id: string;
  x: number;
  y: number;
}

export type EnemyKind = 'chaser' | 'bouncer' | 'cloud_kiter';

export interface EnemyDef {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  minX: number;
  maxX: number;
}

export interface NpcDef {
  id: string;
  name: string;
  appearance: CharacterAppearance;
  x: number;
  y: number;
  facing: -1 | 1;
  dialogue: DialogueLine[];
  grantsAbility?: 'double_jump' | 'dash';
  unlocksPhotoId?: string;
}

export interface PolaroidPickupDef {
  id: string;
  photoId: string;
  x: number;
  y: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface GoalDef {
  x: number;
  y: number;
  partnerAppearance: CharacterAppearance;
  label: string;
  outroDialogue: DialogueLine[];
  unlocksPhotoIds: string[];
}

export interface ChapterDef {
  index: number;
  roman: string;
  title: string;
  subtitle: string;
  dateBadge: string;
  theme: ChapterTheme;
  wifeOutfit: 'wife_casual' | 'wife_winter' | 'wife_bride';
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  startsWithDoubleJump: boolean;
  startsWithDash: boolean;
  introDialogue: DialogueLine[];
  platforms: PlatformDef[];
  updrafts: UpdraftDef[];
  sparks: SparkDef[];
  heartPickups: HeartPickupDef[];
  dashCrystals: DashCrystalDef[];
  enemies: EnemyDef[];
  npcs: NpcDef[];
  polaroids: PolaroidPickupDef[];
  checkpoints: CheckpointDef[];
  goal: GoalDef;
}

export interface RuntimePlatform extends PlatformDef {
  baseX: number;
  baseY: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
}

export interface RuntimeEnemy {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  facing: -1 | 1;
  state: 'patrol' | 'telegraph' | 'attack' | 'ko';
  stateTimer: number;
  cooldown: number;
  hitFlash: number;
  koTimer: number;
  baseY: number;
}

export interface RaindropProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: -1 | 1;
  grounded: boolean;
  onIce: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  doubleJumpUnlocked: boolean;
  doubleJumpAvailable: boolean;
  dashUnlocked: boolean;
  dashAvailable: boolean;
  dashTimer: number;
  dashCooldown: number;
  dashDirX: number;
  hp: number;
  maxHp: number;
  invulnTimer: number;
  hitFlash: number;
  scaleX: number;
  scaleY: number;
  walkDistance: number;
  respawnX: number;
  respawnY: number;
  damageTaken: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  dashJustPressed: boolean;
  interactJustPressed: boolean;
}

export interface SimEvent {
  type:
    | 'jump'
    | 'double_jump'
    | 'dash'
    | 'land'
    | 'bounce'
    | 'spark'
    | 'heart'
    | 'dash_crystal'
    | 'stomp'
    | 'hurt'
    | 'checkpoint'
    | 'polaroid'
    | 'npc_dialogue'
    | 'chapter_clear'
    | 'defeat'
    | 'telegraph';
  x: number;
  y: number;
  photoId?: string;
  npcId?: string;
  dialogue?: DialogueLine[];
  abilityGranted?: 'double_jump' | 'dash';
}

export interface WorldState {
  chapter: ChapterDef;
  time: number;
  elapsedPlayTime: number;
  hitstop: number;
  trauma: number;
  player: PlayerState;
  platforms: RuntimePlatform[];
  enemies: RuntimeEnemy[];
  projectiles: RaindropProjectile[];
  collectedSparks: Set<string>;
  collectedHearts: Set<string>;
  collectedPolaroids: Set<string>;
  activatedCheckpoints: Set<string>;
  talkedNpcs: Set<string>;
  crystalRespawnTimers: Map<string, number>;
  completed: boolean;
  defeated: boolean;
  defeatDelay: number;
}

export interface HudSnapshot {
  chapterIndex: number;
  chapterRoman: string;
  chapterTitle: string;
  hp: number;
  maxHp: number;
  sparks: number;
  totalSparks: number;
  polaroidsCollected: number;
  polaroidsTotal: number;
  doubleJumpUnlocked: boolean;
  dashUnlocked: boolean;
  dashReady: boolean;
  elapsedSeconds: number;
  damageTaken: number;
  nearbyNpcName: string | null;
}

export interface SaveProgress {
  highestUnlockedChapter: number;
  unlockedPhotoIds: string[];
  bestChapterTimes: Record<number, number>;
  totalSparksCollected: Record<number, number>;
}
