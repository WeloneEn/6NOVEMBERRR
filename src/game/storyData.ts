import type { CharacterAppearance, MemoryPhoto } from './types';

// Relative base-aware helper so every real photo loads on BOTH localhost AND GitHub Pages subpaths!
const BASE =
  typeof import.meta !== 'undefined' && import.meta.env && typeof import.meta.env.BASE_URL === 'string'
    ? import.meta.env.BASE_URL
    : './';

export function assetUrl(filename: string): string {
  const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;
  return `${cleanBase}assets/aistudio/${filename}`;
}

// Real photo portraits displayed right inside dialogue boxes
export const CHARACTER_PORTRAITS: Record<CharacterAppearance, string> = {
  wife_casual: assetUrl('image_401d93f4.png'),
  wife_winter: assetUrl('image_2e6a7cdb.png'),
  wife_bride: assetUrl('image_83675f11.png'),
  husband_spiky: assetUrl('image_84c1c917.png'),
  husband_casual: assetUrl('image_e82c3ba7.png'),
  husband_rotunda: assetUrl('image_5e99fa0f.png'),
  husband_groom: assetUrl('image_df81adae.png'),
  sonya: assetUrl('image_6276031d.png'),
  alisa: assetUrl('image_da5bfcd1.png'),
  black_kitten: assetUrl('image_990437b8.png'), // Нига Мурка!
  bubar: assetUrl('image_afe154b8.png'), // Бубар!
  boy_bear: assetUrl('image_b7c6ee73.png'), // Миша (младший брат)!
  family_group: assetUrl('image_8a340047.png'),
};

