import { CHARACTER_PORTRAITS } from './storyData';
import type { ChapterDef } from './types';

export const CHAPTERS: ChapterDef[] = [
  // ============================================================================
  // АКТ I — Деревня, осень: «Счастье в мелочах»
  // Дух «Бойфренда из будущего» и «Амели»: белый Ярис, кабачки, Соня и Миша,
  // 2 тёплых фонарика и первый конверт к 6 ноября — уютно, без шипов и триггера!
  // ============================================================================
  {
    index: 0,
    roman: 'Акт I',
    title: 'Счастье в мелочах',
    subtitle: 'Деревня · Белый Yaris · Кабачки и первый конверт',
    missionText: 'Зажги 2 осенних фонарика во дворе и найди первый конверт к 6 ноября',
    objectiveLabel: 'Фонарики',
    dateBadge: '6 ноября · Деревня',
    theme: 'autumn',
    wifeOutfit: 'wife_casual',
    width: 3280,
    height: 740,
    spawnX: 255,
    spawnY: 560,
    startsWithDoubleJump: false,
    startsWithDash: false,
    windEnabled: false,
    introDialogue: [
      {
        speaker: 'Соня',
        appearance: 'sonya',
        portraitSrc: CHARACTER_PORTRAITS.sonya,
        text: 'Мяу! С 6 ноября, хозяйка — сегодня вам ровно шесть лет вместе. Муж приготовил тебе маршрут из четырёх вечеров, как в хорошем кино… и оставил первый конверт прямо за деревенскими воротами!',
        choices: [
          {
            label: 'Ого, романтика! А где конверт?',
            reply: [
              {
                speaker: 'Соня',
                appearance: 'sonya',
                portraitSrc: CHARACTER_PORTRAITS.sonya,
                text: 'Пройди по нашему деревенскому двору и зажги 2 тёплых фонарика — один на чердаке сарая, второй у калитки за огородом. Тогда ворота откроются! Только не спеши, я присмотрю за кабачками у Яриса.',
              },
            ],
          },
          {
            label: 'Надеюсь, Алиса не влезла в сюрприз…',
            reply: [
              {
                speaker: 'Соня',
                appearance: 'sonya',
                portraitSrc: CHARACTER_PORTRAITS.sonya,
                text: 'Хи-хи… про последний конверт промолчу, сама увидишь. А пока зажги 2 тёплых фонарика по двору — один на сарае, второй за огородом — и поехали в наше воспоминание!',
              },
            ],
          },
        ],
      },
    ],
    platforms: [
      // Стартовый деревенский двор (белый Ярис KSP130, Соня, грядка кабачков)
      { id: 'c1_g0', x: 0, y: 620, w: 720, h: 140, kind: 'solid' },
      { id: 'c1_step0', x: 465, y: 535, w: 145, h: 22, kind: 'solid' },

      // Уютный деревянный сарай (удобные ступеньки + стена для отскока, без жёсткого тайминга!)
      { id: 'c1_wall_l', x: 690, y: 390, w: 46, h: 370, kind: 'solid' },
      { id: 'c1_step_barn', x: 755, y: 505, w: 120, h: 22, kind: 'solid' },
      { id: 'c1_barn_floor', x: 736, y: 620, w: 340, h: 140, kind: 'solid' },
      // Чердак сарая — здесь Фонарик №1!
      { id: 'c1_loft', x: 545, y: 365, w: 195, h: 26, kind: 'solid' },
      { id: 'c1_loft_r', x: 870, y: 390, w: 175, h: 26, kind: 'solid' },

      // Огород и плюшевая акула-батут (никаких колючек!)
      { id: 'c1_g1', x: 1055, y: 620, w: 495, h: 140, kind: 'solid' },
      { id: 'c1_mid1', x: 1135, y: 515, w: 145, h: 22, kind: 'solid' },
      { id: 'c1_b1', x: 1385, y: 598, w: 104, h: 22, kind: 'bouncy' },

      // Секретная полка с деревенской пасхалкой (допрыгнуть легко с батута!)
      { id: 'c1_secret1', x: 1435, y: 360, w: 155, h: 22, kind: 'solid' },

      // Старый деревянный мостик к Мише (широкий, медленно крошится + страховочная тропинка!)
      { id: 'c1_cr1', x: 1585, y: 555, w: 125, h: 22, kind: 'crumble' },
      { id: 'c1_cr2', x: 1745, y: 540, w: 125, h: 22, kind: 'crumble' },
      { id: 'c1_safety1', x: 1550, y: 650, w: 360, h: 110, kind: 'solid' },
      { id: 'c1_g2', x: 1900, y: 585, w: 430, h: 175, kind: 'solid' },

      // Крыльцо за огородом -> Фонарик №2 (легко с двойным прыжком от Миши!)
      { id: 'c1_tower_p1', x: 2215, y: 480, w: 145, h: 22, kind: 'solid' },
      { id: 'c1_tower_top', x: 2385, y: 385, w: 230, h: 26, kind: 'solid' },
      { id: 'c1_g3', x: 2310, y: 620, w: 500, h: 140, kind: 'solid' },
      { id: 'c1_mov1', x: 2635, y: 485, w: 130, h: 22, kind: 'moving', moveAxis: 'y', moveRange: 62, moveSpeed: 1.5 },

      // Выезд из деревни: резные ворота -> синий грузовичок -> первый конверт и он!
      { id: 'c1_g4', x: 2790, y: 605, w: 490, h: 155, kind: 'solid' },
    ],
    hazards: [],
    switches: [
      { id: 'c1_sw1', x: 635, y: 356, kind: 'button', label: 'Фонарик №1 на чердаке зажжён!' },
      { id: 'c1_sw2', x: 2500, y: 376, kind: 'button', label: 'Фонарик №2 у сада зажжён!' },
    ],
    gates: [
      {
        id: 'c1_gate',
        x: 2840,
        y: 470,
        w: 28,
        h: 135,
        kind: 'locked',
        requiredSwitchIds: ['c1_sw1', 'c1_sw2'],
        hintText: 'Зажги 2 фонарика',
      },
    ],
    props: [
      { id: 'c1_yaris', kind: 'yaris_2018', x: 68, y: 620 },
      { id: 'c1_pumpkins', kind: 'pumpkins', x: 398, y: 620 },
      { id: 'c1_avocado', kind: 'avocado_shelf', x: 1985, y: 585 },
      { id: 'c1_truck', kind: 'blue_truck', x: 2965, y: 605 },
    ],
    updrafts: [],
    sparks: [
      { id: 'c1_s1', x: 535, y: 490 },
      { id: 'c1_s2', x: 815, y: 460 },
      { id: 'c1_s3', x: 955, y: 345 },
      { id: 'c1_s4', x: 1205, y: 470 },
      { id: 'c1_s5', x: 1435, y: 480 },
      { id: 'c1_s6', x: 1645, y: 510 },
      { id: 'c1_s7', x: 1805, y: 495 },
      { id: 'c1_s8', x: 2285, y: 435 },
      { id: 'c1_s9', x: 2700, y: 405 },
    ],
    heartPickups: [{ id: 'c1_hp1', x: 960, y: 350 }],
    dashCrystals: [],
    enemies: [
      { id: 'c1_e1', kind: 'chaser', x: 1185, y: 586, minX: 1110, maxX: 1330 },
    ],
    npcs: [
      {
        id: 'c1_sonya',
        name: 'Соня',
        appearance: 'sonya',
        x: 345,
        y: 620,
        facing: -1,
        unlocksPhotoId: 'sonya_paws',
        dialogue: [
          {
            speaker: 'Соня',
            appearance: 'sonya',
            portraitSrc: CHARACTER_PORTRAITS.sonya,
            text: 'Помнишь, как мы грузили эти гигантские кабачки в багажник белого Яриса и смеялись до слёз? Запрыгивай на сарай — там первый фонарик!',
          },
        ],
      },
      {
        id: 'c1_misha',
        name: 'Миша',
        appearance: 'boy_bear',
        x: 2095,
        y: 585,
        facing: -1,
        grantsAbility: 'double_jump',
        unlocksPhotoId: 'bear_hoodie_boy',
        dialogue: [
          {
            speaker: 'Миша',
            appearance: 'boy_bear',
            portraitSrc: CHARACTER_PORTRAITS.boy_bear,
            text: 'Привет, сестрёнка! С годовщиной вас! Я тут придержал для тебя двойной прыжок — нажимай прыжок ещё раз в воздухе, так легко залетишь на верхний фонарик.',
            choices: [
              {
                label: 'Спасибо, Миш! Ты лучший',
                reply: [
                  {
                    speaker: 'Миша',
                    appearance: 'boy_bear',
                    portraitSrc: CHARACTER_PORTRAITS.boy_bear,
                    text: 'Хех, я старался! За воротами у синего грузовика тебя уже ждёт первый конверт. И да… в деревне ещё пара секретных фоток спрятана, если захочется поискать!',
                  },
                ],
              },
              {
                label: 'Ушки на капюшоне — огонь!',
                reply: [
                  {
                    speaker: 'Миша',
                    appearance: 'boy_bear',
                    portraitSrc: CHARACTER_PORTRAITS.boy_bear,
                    text: 'Классика! Всё, беги зажигать второй фонарик — и передавай привет во Владивостоке!',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    polaroids: [
      {
        id: 'c1_pol1',
        photoId: 'pumpkin_boss',
        artifactName: 'Деревенский кабачок',
        artifactKind: 'pumpkin',
        storyLine: 'Деревенское фото с кабачками в Альбоме!',
        x: 1510,
        y: 315,
      },
      {
        id: 'c1_pol2',
        photoId: 'ikea_shark',
        artifactName: 'Плюшевая акула',
        artifactKind: 'shark',
        storyLine: 'Фото с плюшевой акулой в Альбоме!',
        x: 2700,
        y: 355,
      },
    ],
    checkpoints: [
      { id: 'c1_cp1', x: 1085, y: 620 },
      { id: 'c1_cp2', x: 1945, y: 585 },
    ],
    goal: {
      x: 3145,
      y: 605,
      partnerAppearance: 'husband_spiky',
      label: 'Первый конверт · Деревня',
      unlocksPhotoIds: ['spiky_hair', 'blue_truck', 'sonya_paws'],
      outroDialogue: [
        {
          speaker: 'Я',
          appearance: 'husband_spiky',
          portraitSrc: CHARACTER_PORTRAITS.husband_spiky,
          text: 'Конверт №1: «Знаешь, в кино обычно любят громкие сцены под дождём. А я влюблялся в тебя заново каждый раз в таких вот обычных выходных — в деревне, среди кабачков, с растрёпанной причёской и твоим смехом».',
        },
        {
          speaker: 'Я',
          appearance: 'husband_spiky',
          portraitSrc: CHARACTER_PORTRAITS.husband_spiky,
          text: 'Садись в наш белый Ярис — едем в зимний Владивосток, туда, где у нас появились первые общие ключи!',
        },
      ],
    },
  },

  // ============================================================================
  // АКТ II — Зимний Владивосток: «Ключи от нашего света»
  // Дух «Вверх»: уютный зимний вечер, любимая БЕЛАЯ куртка, огни Золотого моста,
  // без рекламного табло «Восточный луч», без сосулек и без бесячего ветра!
  // ============================================================================
  {
    index: 1,
    roman: 'Акт II',
    title: 'Ключи от нашего света',
    subtitle: 'Зимний Владивосток · Белая куртка · Первые ключи',
    missionText: 'Зажги 2 зимние гирлянды во дворе и забери ключи к второму конверту',
    objectiveLabel: 'Гирлянды',
    dateBadge: 'Зима · Владивосток',
    theme: 'winter',
    wifeOutfit: 'wife_winter',
    width: 3420,
    height: 740,
    spawnX: 120,
    spawnY: 560,
    startsWithDoubleJump: true,
    startsWithDash: false,
    windEnabled: false,
    introDialogue: [
      {
        speaker: 'Я',
        appearance: 'husband_casual',
        portraitSrc: CHARACTER_PORTRAITS.husband_casual,
        text: 'Зимний Владивосток… Помнишь тот вечер, когда мы в первый раз шли по нашему двору, ты куталась в белую куртку, а в кармане звенели ключи от нашей квартиры?',
      },
      {
        speaker: 'Я',
        appearance: 'husband_casual',
        portraitSrc: CHARACTER_PORTRAITS.husband_casual,
        text: 'Пройди по заснеженным крышам и зажги 2 тёплые гирлянды, чтобы двор засиял. Я жду тебя впереди с чаем, а в конце маршрута пригрелся Бубар!',
      },
    ],
    platforms: [
      // Уютный зимний двор Владивостока (чисто, просторно, без табло и сосулек!)
      { id: 'c2_g0', x: 0, y: 620, w: 560, h: 140, kind: 'solid' },
      { id: 'c2_ice1', x: 615, y: 575, w: 235, h: 24, kind: 'ice' },
      { id: 'c2_step1', x: 905, y: 525, w: 140, h: 22, kind: 'solid' },

      // Заснеженный подъём к Гирлянде №1 (легко и с двойным прыжком, и по ступенькам!)
      { id: 'c2_g1', x: 1030, y: 620, w: 340, h: 140, kind: 'solid' },
      { id: 'c2_step2', x: 1165, y: 455, w: 130, h: 22, kind: 'solid' },
      { id: 'c2_sw1_plat', x: 965, y: 355, w: 195, h: 26, kind: 'ice' },

      // Центральная терраса (Он дарит Рывок тепла! + Снежный сугроб, который приятно пробить рывком)
      { id: 'c2_g2', x: 1410, y: 585, w: 590, h: 175, kind: 'solid' },
      { id: 'c2_secret1', x: 1615, y: 375, w: 145, h: 22, kind: 'solid' },

      // Уютный зимний перелёт с кристаллом рывка и мягким батутом-акулой (со страховкой!)
      { id: 'c2_ice2', x: 2075, y: 550, w: 230, h: 24, kind: 'ice' },
      { id: 'c2_mov1', x: 2375, y: 495, w: 145, h: 22, kind: 'moving', moveAxis: 'x', moveRange: 65, moveSpeed: 1.45 },
      { id: 'c2_g3', x: 2580, y: 570, w: 375, h: 190, kind: 'solid' },
      { id: 'c2_b1', x: 2690, y: 548, w: 100, h: 22, kind: 'bouncy' },

      // Балкончик с Гирляндой №2 + финиш у Бубара и белого Яриса!
      { id: 'c2_sw2_plat', x: 2645, y: 365, w: 195, h: 24, kind: 'solid' },
      { id: 'c2_g4', x: 2995, y: 585, w: 425, h: 175, kind: 'solid' },
    ],
    hazards: [],
    switches: [
      { id: 'c2_sw1', x: 1060, y: 346, kind: 'button', label: 'Гирлянда №1 загорелась!' },
      { id: 'c2_sw2', x: 2740, y: 356, kind: 'button', label: 'Гирлянда №2 загорелась!' },
    ],
    gates: [
      {
        id: 'c2_break1',
        x: 1895,
        y: 450,
        w: 30,
        h: 135,
        kind: 'breakable',
        hintText: 'Пробей рывком!',
      },
      {
        id: 'c2_gate_final',
        x: 3045,
        y: 450,
        w: 28,
        h: 135,
        kind: 'locked',
        requiredSwitchIds: ['c2_sw1', 'c2_sw2'],
        hintText: 'Зажги 2 гирлянды',
      },
    ],
    props: [
      { id: 'c2_vhs', kind: 'vhs_camera', x: 1495, y: 585 },
      { id: 'c2_yaris2', kind: 'yaris_2018', x: 3205, y: 585 },
    ],
    updrafts: [],
    sparks: [
      { id: 'c2_s1', x: 725, y: 525 },
      { id: 'c2_s2', x: 970, y: 475 },
      { id: 'c2_s3', x: 1230, y: 405 },
      { id: 'c2_s4', x: 2020, y: 495 },
      { id: 'c2_s5', x: 2445, y: 445 },
      { id: 'c2_s6', x: 2740, y: 450 },
      { id: 'c2_s7', x: 2960, y: 515 },
    ],
    heartPickups: [{ id: 'c2_hp1', x: 1685, y: 330 }],
    dashCrystals: [
      { id: 'c2_dc1', x: 2020, y: 500 },
      { id: 'c2_dc2', x: 2545, y: 470 },
    ],
    enemies: [
      { id: 'c2_e1', kind: 'chaser', x: 2150, y: 516, minX: 2090, maxX: 2285 },
    ],
    npcs: [
      {
        id: 'c2_husband_dash',
        name: 'Я',
        appearance: 'husband_casual',
        x: 1705,
        y: 585,
        facing: -1,
        grantsAbility: 'dash',
        unlocksPhotoId: 'winter_family',
        dialogue: [
          {
            speaker: 'Я',
            appearance: 'husband_casual',
            portraitSrc: CHARACTER_PORTRAITS.husband_casual,
            text: 'Замёрзла, белая куртка? Обниму на минутку! Лови Рывок (Shift или кнопка «Рывок») — с ним легко пролетишь сугроб впереди и перемахнёшь к второй гирлянде.',
            choices: [
              {
                label: 'Помнишь, как мы получили ключи?',
                reply: [
                  {
                    speaker: 'Я',
                    appearance: 'husband_casual',
                    portraitSrc: CHARACTER_PORTRAITS.husband_casual,
                    text: 'Конечно! В квартире были только голые стены, а я смотрел, как ты держишь эту связку ключей, и думал: вот он, наш настоящий дом.',
                  },
                ],
              },
              {
                label: 'Давай сюда рывок, я в деле!',
                reply: [
                  {
                    speaker: 'Я',
                    appearance: 'husband_casual',
                    portraitSrc: CHARACTER_PORTRAITS.husband_casual,
                    text: 'Вот это мой человек! Разбегайся и жми «Рывок» прямо в деревянный заслон!',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'c2_bubar',
        name: 'Бубар',
        appearance: 'bubar',
        x: 3145,
        y: 585,
        facing: -1,
        unlocksPhotoId: 'bubar_meme',
        grantsHeart: true,
        dialogue: [
          {
            speaker: 'Бубар',
            appearance: 'bubar',
            portraitSrc: CHARACTER_PORTRAITS.bubar,
            text: '🥺👉👈 Писк… Я тут принёс вам сердечко и самый тёплый приветик! А ещё подсмотрел: следующий конверт ждёт на набережной у Белой ротонды…',
          },
        ],
      },
    ],
    polaroids: [
      {
        id: 'c2_pol1',
        photoId: 'alisa_queen',
        artifactName: 'Секрет с Алисой',
        artifactKind: 'cassette',
        storyLine: 'Фото с Алисой добавлено в Альбом!',
        x: 1685,
        y: 330,
      },
      {
        id: 'c2_pol2',
        photoId: 'alisa_vhs',
        artifactName: 'Кассета 1993',
        artifactKind: 'film',
        storyLine: 'VHS-кадр с Алисой добавлен в Альбом!',
        x: 2890,
        y: 465,
      },
    ],
    checkpoints: [
      { id: 'c2_cp1', x: 1465, y: 585 },
      { id: 'c2_cp2', x: 2615, y: 570 },
    ],
    goal: {
      x: 3320,
      y: 585,
      partnerAppearance: 'husband_casual',
      label: 'Второй конверт · Зима',
      unlocksPhotoIds: ['winter_family', 'alisa_belly', 'alisa_squint', 'bubar_meme'],
      outroDialogue: [
        {
          speaker: 'Я',
          appearance: 'husband_casual',
          portraitSrc: CHARACTER_PORTRAITS.husband_casual,
          text: 'Конверт №2: «В мультике „Вверх“ дом — это целая жизнь, которую строят вдвоём. Когда мы впервые открыли дверь нашей квартиры, я понял, что дом — это не стены. Это когда ты рядом, смеёшься и греешь чайник».',
        },
        {
          speaker: 'Я',
          appearance: 'husband_casual',
          portraitSrc: CHARACTER_PORTRAITS.husband_casual,
          text: 'А теперь перенесёмся из зимы в самый тёплый август — на Спортивную набережную, к нашей Белой ротонде!',
        },
      ],
    },
  },

  // ============================================================================
  // АКТ III — Спортивная набережная · Белая ротонда: «Двадцать восемь лет спустя»
  // Дух «Один день» и «Перед рассветом»: закатный Амурский залив, мягкие морские
  // потоки, 3 фонарика набережной, нить поколений 24.08.1996 → 17.08.2024!
  // ============================================================================
  {
    index: 2,
    roman: 'Акт III',
    title: 'Двадцать восемь лет спустя',
    subtitle: 'Спортивная набережная · Белая ротонда 1996 → 2024',
    missionText: 'Зажги 3 фонарика на набережной и дойди до Белой ротонды',
    objectiveLabel: 'Фонарики',
    dateBadge: '1996 → 2024 · ул. Набережная',
    theme: 'sea',
    wifeOutfit: 'wife_casual',
    width: 3560,
    height: 740,
    spawnX: 95,
    spawnY: 560,
    startsWithDoubleJump: true,
    startsWithDash: true,
    windEnabled: false,
    introDialogue: [
      {
        speaker: 'Соня',
        appearance: 'sonya',
        portraitSrc: CHARACTER_PORTRAITS.sonya,
        text: 'Слышишь море? Мы на Спортивной набережной Владивостока. Впереди — та самая Белая ротонда, где в 1996-м снимались твои родители, а 17 августа 2024-го — уже вы вдвоём!',
      },
      {
        speaker: 'Соня',
        appearance: 'sonya',
        portraitSrc: CHARACTER_PORTRAITS.sonya,
        text: 'Зажги 3 тёплых фонарика по дороге вдоль залива, чтобы ротонда зажглась вечерней подсветкой. Морской ветер и розовые кристаллы сами подхватят тебя в полёте!',
      },
    ],
    platforms: [
      // Начало Спортивной набережной
      { id: 'c3_g0', x: 0, y: 620, w: 480, h: 140, kind: 'solid' },
      { id: 'c3_m0', x: 545, y: 565, w: 145, h: 24, kind: 'marble' },
      { id: 'c3_m1', x: 750, y: 525, w: 205, h: 24, kind: 'marble' },

      // Приятный перелёт над волнами с кристаллами рывка -> Фонарик №1
      { id: 'c3_sw1_p', x: 1135, y: 475, w: 215, h: 26, kind: 'marble' },
      { id: 'c3_b1', x: 1410, y: 585, w: 104, h: 22, kind: 'bouncy' },

      // Маячная площадка -> Фонарик №2 (легко долететь по потоку воздуха!)
      { id: 'c3_g1', x: 1555, y: 590, w: 455, h: 170, kind: 'solid' },
      { id: 'c3_step_lh', x: 1715, y: 470, w: 135, h: 22, kind: 'marble' },
      { id: 'c3_lh_top', x: 1765, y: 350, w: 205, h: 26, kind: 'marble' },

      // Прогулка по пирсу -> Фонарик №3
      { id: 'c3_g2', x: 2055, y: 590, w: 345, h: 170, kind: 'solid' },
      { id: 'c3_mov1', x: 2465, y: 500, w: 140, h: 22, kind: 'moving', moveAxis: 'y', moveRange: 65, moveSpeed: 1.5 },
      { id: 'c3_sw3_p', x: 2670, y: 425, w: 220, h: 26, kind: 'marble' },
      { id: 'c3_secret1', x: 2495, y: 315, w: 145, h: 22, kind: 'marble' },

      // Мраморная площадка с Белой ротондой Владивостока (1996 → 2024)!
      { id: 'c3_g3', x: 2940, y: 575, w: 620, h: 185, kind: 'marble' },
    ],
    hazards: [],
    switches: [
      { id: 'c3_sw1', x: 1245, y: 466, kind: 'button', label: 'Фонарик №1 набережной зажжён!' },
      { id: 'c3_sw2', x: 1865, y: 341, kind: 'button', label: 'Фонарик №2 у маяка зажжён!' },
      { id: 'c3_sw3', x: 2785, y: 416, kind: 'button', label: 'Фонарик №3 у ротонды зажжён!' },
    ],
    gates: [
      {
        id: 'c3_break1',
        x: 2305,
        y: 455,
        w: 30,
        h: 135,
        kind: 'breakable',
        hintText: 'Пробей рывком!',
      },
      {
        id: 'c3_rotunda_gate',
        x: 3015,
        y: 440,
        w: 28,
        h: 135,
        kind: 'locked',
        requiredSwitchIds: ['c3_sw1', 'c3_sw2', 'c3_sw3'],
        hintText: 'Зажги 3 фонарика',
      },
    ],
    props: [
      { id: 'c3_jacket', kind: 'beach_jacket', x: 285, y: 620 },
      { id: 'c3_plaque', kind: 'rotunda_plaque_1996', x: 3195, y: 575 },
    ],
    updrafts: [
      { id: 'c3_u1', x: 1395, y: 330, w: 130, h: 265, liftForce: 1850 },
      { id: 'c3_u2', x: 2430, y: 310, w: 110, h: 255, liftForce: 1750 },
    ],
    sparks: [
      { id: 'c3_s1', x: 615, y: 515 },
      { id: 'c3_s2', x: 1030, y: 455 },
      { id: 'c3_s3', x: 1460, y: 430 },
      { id: 'c3_s4', x: 1780, y: 425 },
      { id: 'c3_s5', x: 2530, y: 440 },
      { id: 'c3_s6', x: 2945, y: 510 },
    ],
    heartPickups: [{ id: 'c3_hp1', x: 2565, y: 270 }],
    dashCrystals: [
      { id: 'c3_dc1', x: 1035, y: 475 },
      { id: 'c3_dc2', x: 2610, y: 435 },
    ],
    enemies: [
      { id: 'c3_e1', kind: 'chaser', x: 1620, y: 556, minX: 1575, maxX: 1760 },
    ],
    npcs: [
      {
        id: 'c3_sonya',
        name: 'Соня',
        appearance: 'sonya',
        x: 195,
        y: 620,
        facing: -1,
        dialogue: [
          {
            speaker: 'Соня',
            appearance: 'sonya',
            portraitSrc: CHARACTER_PORTRAITS.sonya,
            text: 'Розовые кристаллы над волнами сразу возвращают Рывок, а мягкие морские потоки сами поднимают вверх — просто лови ветер и наслаждайся видом!',
          },
        ],
      },
    ],
    polaroids: [
      {
        id: 'c3_pol1',
        photoId: 'beach_piggyback',
        artifactName: 'Пляжная куртка',
        artifactKind: 'film',
        storyLine: 'Фото у моря добавлено в Альбом!',
        x: 2565,
        y: 270,
      },
      {
        id: 'c3_pol2',
        photoId: 'rotunda_1996',
        artifactName: 'Архивный кадр 1996',
        artifactKind: 'film',
        storyLine: 'Фото родителей 1996 года в Альбоме!',
        x: 3115,
        y: 495,
      },
    ],
    checkpoints: [
      { id: 'c3_cp1', x: 1595, y: 590 },
      { id: 'c3_cp2', x: 2100, y: 590 },
    ],
    goal: {
      x: 3405,
      y: 575,
      partnerAppearance: 'husband_rotunda',
      label: 'Белая ротонда · ул. Набережная',
      unlocksPhotoIds: ['rotunda_1996', 'rotunda_2024', 'night_film', 'beach_piggyback'],
      outroDialogue: [
        {
          speaker: 'Я',
          appearance: 'husband_rotunda',
          portraitSrc: CHARACTER_PORTRAITS.husband_rotunda,
          text: 'Конверт №3: «24 августа 1996 года в этой самой ротонде стояли твои родители. А спустя 28 лет — 17 августа 2024-го — здесь встали мы. Без лишнего пафоса, в любимых кедах, просто счастливые».',
        },
        {
          speaker: 'Я',
          appearance: 'husband_rotunda',
          portraitSrc: CHARACTER_PORTRAITS.husband_rotunda,
          text: 'Знаешь, в тот день у меня дрожали руки не от волнения, а от мысли, как же мне повезло встретить именно тебя. Пойдём на последний вечер — правда, Алиса вроде бы уже утащила наш главный конверт…',
        },
      ],
    },
  },

  // ============================================================================
  // АКТ IV — Финал 6 ноября: «Шестой ноябрь»
  // Дух «Амели» и «Ла-Ла Ленд»: сиреневый зал танца, Нига Мурка, Бубар и весёлая,
  // совершенно несложная игра с озорной Алисой (3 колокольчика) -> Письмо на 6-летие!
  // ============================================================================
  {
    index: 3,
    roman: 'Акт IV',
    title: 'Шестой ноябрь',
    subtitle: 'Вечер 6 ноября · Вся наша банда · Главный конверт',
    missionText: 'Вымани озорную Алису тремя золотыми колокольчиками и забери письмо',
    objectiveLabel: 'Колокольчики',
    dateBadge: '6 ноября · 6 лет вместе',
    theme: 'waltz',
    wifeOutfit: 'wife_bride',
    width: 3440,
    height: 740,
    spawnX: 90,
    spawnY: 560,
    startsWithDoubleJump: true,
    startsWithDash: true,
    windEnabled: false,
    introDialogue: [
      {
        speaker: 'Нига Мурка',
        appearance: 'black_kitten',
        portraitSrc: CHARACTER_PORTRAITS.black_kitten,
        text: 'Мяу! Я Нига Мурка, лучший штурман с макушки водителя! Докладываю: Алиса решила, что последний конверт с письмом на 6-летие — её личная игрушка, и забралась с ним наверх!',
      },
      {
        speaker: 'Нига Мурка',
        appearance: 'black_kitten',
        portraitSrc: CHARACTER_PORTRAITS.black_kitten,
        text: 'Не переживай, она просто играет! Позвони в 3 золотых колокольчика — Алиса сразу спустится мурлыкать, а её клубки можно легко перепрыгнуть или разбить рывком в искры!',
      },
    ],
    platforms: [
      // Старт с Нига Муркой
      { id: 'c4_g0', x: 0, y: 620, w: 460, h: 140, kind: 'marble' },
      { id: 'c4_step1', x: 525, y: 540, w: 155, h: 24, kind: 'cloud' },
      { id: 'c4_g1', x: 740, y: 585, w: 340, h: 175, kind: 'marble' },

      // Красивый пролёт по облакам и кристаллам к залу танца
      { id: 'c4_c1', x: 1185, y: 505, w: 155, h: 24, kind: 'cloud' },
      { id: 'c4_c2', x: 1410, y: 475, w: 155, h: 24, kind: 'cloud' },
      { id: 'c4_g2', x: 1620, y: 575, w: 410, h: 185, kind: 'marble' },
      { id: 'c4_secret1', x: 1735, y: 365, w: 155, h: 22, kind: 'cloud' },

      // Уютный сиреневый зал с Алисой (ровный пол, мягкие батуты-акулы, 3 колокольчика!)
      { id: 'c4_arena_floor', x: 2050, y: 605, w: 870, h: 155, kind: 'marble' },
      { id: 'c4_arena_b1', x: 2175, y: 583, w: 100, h: 22, kind: 'bouncy' },
      { id: 'c4_arena_b2', x: 2685, y: 583, w: 100, h: 22, kind: 'bouncy' },
      { id: 'c4_arena_p1', x: 2145, y: 435, w: 180, h: 22, kind: 'cloud' },
      { id: 'c4_arena_p2', x: 2420, y: 365, w: 190, h: 22, kind: 'cloud' },
      { id: 'c4_arena_p3', x: 2665, y: 435, w: 180, h: 22, kind: 'cloud' },

      // Свадебная арка, белый Ярис и финал 6 ноября!
      { id: 'c4_final', x: 2920, y: 605, w: 520, h: 155, kind: 'marble' },
    ],
    hazards: [],
    switches: [
      { id: 'c4_bell1', x: 2235, y: 392, kind: 'bell', label: 'Дзинь! Колокольчик №1 — Алиса насторожила ушки!' },
      { id: 'c4_bell2', x: 2515, y: 322, kind: 'bell', label: 'Дзинь! Колокольчик №2 — ещё один!' },
      { id: 'c4_bell3', x: 2755, y: 392, kind: 'bell', label: 'Дзинь! Алиса сдаётся и мурлычет!' },
    ],
    gates: [
      {
        id: 'c4_break1',
        x: 1925,
        y: 440,
        w: 30,
        h: 135,
        kind: 'breakable',
        hintText: 'Пробей рывком!',
      },
      {
        id: 'c4_boss_gate',
        x: 2880,
        y: 445,
        w: 30,
        h: 160,
        kind: 'locked',
        requiredSwitchIds: ['c4_bell1', 'c4_bell2', 'c4_bell3'],
        hintText: 'Позвони в 3 колокольчика',
      },
    ],
    props: [
      { id: 'c4_nb', kind: 'new_balance_box', x: 1690, y: 575 },
      { id: 'c4_yaris_end', kind: 'yaris_2018', x: 3255, y: 605 },
    ],
    boss: {
      id: 'alisa_boss',
      name: 'Озорная Алиса',
      appearance: 'alisa',
      arenaMinX: 2090,
      arenaMaxX: 2860,
      perches: [
        { x: 2515, y: 365 },
        { x: 2755, y: 435 },
        { x: 2235, y: 435 },
      ],
      bellSwitchIds: ['c4_bell1', 'c4_bell2', 'c4_bell3'],
      gateId: 'c4_boss_gate',
      introLine: {
        speaker: 'Алиса',
        appearance: 'alisa',
        portraitSrc: CHARACTER_PORTRAITS.alisa,
        text: 'Мррр! Сначала поиграй со мной — звякни в три золотых колокольчика! Только потом отдам главный конверт с письмом. Клубки можно смело сбивать рывком!',
      },
      defeatLine: {
        speaker: 'Алиса',
        appearance: 'alisa',
        portraitSrc: CHARACTER_PORTRAITS.alisa,
        text: 'Муррр… ладно, ты выиграла! Держи свой конверт на 6-летие — и пусть у вас будет ещё сто таких же тёплых ноябрей! Только вкусняшку мне всё равно принеси.',
      },
    },
    updrafts: [{ id: 'c4_u1', x: 2465, y: 365, w: 105, h: 235, liftForce: 1750 }],
    sparks: [
      { id: 'c4_s1', x: 600, y: 495 },
      { id: 'c4_s2', x: 1260, y: 455 },
      { id: 'c4_s3', x: 1485, y: 425 },
      { id: 'c4_s4', x: 2235, y: 500 },
      { id: 'c4_s5', x: 2755, y: 500 },
      { id: 'c4_s6', x: 3020, y: 550 },
    ],
    heartPickups: [
      { id: 'c4_hp1', x: 1810, y: 320 },
      { id: 'c4_hp2', x: 2515, y: 540 },
    ],
    dashCrystals: [
      { id: 'c4_dc1', x: 1125, y: 520 },
      { id: 'c4_dc2', x: 2370, y: 390 },
      { id: 'c4_dc3', x: 2630, y: 390 },
    ],
    enemies: [],
    npcs: [
      {
        id: 'c4_kitten',
        name: 'Нига Мурка',
        appearance: 'black_kitten',
        x: 245,
        y: 620,
        facing: -1,
        unlocksPhotoId: 'black_kitten_head',
        dialogue: [
          {
            speaker: 'Нига Мурка',
            appearance: 'black_kitten',
            portraitSrc: CHARACTER_PORTRAITS.black_kitten,
            text: 'Сидеть у водителя на макушке — лучший обзор во всём Владивостоке! Беги вперёд, там тебя уже ждёт наш праздничный вечер.',
          },
        ],
      },
      {
        id: 'c4_bubar',
        name: 'Бубар',
        appearance: 'bubar',
        x: 1995,
        y: 575,
        facing: -1,
        grantsHeart: true,
        dialogue: [
          {
            speaker: 'Бубар',
            appearance: 'bubar',
            portraitSrc: CHARACTER_PORTRAITS.bubar,
            text: '🥺👉👈 Я тут на всякий случай подлечил сердечки! Прыгай на плюшевых акул и звени в 3 колокольчика — Алиса сразу растает!',
          },
        ],
      },
    ],
    polaroids: [
      {
        id: 'c4_pol1',
        photoId: 'childhood_flashback',
        artifactName: 'Секретный кадр из детства',
        artifactKind: 'bouquet',
        storyLine: 'Бонусный кадр из детства в Альбоме!',
        x: 1810,
        y: 320,
      },
    ],
    checkpoints: [
      { id: 'c4_cp1', x: 790, y: 585 },
      { id: 'c4_cp2', x: 1975, y: 575 },
    ],
    goal: {
      x: 3125,
      y: 605,
      partnerAppearance: 'husband_groom',
      label: 'Главный конверт · 6 ноября',
      unlocksPhotoIds: ['rings_in_car', 'wedding_portrait', 'violet_waltz', 'black_kitten_head'],
      outroDialogue: [
        {
          speaker: 'Я',
          appearance: 'husband_groom',
          portraitSrc: CHARACTER_PORTRAITS.husband_groom,
          text: 'Ты дошла до конца нашего маршрута… И Алиса наконец отдала главный конверт. Знаешь, каждый фильм про любовь заканчивается титрами, а наша история — 6 лет вместе, свадьба 17 августа и вся жизнь впереди — только начинается.',
        },
        {
          speaker: 'Я',
          appearance: 'husband_groom',
          portraitSrc: CHARACTER_PORTRAITS.husband_groom,
          text: 'Открой письмо — с нашей 6-й годовщиной, любимая!',
        },
      ],
    },
  },
];
