import type { ChapterDef } from './types';

function makeArcSparks(
  prefix: string,
  startX: number,
  endX: number,
  baseY: number,
  arcHeight: number,
  count: number
) {
  const result = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = Math.round(startX + (endX - startX) * t);
    const y = Math.round(baseY - Math.sin(t * Math.PI) * arcHeight);
    result.push({ id: `${prefix}_${i}`, x, y });
  }
  return result;
}

export const CHAPTERS: ChapterDef[] = [
  // ============================================================================
  // ГЛАВА I: Осенний листопад · 6 ноября
  // ============================================================================
  {
    index: 0,
    roman: 'Глава I',
    title: 'Осенний листопад',
    subtitle: 'Утро 6 ноября · Начало пути',
    dateBadge: '6 ноября · 6 лет вместе',
    theme: 'autumn',
    wifeOutfit: 'wife_casual',
    width: 3250,
    height: 900,
    spawnX: 110,
    spawnY: 540,
    startsWithDoubleJump: false,
    startsWithDash: false,
    introDialogue: [
      {
        speaker: 'Бело-серый котёнок',
        appearance: 'kitten',
        text: 'Мяу! Сегодня 6 ноября — ваша шестая годовщина вместе! Осенний ветер разнёс любимые фотографии по четырём воспоминаниям.',
      },
      {
        speaker: 'Ты',
        appearance: 'wife_casual',
        text: 'Ну что ж, пора собрать все кадры нашей истории — и найти мужа там, где всё только начинается!',
      },
    ],
    platforms: [
      // Safe wide starting terrace
      { id: 'c1_p0', x: 0, y: 620, w: 460, h: 280, kind: 'solid' },
      // Gentle intro hop
      { id: 'c1_p1', x: 540, y: 575, w: 220, h: 325, kind: 'solid' },
      // Stepping stones
      { id: 'c1_p2', x: 845, y: 520, w: 180, h: 28, kind: 'solid' },
      { id: 'c1_p3', x: 1090, y: 575, w: 300, h: 325, kind: 'solid' },
      // Bouncy leaf-pile trampoline
      { id: 'c1_p4', x: 1455, y: 590, w: 110, h: 26, kind: 'bouncy' },
      // High terrace with Little Boy in Bear Hoodie (grants Double Jump!)
      { id: 'c1_p5', x: 1620, y: 450, w: 360, h: 450, kind: 'solid' },
      // Double-jump showcase gap + floating shelf
      { id: 'c1_p6', x: 2090, y: 380, w: 190, h: 28, kind: 'solid' },
      { id: 'c1_p7', x: 2350, y: 470, w: 220, h: 28, kind: 'moving', moveAxis: 'x', moveRange: 80, moveSpeed: 1.3 },
      // Final autumn pavilion ledge
      { id: 'c1_p8', x: 2740, y: 460, w: 510, h: 440, kind: 'solid' },
    ],
    updrafts: [],
    sparks: [
      ...makeArcSparks('c1_s1', 420, 560, 540, 58, 4),
      ...makeArcSparks('c1_s2', 740, 880, 480, 52, 3),
      ...makeArcSparks('c1_s3', 1020, 1140, 480, 48, 3),
      ...makeArcSparks('c1_s4', 1480, 1650, 440, 85, 4),
      ...makeArcSparks('c1_s5', 1960, 2140, 340, 72, 4),
      ...makeArcSparks('c1_s6', 2580, 2780, 400, 62, 4),
    ],
    heartPickups: [{ id: 'c1_h1', x: 2175, y: 330 }],
    dashCrystals: [],
    enemies: [
      { id: 'c1_e1', kind: 'chaser', x: 1220, y: 535, minX: 1110, maxX: 1360 },
      { id: 'c1_e2', kind: 'bouncer', x: 2830, y: 420, minX: 2765, maxX: 2940 },
    ],
    npcs: [
      {
        id: 'c1_npc_kitten',
        name: 'Котёнок',
        appearance: 'kitten',
        x: 340,
        y: 620,
        facing: -1,
        unlocksPhotoId: 'kitten_play',
        dialogue: [
          {
            speaker: 'Бело-серый котёнок',
            appearance: 'kitten',
            text: 'Вот первый кадр — я тут сладко потягиваюсь кверху лапками! Прыгай на Серых Хмуриков сверху, чтобы прогнать хандру!',
            photoId: 'kitten_play',
          },
        ],
      },
      {
        id: 'c1_npc_boy',
        name: 'Малыш в капюшоне',
        appearance: 'boy_bear',
        x: 1790,
        y: 450,
        facing: -1,
        grantsAbility: 'double_jump',
        unlocksPhotoId: 'bear_hoodie_boy',
        dialogue: [
          {
            speaker: 'Малыш в капюшоне',
            appearance: 'boy_bear',
            text: 'Пф-ф-ф! Я надул щёки так сильно, что теперь у тебя есть ДВОЙНОЙ ПРЫЖОК! Нажми Пробел ещё раз в воздухе — долетишь куда угодно!',
            photoId: 'bear_hoodie_boy',
          },
        ],
      },
    ],
    polaroids: [
      { id: 'c1_pol1', photoId: 'kitten_play', x: 935, y: 455 },
      { id: 'c1_pol2', photoId: 'bear_hoodie_boy', x: 2180, y: 300 },
    ],
    checkpoints: [{ id: 'c1_cp1', x: 1680, y: 450 }],
    goal: {
      x: 3060,
      y: 460,
      partnerAppearance: 'husband_casual',
      label: 'К зимней площади',
      unlocksPhotoIds: ['kitten_play', 'bear_hoodie_boy'],
      outroDialogue: [
        {
          speaker: 'Любимый муж',
          appearance: 'husband_casual',
          text: 'Ты уже здесь! Слышишь, как темнеет и начинает падать первый снег? Пойдём на площадь — там нас ждёт вся семья!',
        },
      ],
    },
  },

  // ============================================================================
  // ГЛАВА II: Зимняя площадь и тепло семьи
  // ============================================================================
  {
    index: 1,
    roman: 'Глава II',
    title: 'Зимняя площадь',
    subtitle: 'Огни ночного города и тепло близких',
    dateBadge: 'Зимний вечер с семьёй',
    theme: 'winter',
    wifeOutfit: 'wife_winter',
    width: 3550,
    height: 900,
    spawnX: 110,
    spawnY: 540,
    startsWithDoubleJump: true,
    startsWithDash: false,
    introDialogue: [
      {
        speaker: 'Трёхцветная кошка',
        appearance: 'calico',
        text: 'Мур-р. Ночной снег искрится на площади, а под гирляндами собрались ваши родные. Осторожнее со скользкими ступеньками!',
      },
    ],
    platforms: [
      { id: 'c2_p0', x: 0, y: 620, w: 420, h: 280, kind: 'solid' },
      { id: 'c2_p1', x: 520, y: 560, w: 280, h: 340, kind: 'ice' },
      { id: 'c2_p2', x: 910, y: 490, w: 190, h: 28, kind: 'solid' },
      { id: 'c2_p3', x: 1190, y: 550, w: 290, h: 350, kind: 'ice' },
      // Family plaza platform (grants Heart Dash!)
      { id: 'c2_p4', x: 1580, y: 500, w: 460, h: 400, kind: 'solid' },
      // Dash showcase gap with dash crystal!
      { id: 'c2_p5', x: 2210, y: 460, w: 220, h: 28, kind: 'solid' },
      { id: 'c2_p6', x: 2560, y: 420, w: 210, h: 28, kind: 'moving', moveAxis: 'y', moveRange: 65, moveSpeed: 1.5 },
      { id: 'c2_p7', x: 2880, y: 490, w: 120, h: 26, kind: 'bouncy' },
      { id: 'c2_p8', x: 3090, y: 390, w: 460, h: 510, kind: 'solid' },
    ],
    updrafts: [],
    sparks: [
      ...makeArcSparks('c2_s1', 410, 540, 520, 62, 4),
      ...makeArcSparks('c2_s2', 790, 930, 440, 68, 4),
      ...makeArcSparks('c2_s3', 1460, 1610, 460, 58, 3),
      ...makeArcSparks('c2_s4', 2040, 2230, 420, 48, 4),
      ...makeArcSparks('c2_s5', 2430, 2600, 380, 54, 4),
      ...makeArcSparks('c2_s6', 2920, 3120, 340, 82, 4),
    ],
    heartPickups: [{ id: 'c2_h1', x: 2320, y: 410 }],
    dashCrystals: [
      { id: 'c2_dc1', x: 2120, y: 420 },
      { id: 'c2_dc2', x: 2495, y: 390 },
    ],
    enemies: [
      { id: 'c2_e1', kind: 'chaser', x: 640, y: 520, minX: 540, maxX: 770 },
      { id: 'c2_e2', kind: 'cloud_kiter', x: 1320, y: 365, minX: 1210, maxX: 1450 },
      { id: 'c2_e3', kind: 'bouncer', x: 2300, y: 420, minX: 2225, maxX: 2400 },
    ],
    npcs: [
      {
        id: 'c2_npc_family',
        name: 'Наша семья',
        appearance: 'family_group',
        x: 1800,
        y: 500,
        facing: -1,
        grantsAbility: 'dash',
        unlocksPhotoId: 'winter_family',
        dialogue: [
          {
            speaker: 'Наша семья',
            appearance: 'family_group',
            text: 'Мы так рады видеть вас счастливыми! Держи наше тепло — теперь тебе доступен РЫВОК СЕРДЦА (Shift или X). Пролетай сквозь вьюгу и тучки!',
            photoId: 'winter_family',
          },
        ],
      },
    ],
    polaroids: [
      { id: 'c2_pol1', photoId: 'winter_family', x: 1005, y: 420 },
      { id: 'c2_pol2', photoId: 'calico_queen', x: 2665, y: 315 },
    ],
    checkpoints: [{ id: 'c2_cp1', x: 1650, y: 500 }],
    goal: {
      x: 3350,
      y: 390,
      partnerAppearance: 'calico',
      label: 'К морю и ротонде',
      unlocksPhotoIds: ['winter_family', 'calico_queen'],
      outroDialogue: [
        {
          speaker: 'Трёхцветная кошка',
          appearance: 'calico',
          text: 'Превосходно! С таким рывком никакие тучи не страшны. Следуй за мной — впереди шум моря и белая ротонда, где встречаются поколения.',
          photoId: 'calico_queen',
        },
      ],
    },
  },

  // ============================================================================
  // ГЛАВА III: Белая ротонда у моря · 1996 → 2024
  // ============================================================================
  {
    index: 2,
    roman: 'Глава III',
    title: 'Белая ротонда у моря',
    subtitle: 'Традиция сквозь время · 1996 → 2024',
    dateBadge: '1996 → Свадьба 2024',
    theme: 'sea',
    wifeOutfit: 'wife_bride',
    width: 3650,
    height: 900,
    spawnX: 110,
    spawnY: 540,
    startsWithDoubleJump: true,
    startsWithDash: true,
    introDialogue: [
      {
        speaker: 'Ты',
        appearance: 'wife_bride',
        text: 'Морской бриз! Я уже в белом платье, а впереди те самые мраморные колонны, где когда-то фотографировались родители в 1996 году...',
      },
    ],
    platforms: [
      { id: 'c3_p0', x: 0, y: 620, w: 420, h: 280, kind: 'marble' },
      { id: 'c3_p1', x: 520, y: 540, w: 220, h: 360, kind: 'marble' },
      // Updraft column lifts player to high balcony
      { id: 'c3_p2', x: 960, y: 370, w: 250, h: 32, kind: 'marble' },
      { id: 'c3_p3', x: 1320, y: 470, w: 210, h: 30, kind: 'moving', moveAxis: 'x', moveRange: 85, moveSpeed: 1.4 },
      // Mid checkpoint colonnade
      { id: 'c3_p4', x: 1690, y: 490, w: 420, h: 410, kind: 'marble' },
      // Sea-breeze dash + updraft finale sequence
      { id: 'c3_p5', x: 2270, y: 460, w: 190, h: 30, kind: 'marble' },
      { id: 'c3_p6', x: 2660, y: 330, w: 220, h: 30, kind: 'marble' },
      { id: 'c3_p7', x: 2980, y: 420, w: 120, h: 26, kind: 'bouncy' },
      // Iconic white stone rotunda by the sea
      { id: 'c3_p8', x: 3180, y: 380, w: 470, h: 520, kind: 'marble' },
    ],
    updrafts: [
      { id: 'c3_u1', x: 775, y: 290, w: 145, h: 480, liftForce: 1950 },
      { id: 'c3_u2', x: 2490, y: 250, w: 140, h: 480, liftForce: 1980 },
    ],
    sparks: [
      ...makeArcSparks('c3_s1', 420, 540, 510, 55, 3),
      ...makeArcSparks('c3_s2', 825, 870, 420, 120, 4),
      ...makeArcSparks('c3_s3', 1200, 1380, 380, 50, 4),
      ...makeArcSparks('c3_s4', 2100, 2300, 420, 50, 4),
      ...makeArcSparks('c3_s5', 2535, 2590, 360, 110, 4),
      ...makeArcSparks('c3_s6', 3010, 3210, 310, 70, 4),
    ],
    heartPickups: [{ id: 'c3_h1', x: 1890, y: 435 }],
    dashCrystals: [
      { id: 'c3_dc1', x: 1580, y: 410 },
      { id: 'c3_dc2', x: 2180, y: 425 },
    ],
    enemies: [
      { id: 'c3_e1', kind: 'cloud_kiter', x: 1080, y: 225, minX: 980, maxX: 1200 },
      { id: 'c3_e2', kind: 'chaser', x: 1860, y: 450, minX: 1730, maxX: 2060 },
      { id: 'c3_e3', kind: 'bouncer', x: 2740, y: 290, minX: 2675, maxX: 2850 },
    ],
    npcs: [
      {
        id: 'c3_npc_calico',
        name: 'Трёхцветная кошка',
        appearance: 'calico',
        x: 1995,
        y: 490,
        facing: -1,
        unlocksPhotoId: 'rotunda_1996',
        dialogue: [
          {
            speaker: 'Трёхцветная кошка',
            appearance: 'calico',
            text: 'Посмотри на эту старую плёнку 1996 года! Тёплые потоки морского ветра поднимут тебя прямо к колоннам — муж уже занял ту самую героическую позу!',
            photoId: 'rotunda_1996',
          },
        ],
      },
    ],
    polaroids: [
      { id: 'c3_pol1', photoId: 'rotunda_1996', x: 1085, y: 310 },
      { id: 'c3_pol2', photoId: 'rotunda_2024', x: 2770, y: 255 },
    ],
    checkpoints: [{ id: 'c3_cp1', x: 1750, y: 490 }],
    goal: {
      x: 3440,
      y: 380,
      partnerAppearance: 'husband_rotunda',
      label: 'На свадебный вальс',
      unlocksPhotoIds: ['rotunda_1996', 'rotunda_2024'],
      outroDialogue: [
        {
          speaker: 'Любимый муж',
          appearance: 'husband_rotunda',
          text: 'Поймал! Смотри, мы точь-в-точь повторили кадр 1996 года — даже в кедах вышло идеально! А теперь садись в машину, впереди наш первый танец!',
          photoId: 'rotunda_2024',
        },
      ],
    },
  },

  // ============================================================================
  // ГЛАВА IV: Свадебный вальс · 6 лет вместе
  // ============================================================================
  {
    index: 3,
    roman: 'Глава IV',
    title: 'Свадебный вальс',
    subtitle: 'В облаках сиреневого света · 2024–2026',
    dateBadge: 'Свадьба 2024 · 6 лет вместе',
    theme: 'waltz',
    wifeOutfit: 'wife_bride',
    width: 3750,
    height: 900,
    spawnX: 110,
    spawnY: 540,
    startsWithDoubleJump: true,
    startsWithDash: true,
    introDialogue: [
      {
        speaker: 'Ты',
        appearance: 'wife_bride',
        text: 'Сиреневый свет, облака из дымки и музыка нашего первого танца... Осталось собрать последние кадры и добежать до него!',
      },
    ],
    platforms: [
      { id: 'c4_p0', x: 0, y: 620, w: 410, h: 280, kind: 'cloud' },
      { id: 'c4_p1', x: 520, y: 540, w: 210, h: 32, kind: 'cloud' },
      { id: 'c4_p2', x: 840, y: 460, w: 220, h: 32, kind: 'moving', moveAxis: 'y', moveRange: 55, moveSpeed: 1.5 },
      { id: 'c4_p3', x: 1180, y: 490, w: 120, h: 26, kind: 'bouncy' },
      { id: 'c4_p4', x: 1410, y: 380, w: 250, h: 32, kind: 'cloud' },
      // Mid ballroom checkpoint terrace
      { id: 'c4_p5', x: 1790, y: 490, w: 420, h: 410, kind: 'cloud' },
      // Grand dash-crystal symphony climb
      { id: 'c4_p6', x: 2380, y: 450, w: 185, h: 32, kind: 'cloud' },
      { id: 'c4_p7', x: 2740, y: 390, w: 200, h: 32, kind: 'moving', moveAxis: 'x', moveRange: 75, moveSpeed: 1.6 },
      { id: 'c4_p8', x: 3090, y: 440, w: 120, h: 26, kind: 'bouncy' },
      // Final violet-mist dance floor
      { id: 'c4_p9', x: 3270, y: 360, w: 480, h: 540, kind: 'cloud' },
    ],
    updrafts: [{ id: 'c4_u1', x: 2595, y: 240, w: 125, h: 480, liftForce: 1920 }],
    sparks: [
      ...makeArcSparks('c4_s1', 410, 540, 505, 58, 4),
      ...makeArcSparks('c4_s2', 730, 870, 420, 55, 4),
      ...makeArcSparks('c4_s3', 1210, 1430, 330, 82, 4),
      ...makeArcSparks('c4_s4', 2210, 2400, 410, 50, 4),
      ...makeArcSparks('c4_s5', 2625, 2700, 340, 100, 4),
      ...makeArcSparks('c4_s6', 3110, 3310, 300, 74, 4),
    ],
    heartPickups: [
      { id: 'c4_h1', x: 1535, y: 328 },
      { id: 'c4_h2', x: 2475, y: 398 },
    ],
    dashCrystals: [
      { id: 'c4_dc1', x: 1705, y: 370 },
      { id: 'c4_dc2', x: 2295, y: 425 },
      { id: 'c4_dc3', x: 3015, y: 370 },
    ],
    enemies: [
      { id: 'c4_e1', kind: 'cloud_kiter', x: 940, y: 270, minX: 830, maxX: 1080 },
      { id: 'c4_e2', kind: 'bouncer', x: 1510, y: 340, minX: 1430, maxX: 1630 },
      { id: 'c4_e3', kind: 'chaser', x: 1980, y: 450, minX: 1820, maxX: 2170 },
      { id: 'c4_e4', kind: 'cloud_kiter', x: 2820, y: 235, minX: 2720, maxX: 2940 },
    ],
    npcs: [
      {
        id: 'c4_npc_kitten',
        name: 'Котёнок',
        appearance: 'kitten',
        x: 2120,
        y: 490,
        facing: -1,
        unlocksPhotoId: 'rings_in_car',
        dialogue: [
          {
            speaker: 'Бело-серый котёнок',
            appearance: 'kitten',
            text: 'Мяу! Смотри, нашёл снимок из машины с вашими кольцами! Остался последний рывок — и начнётся главный танец!',
            photoId: 'rings_in_car',
          },
        ],
      },
    ],
    polaroids: [
      { id: 'c4_pol1', photoId: 'rings_in_car', x: 625, y: 475 },
      { id: 'c4_pol2', photoId: 'wedding_portrait', x: 1535, y: 290 },
      { id: 'c4_pol3', photoId: 'violet_waltz', x: 2840, y: 310 },
    ],
    checkpoints: [{ id: 'c4_cp1', x: 1850, y: 490 }],
    goal: {
      x: 3530,
      y: 360,
      partnerAppearance: 'husband_groom',
      label: 'Наш шестой ноябрь',
      unlocksPhotoIds: ['rings_in_car', 'wedding_portrait', 'violet_waltz'],
      outroDialogue: [
        {
          speaker: 'Любимый муж',
          appearance: 'husband_groom',
          text: 'Ты собрала все наши воспоминания! Коричневый костюм, любимые кеды, белые розы и твоя рука в моей — я бы выбрал тебя снова в каждом из шести ноябрей.',
          photoId: 'wedding_portrait',
        },
        {
          speaker: 'Мы вместе',
          appearance: 'husband_groom',
          text: 'С 6-й годовщиной, любимая! 6 ноября — 6 лет вместе, свадьба в 2024-м, и впереди ещё целая вечность.',
          photoId: 'violet_waltz',
        },
      ],
    },
  },
];