export const MEMORY_PHOTOS: MemoryPhoto[] = [
  // Акт I — Утро 6 ноября во Владивостоке
  {
    id: 'sonya_paws',
    chapterIndex: 0,
    src: assetUrl('image_6276031d.png'),
    title: 'Соня кверху пузом',
    dateLabel: 'Соня',
    caption: 'Когда Соня вот так разваливается на кровати лапами вверх, можно даже не пытаться что-то делать — проще лечь рядом.',
    speaker: 'Соня',
    speakerRole: 'Бело-серая кошка',
  },
  {
    id: 'pumpkin_boss',
    chapterIndex: 0,
    src: assetUrl('image_f58d9ca7.png'),
    title: 'Деревенский урожай кабачков',
    dateLabel: 'В деревне',
    caption: 'То самое фото из деревни, где ты в жёлтой кофте с яблоком стоишь в боевой стойке рядом с запасом кабачков на три зимы вперёд.',
    speaker: 'Деревня',
    speakerRole: 'Урожай года',
  },
  {
    id: 'ikea_shark',
    chapterIndex: 0,
    src: assetUrl('image_20a84dc2.png'),
    title: 'Выбираем акулу',
    dateLabel: 'Магазин',
    caption: 'Максимально серьёзное лицо, плюшевая синяя акула в руках и два авокадо на полке сверху — кадр просто топ.',
    speaker: 'Ты и акула',
    speakerRole: 'Серьёзная покупка',
  },
  {
    id: 'blue_truck',
    chapterIndex: 0,
    src: assetUrl('image_401d93f4.png'),
    title: 'Лето, очки и синий грузовик',
    dateLabel: 'Летнее фото',
    caption: 'Круглые очки, кепка и старый синий грузовик во дворе — выглядит как обложка какого-то крутого клипа.',
    speaker: 'Ты',
    speakerRole: 'На стиле',
  },
  {
    id: 'bear_hoodie_boy',
    chapterIndex: 0,
    src: assetUrl('image_b7c6ee73.png'),
    title: 'Миша в капюшоне с ушками',
    dateLabel: 'Миша',
    caption: 'Твой младший брат Миша надул щёки и делает очень серьёзный вид. С ушками на капюшоне получается особенно смешно.',
    speaker: 'Миша',
    speakerRole: 'Младший брат',
  },
  {
    id: 'spiky_hair',
    chapterIndex: 0,
    src: assetUrl('image_84c1c917.png'),
    title: 'Утренняя причёска-ёжик',
    dateLabel: 'Дома',
    caption: 'Когда волосы решили жить отдельной жизнью и встали дыбом, а ты просто смеёшься рядом с камерой.',
    speaker: 'Я',
    speakerRole: 'Только проснулся',
  },

  // Акт II — Вечерний Владивосток, семья, Бубар и Алиса
  {
    id: 'winter_family',
    chapterIndex: 1,
    src: assetUrl('image_8a340047.png'),
    title: 'Зимний вечер со всей семьёй',
    dateLabel: 'Зима',
    caption: 'Холодно, снег, но зато все вместе выбрались погулять на площадь. Классный был вечер.',
    speaker: 'Вся семья',
    speakerRole: 'Наши',
  },
  {
    id: 'bubar_meme',
    chapterIndex: 1,
    src: assetUrl('image_afe154b8.png'),
    title: 'Тот самый Бубар',
    dateLabel: 'Наш прикол',
    caption: 'Легендарный хомяк Бубар с 🥺👉👈. Без него ни одна нормальная переписка у нас вообще не обходится.',
    speaker: 'Бубар',
    speakerRole: 'Хомяк-легенда',
  },
  {
    id: 'alisa_queen',
    chapterIndex: 1,
    src: assetUrl('image_da5bfcd1.png'),
    title: 'Алиса смотрит с осуждением',
    dateLabel: 'Алиса',
    caption: 'Трёхцветная мадам сидит с таким лицом, будто ей не досыпали корма ещё с прошлого вторника.',
    speaker: 'Алиса',
    speakerRole: 'Трёхцветная кошка',
  },
  {
    id: 'alisa_belly',
    chapterIndex: 1,
    src: assetUrl('image_9a38e47d.png'),
    title: 'Алиса отжала кресло',
    dateLabel: 'Алиса',
    caption: 'Минуту назад строила из себя важную, а потом развалилась на кресле кверху пузом и делает вид, что спит.',
    speaker: 'Алиса',
    speakerRole: 'На расслабоне',
  },
  {
    id: 'alisa_vhs',
    chapterIndex: 1,
    src: assetUrl('image_2749ad58.png'),
    title: 'Вы с Алисой на VHS',
    dateLabel: 'Фильтр 1993',
    caption: 'Синхронно открыли рот на камеру — мне кажется, Алиса реально переняла твои повадки.',
    speaker: 'Ты и Алиса',
    speakerRole: 'Один в один',
  },
  {
    id: 'alisa_squint',
    chapterIndex: 1,
    src: assetUrl('image_a9d49aab.png'),
    title: 'Одинаковый прищур',
    dateLabel: 'Дома',
    caption: 'Два подозрительных взгляда в камеру. Кто у кого научился так щуриться — до сих пор непонятно.',
    speaker: 'Я и Алиса',
    speakerRole: 'Без комментариев',
  },

  // Акт III — Море и Белая ротонда на ул. Набережной (1996 → 17.08.2024)
  {
    id: 'beach_piggyback',
    chapterIndex: 2,
    src: assetUrl('image_e82c3ba7.png'),
    title: 'У моря в пасмурный день',
    dateLabel: 'Пляж',
    caption: 'Холодно, ветер, волны, но зато мы на пляже и нам вообще всё равно на погоду.',
    speaker: 'Мы',
    speakerRole: 'У моря',
  },
  {
    id: 'rotunda_1996',
    chapterIndex: 2,
    src: assetUrl('image_832ab370.png'),
    title: 'Свадьба твоих родителей · 1996',
    dateLabel: '24 августа 1996',
    caption: 'Архивный кадр со свадьбы твоих родителей в Белой ротонде на улице Набережной во Владивостоке. Очень крутое и тёплое фото.',
    speaker: 'Родители',
    speakerRole: '24 августа 1996',
  },
  {
    id: 'rotunda_2024',
    chapterIndex: 2,
    src: assetUrl('image_5e99fa0f.png'),
    title: 'Повторили их фото · 17 августа 2024',
    dateLabel: '17 августа 2024',
    caption: 'Спустя 28 лет приехали в ту же самую ротонду на Набережной и встали точно так же. Даже в оливковых кедах вышло идеально!',
    speaker: 'Мы в ротонде',
    speakerRole: 'Владивосток · 17.08.2024',
  },
  {
    id: 'night_film',
    chapterIndex: 2,
    src: assetUrl('image_00db5259.png'),
    title: 'Ночной кадр со вспышкой',
    dateLabel: 'Вечерняя прогулка',
    caption: 'Просто стоим в обнимку вечером. Люблю эту фотку — она какая-то очень настоящая.',
    speaker: 'Мы',
    speakerRole: 'Вечер',
  },

  // Акт IV — Нига Мурка, 17 августа 2024 и Шестой ноябрь
  {
    id: 'black_kitten_head',
    chapterIndex: 3,
    src: assetUrl('image_990437b8.png'),
    title: 'Нига Мурка на макушке',
    dateLabel: 'В машине',
    caption: 'Маленький чёрный котёнок Нига Мурка решил, что ехать в машине лучше всего прямо у меня на голове. Обзор отличный!',
    speaker: 'Нига Мурка',
    speakerRole: 'Чёрный котёнок',
  },
  {
    id: 'rings_in_car',
    chapterIndex: 3,
    src: assetUrl('image_83675f11.png'),
    title: 'Кольца в машине · 17 августа',
    dateLabel: '17 августа 2024',
    caption: 'Только вышли из ЗАГСа, едем и показываем кольца в камеру. До сих пор помню, как волновались в тот день.',
    speaker: 'Мы',
    speakerRole: '17 августа 2024',
  },
  {
    id: 'wedding_portrait',
    chapterIndex: 3,
    src: assetUrl('image_df81adae.png'),
    title: 'Коричневый костюм, кеды и розы',
    dateLabel: '17 августа 2024',
    caption: 'Никакого душного пафоса — коричневый костюм, оливковые New Balance, твоё платье и белые розы. Всё как мы хотели.',
    speaker: 'Свадьба',
    speakerRole: '17 августа 2024',
  },
  {
    id: 'violet_waltz',
    chapterIndex: 3,
    src: assetUrl('image_ebf84444.png'),
    title: 'Наш танец в сиреневом дыму',
    dateLabel: '17 августа 2024',
    caption: 'Сиреневый свет, дым под ногами и наш первый танец. Один из лучших моментов вообще за всё время.',
    speaker: 'Наш танец',
    speakerRole: '17 августа 2024',
  },
  {
    id: 'childhood_flashback',
    chapterIndex: 3,
    src: assetUrl('image_80e9107f.png'),
    title: 'Маленькая ты',
    dateLabel: 'Бонус из детства',
    caption: 'Просто очень милое детское фото, которое я не мог сюда не добавить.',
    speaker: 'Детство',
    speakerRole: 'Бонусный кадр',
  },
];

