export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type OutcomeKind = 'none' | 'defeat' | 'chapter_clear' | 'finale';

export type ChapterTheme = 'autumn' | 'winter' | 'sea' | 'waltz';

export type CharacterAppearance =
  | 'wife_casual'
  | 'wife_winter'
  | 'wife_bride'
  | 'husband_spiky'
  | 'husband_casual'
  | 'husband_rotunda'
  | 'husband_groom'
  | 'sonya'
  | 'alisa'
  | 'black_kitten'
  | 'bubar'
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

export interface DialogueChoice {
  label: string;
  reply: DialogueLine[];
}

export interface DialogueLine {
  speaker: string;
  appearance: CharacterAppearance;
  portraitSrc?: string;
  text: string;
  photoId?: string;
  choices?: DialogueChoice[];
}

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'bouncy' | 'moving' | 'ice' | 'marble' | 'cloud' | 'crumble';
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  phaseOffset?: number;
}

export interface SwitchDef {
  id: string;
  x: number;
  y: number;
  kind: 'button' | 'bell';
  label?: string;
}

export interface GateDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'locked' | 'breakable';
  requiredSwitchIds?: string[];
  hintText?: string;
}

export interface BossPerch {
  x: number;
  y: number;
}

export interface BossDef {
  id: string;
  name: string;
  appearance: CharacterAppearance;
  arenaMinX: number;
  arenaMaxX: number;
  perches: BossPerch[];
  bellSwitchIds: string[];
  gateId: string;
  introLine: DialogueLine;
  defeatLine: DialogueLine;
}

export type WorldPropKind =
  | 'yaris_2018'
  | 'pumpkins'
  | 'avocado_shelf'
  | 'blue_truck'
  | 'novoselye_banner'
  | 'vhs_camera'
  | 'beach_jacket'
  | 'rotunda_plaque_1996'
  | 'new_balance_box';

export interface WorldPropDef {
  id: string;
  kind: WorldPropKind;
  x: number;
  y: number;
}

export interface HazardDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'up' | 'down' | 'left' | 'right';
  style: 'thorns' | 'icicles' | 'barnacles' | 'roses';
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
  grantsHeart?: boolean;
}

export interface PolaroidPickupDef {
  id: string;
  photoId: string;
  artifactName: string;
  artifactKind: 'shark' | 'pumpkin' | 'cassette' | 'film' | 'rings' | 'bouquet' | 'keys';
  storyLine: string;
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
  missionText: string;
  dateBadge: string;
  theme: ChapterTheme;
  wifeOutfit: 'wife_casual' | 'wife_winter' | 'wife_bride';
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  startsWithDoubleJump: boolean;
  startsWithDash: boolean;
  windEnabled?: boolean;
  objectiveLabel: string;
  introDialogue: DialogueLine[];
  platforms: PlatformDef[];
  hazards: HazardDef[];
  switches: SwitchDef[];
  gates: GateDef[];
  props: WorldPropDef[];
  boss?: BossDef;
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
  crumbleState: 'solid' | 'shaking' | 'gone';
  crumbleTimer: number;
}

export interface RuntimeGate extends GateDef {
  open: boolean;
  openProgress: number; // 0 closed -> 1 open
}

export interface RuntimeBoss {
  def: BossDef;
  active: boolean;
  defeated: boolean;
  perchIndex: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  facing: -1 | 1;
  attackTimer: number;
  telegraphTimer: number;
  stunTimer: number;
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
  kind?: 'rain' | 'yarn';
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
  wallDir: -1 | 0 | 1;
  wallCoyoteTimer: number;
  wallCoyoteDir: -1 | 0 | 1;
  wallJumpLockTimer: number;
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
    | 'wall_jump'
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
    | 'switch_hit'
    | 'gate_open'
    | 'gate_break'
    | 'boss_start'
    | 'boss_defeat'
    | 'wind_gust'
    | 'chapter_clear'
    | 'defeat'
    | 'telegraph';
  x: number;
  y: number;
  photoId?: string;
  artifactName?: string;
  storyLine?: string;
  npcId?: string;
  dialogue?: DialogueLine[];
  abilityGranted?: 'double_jump' | 'dash';
  toastText?: string;
}

export interface WorldState {
  chapter: ChapterDef;
  time: number;
  elapsedPlayTime: number;
  hitstop: number;
  trauma: number;
  windState: 'calm' | 'telegraph' | 'blowing';
  windDir: -1 | 1;
  windTimer: number;
  windForce: number;
  player: PlayerState;
  platforms: RuntimePlatform[];
  gates: RuntimeGate[];
  activatedSwitches: Set<string>;
  boss: RuntimeBoss | null;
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
  missionText: string;
  objectiveLabel: string;
  switchesActivated: number;
  switchesTotal: number;
  windState: 'calm' | 'telegraph' | 'blowing';
  windDir: -1 | 1;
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
  bossProgress: { active: boolean; current: number; total: number; name: string } | null;
}

export interface SaveProgress {
  highestUnlockedChapter: number;
  unlockedPhotoIds: string[];
  bestChapterTimes: Record<number, number>;
  totalSparksCollected: Record<number, number>;
}
