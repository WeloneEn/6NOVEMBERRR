import type { MemoryPhoto } from './types';

export const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 'kitten_play',
    chapterIndex: 0,
    src: '/assets/aistudio/image_6276031d.png',
    title: 'Лапки вверх, пора в путь!',
    dateLabel: 'Наши пушистые будни',
    caption: 'Когда дома есть тот, кто умеет спать кверху лапками и моментально поднимает настроение одним мурлыканьем.',
    speaker: 'Бело-серый котёнок',
    speakerRole: 'Хранитель домашнего уюта',
  },
  {
    id: 'bear_hoodie_boy',
    chapterIndex: 0,
    src: '/assets/aistudio/image_b7c6ee73.png',
    title: 'Серьёзный медвежонок',
    dateLabel: 'Семейное тепло',
    caption: 'Самые пухлые щёчки и самый решительный капюшон с ушками — наш маленький талисман доброты и смеха.',
    speaker: 'Малыш в капюшоне',
    speakerRole: 'Даритель двойного прыжка',
  },
  {
    id: 'winter_family',
    chapterIndex: 1,
    src: '/assets/aistudio/image_8a340047.png',
    title: 'Зимний вечер на площади',
    dateLabel: 'Вся семья рядом',
    caption: 'Даже в самый морозный вечер становится жарко, когда рядом близкие, горят огни площади и скрипит свежий снег.',
    speaker: 'Наша большая семья',
    speakerRole: 'Тёплая опора в любую зиму',
  },
  {
    id: 'calico_queen',
    chapterIndex: 1,
    src: '/assets/aistudio/image_da5bfcd1.png',
    title: 'Рыже-чёрная королева солнца',
    dateLabel: 'Мудрая хранительница',
    caption: 'Трёхцветная кошка приносит счастье в дом — и следит строгим золотым взглядом, чтобы любовь всегда была под присмотром.',
    speaker: 'Трёхцветная кошка',
    speakerRole: 'Проводница к морю',
  },
  {
    id: 'rotunda_1996',
    chapterIndex: 2,
    src: '/assets/aistudio/image_832ab370.png',
    title: 'Та самая ротонда · 1996',
    dateLabel: '24 августа 1996',
    caption: 'Снимок, с которого началась традиция любви: те же белые колонны, тот же тёплый ветер и вера в «навсегда».',
    speaker: 'Эхо 1996 года',
    speakerRole: 'Семейная легенда',
  },
  {
    id: 'rotunda_2024',
    chapterIndex: 2,
    src: '/assets/aistudio/image_5e99fa0f.png',
    title: 'Наша ротонда у моря · 2024',
    dateLabel: 'Свадьба 2024',
    caption: 'Спустя 28 лет — то же самое место, та же смелая стойка и твой живой смех на фоне морского горизонта.',
    speaker: 'Любимый муж',
    speakerRole: 'Твой главный защитник',
  },
  {
    id: 'rings_in_car',
    chapterIndex: 3,
    src: '/assets/aistudio/image_83675f11.png',
    title: 'Официально муж и жена',
    dateLabel: 'День свадьбы · 2024',
    caption: 'Две руки, два кольца и дорога в новую главу — уже не просто влюблённые, а настоящая семья.',
    speaker: 'Мы в дороге',
    speakerRole: 'Кольца и улыбки',
  },
  {
    id: 'wedding_portrait',
    chapterIndex: 3,
    src: '/assets/aistudio/image_df81adae.png',
    title: 'Коричневый костюм, кеды и белые розы',
    dateLabel: 'Свадьба · 2024',
    caption: 'Наш неповторимый стиль: немного классики, немного дерзости и море нежности в каждом взгляде.',
    speaker: 'Наш портрет',
    speakerRole: 'Стиль нашей пары',
  },
  {
    id: 'violet_waltz',
    chapterIndex: 3,
    src: '/assets/aistudio/image_ebf84444.png',
    title: 'Наш первый танец в облаках',
    dateLabel: '6 ноября · 6 лет вместе',
    caption: 'Шесть ноябрей позади, свадьба 2024-го в сердце, а впереди — целая жизнь наших танцев, путешествий и тихого счастья.',
    speaker: 'Финал истории',
    speakerRole: '6 лет вместе',
  },
];

export const MEMORY_PHOTO_MAP: Record<string, MemoryPhoto> = Object.fromEntries(
  MEMORY_PHOTOS.map((photo) => [photo.id, photo])
);

export const ANNIVERSARY_LETTER = {
  heading: 'С 6-й годовщиной, любимая!',
  subheading: '6 ноября · 6 лет вместе · Свадьба 2024',
  paragraphs: [
    'Шесть лет назад, 6 ноября, началась наша самая важная история. За эти годы мы прошли через тёплые осенние вечера, снежные прогулки с близкими, весёлые проказы наших пушистых и тот самый незабываемый день нашей свадьбы в 2024 году.',
    'Повторяя снимок в белой ротонде у моря и кружась в первом танце, я ещё раз понял: с тобой даже самый обычный день превращается в приключение, которое хочется перепроходить снова и снова.',
    'Спасибо за твой смех, заботу и свет. Пусть впереди у нас будет ещё десятки таких ноябрей — всегда рука об руку.',
  ],
  signature: 'С бесконечной любовью, твой муж',
};