export const MEMORY_PHOTO_MAP: Record<string, MemoryPhoto> = Object.fromEntries(
  MEMORY_PHOTOS.map((photo) => [photo.id, photo])
);

export const ANNIVERSARY_LETTER = {
  heading: 'С нашей 6-й годовщиной!',
  subheading: '6 ноября — 6 лет вместе · Свадьба 17 августа 2024 · Владивосток',
  paragraphs: [
    'Честно, я до сих пор иногда в шоке, что с того 6 ноября прошло уже шесть лет. Столько всего успели пережить: и прогулки у моря в ветрище, и гору кабачков дома, и выбор плюшевой акулы с максимально серьёзными лицами, и то самое фото в ротонде на Набережной, где мы 17 августа повторили кадр твоих родителей из 1996-го.',
    'Даже когда Соня в 4 утра устраивает тыгыдык по всей квартире, Алиса сидит с таким лицом, будто мы ей должны корма на год вперёд, а в чате опять появляется Бубар — я каждый раз думаю, как же круто, что всё это именно с тобой.',
    'Спасибо тебе за эти 6 лет, за нашу свадьбу 17 августа, за твой смех и за то, что рядом с тобой всегда спокойно и по-настоящему хорошо. С годовщиной тебя. Очень сильно люблю.',
  ],
  signature: 'Твой муж',
};
