export type WaterReview = {
  id: string;
  waterId: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  /** True for reviews written in this browser (stored in localStorage). */
  user?: boolean;
};

export const WATER_REVIEWS_STORAGE_KEY = 'hookline-water-reviews';

/* Seed reviews are angler-generated content, so they stay in the language they were written in. */
const seedWaterReviews: WaterReview[] = [
  {
    id: 'wr-kyiv-1',
    waterId: 'kyiv-reservoir',
    author: 'Андрій К.',
    rating: 5,
    date: '2026-08-14',
    text: 'Класика для Києва: вийшов на човні на світанку, знайшов бровку на 5–6 метрах і за годину взяв трьох судаків та щуку. З берега теж ловлять, але з човна цікавіше.',
  },
  {
    id: 'wr-kyiv-2',
    waterId: 'kyiv-reservoir',
    author: 'Олена М.',
    rating: 4,
    date: '2026-09-02',
    text: 'Гарне місце для сімейного виїзду: під’їзд нормальний, є де поставити намет. Риба примхлива, але окуня на мікроджиг наловили досхочу.',
  },
  {
    id: 'wr-kaniv-1',
    waterId: 'kaniv-reservoir',
    author: 'Ігор Д.',
    rating: 5,
    date: '2026-07-21',
    text: 'Лящ на фідер із прикормкою працював з першого закиду. Місцями багато трави, треба шукати вікна ближче до русла.',
  },
  {
    id: 'wr-svityaz-1',
    waterId: 'lake-svityaz',
    author: 'Оксана Р.',
    rating: 5,
    date: '2026-07-08',
    text: 'Найчистіша вода, яку бачила: видно дно на кілька метрів. Вранці окунь і щука біля очерету, а вдень добре клює плотва на поплавок.',
  },
  {
    id: 'wr-svityaz-2',
    waterId: 'lake-svityaz',
    author: 'Marek W.',
    rating: 4,
    date: '2026-08-25',
    text: 'Przepiękne jezioro i bardzo czysta woda. Sandacz brał dopiero po zachodzie słońca, ale warto było czekać. Uwaga na tłumy w weekendy.',
  },
  {
    id: 'wr-dnipro-kherson-1',
    waterId: 'dnipro-kherson',
    author: 'Тарас Б.',
    rating: 4,
    date: '2026-06-18',
    text: 'Широкі плеса й багато проток. Сом на квіток узявся надвечір, але треба добре знати акваторію — без місцевого провідника легко засісти на мілині.',
  },
  {
    id: 'wr-zalishchyky-1',
    waterId: 'dnister-zalishchyky',
    author: 'Назар П.',
    rating: 5,
    date: '2026-05-30',
    text: 'Дністер у районі Заліщиків — просто казка: скелясті береги, швидка течія, чиста вода. Головень і форель на легкі приманки, нижче за течією — судак.',
  },
  {
    id: 'wr-baikal-1',
    waterId: 'lake-baikal',
    author: 'Sven B.',
    rating: 5,
    date: '2026-07-12',
    text: 'Unforgettable clear water and dramatic scenery. We fished from a boat near Olkhon for pike and grayling; mornings were cold even in July, so bring warm layers.',
  },
  {
    id: 'wr-baikal-2',
    waterId: 'lake-baikal',
    author: 'Дмитро Л.',
    rating: 5,
    date: '2026-08-03',
    text: 'Байкал вражає масштабом. Ловили щуку в затоках, омуля не чіпали — місцеві пояснили правила. Обов’язково беріть вітровки та запас пального.',
  },
  {
    id: 'wr-bled-1',
    waterId: 'lake-bled',
    author: 'Maja K.',
    rating: 4,
    date: '2026-06-22',
    text: 'Crystal-clear alpine lake with stunning views. Fishing is regulated and you need a permit, but the perch and pike are worth it. Best early in the morning before the boats arrive.',
  },
  {
    id: 'wr-como-1',
    waterId: 'lake-como',
    author: 'Marco F.',
    rating: 4,
    date: '2026-09-10',
    text: 'Bello pescare all’alba con vista sulle montagne. Persico e luccio vicino alle canne, trota più al largo. Dal pontile si paga il permesso giornaliero.',
  },
  {
    id: 'wr-loch-ness-1',
    waterId: 'loch-ness',
    author: 'Daniel S.',
    rating: 5,
    date: '2026-05-19',
    text: 'We fished from a boat with a local ghillie — moody weather, huge water and a real chance of a big pike. No monster for us, but three nice fish and an unforgettable day.',
  },
  {
    id: 'wr-geneva-1',
    waterId: 'lake-geneva',
    author: 'Lucía G.',
    rating: 4,
    date: '2026-07-29',
    text: 'Preciosas vistas y agua muy limpia. La perca picaba bien al amanecer cerca de los puertos; hay que informarse bien sobre la licencia y las zonas permitidas.',
  },
  {
    id: 'wr-constance-1',
    waterId: 'lake-constance',
    author: 'Jonas K.',
    rating: 5,
    date: '2026-08-16',
    text: 'Der Bodensee ist ein Traum für Angler: klare Tiefe, viele Kanten und starke Barsche. Mit dem Boot früh rausgehen und die Schifffahrtszonen beachten.',
  },
  {
    id: 'wr-michigan-1',
    waterId: 'lake-michigan',
    author: 'Emily R.',
    rating: 5,
    date: '2026-09-06',
    text: 'Fished the piers near Milwaukee at dawn for salmon and trout — incredible fight on light tackle. Wind can turn quickly, so check the marine forecast before heading out.',
  },
  {
    id: 'wr-erie-1',
    waterId: 'lake-erie',
    author: 'Petr H.',
    rating: 4,
    date: '2026-10-12',
    text: 'Většinou jsme lovili candáty u kamenitých hrází; ryby byly menší, ale bylo jich hodně. Pozor na vítr — vlny rostou velmi rychle.',
  },
  {
    id: 'wr-okeechobee-1',
    waterId: 'lake-okeechobee',
    author: 'Kaan A.',
    rating: 4,
    date: '2026-04-27',
    text: 'Wide shallow lake with lots of reeds and alligators — a local guide is strongly recommended. Bass fishing on topwater at sunrise was excellent.',
  },
  {
    id: 'wr-taupo-1',
    waterId: 'lake-taupo',
    author: 'Liam H.',
    rating: 5,
    date: '2026-03-14',
    text: 'World-class wild trout fishing. The lake is huge and wind can be brutal, so we hired a guide and fished the river mouths. Fish were released carefully.',
  },
  {
    id: 'wr-taupo-2',
    waterId: 'lake-taupo',
    author: 'Наталя В.',
    rating: 5,
    date: '2026-04-02',
    text: 'Мрія, яка здійснилася: дика райдужна форель на легкий спінінг. Вода неймовірно чиста, а місцеві дуже дбають про правила випуску риби.',
  },
  {
    id: 'wr-titicaca-1',
    waterId: 'lake-titicaca',
    author: 'Rosa Q.',
    rating: 4,
    date: '2026-06-09',
    text: 'High-altitude lake with a special atmosphere and local fishermen in reed boats. Trout and pejerrey fishing near Puno was a unique experience; bring sun protection.',
  },
  {
    id: 'wr-amazon-1',
    waterId: 'amazon-manaus',
    author: 'João P.',
    rating: 5,
    date: '2026-08-20',
    text: 'Tucunaré (peacock bass) exploding on topwater lures in the flooded forest is pure adrenaline. Go with a licensed operator and release the fish — the experience is worth every minute.',
  },
  {
    id: 'wr-victoria-1',
    waterId: 'lake-victoria',
    author: 'Grace O.',
    rating: 4,
    date: '2026-07-05',
    text: 'We fished with a local boatman near Mwanza for Nile perch at sunset. Stunning lake, but weather changes fast and the rules on fishing permits vary — arrange everything in advance.',
  },
  {
    id: 'wr-malawi-1',
    waterId: 'lake-malawi',
    author: 'Tomasz K.',
    rating: 5,
    date: '2026-09-17',
    text: 'Krystalicznie czysta woda, mnóstwo kolorowych ryb i świetny lokalny przewodnik z łodzią. Duży okoń nilowy wziął o zmierzchu — niezapomniana walka.',
  },
  {
    id: 'wr-toba-1',
    waterId: 'lake-toba',
    author: 'Ayu S.',
    rating: 4,
    date: '2026-06-27',
    text: 'Beautiful volcanic lake with warm water and lush green shores. Local fishermen showed us how to catch carp from the shore at dawn; boat trips need to be arranged locally.',
  },
];

export function getSeedWaterReviews(waterId: string): WaterReview[] {
  return seedWaterReviews.filter((review) => review.waterId === waterId);
}

export function loadUserWaterReviews(): WaterReview[] {
  try {
    const raw = localStorage.getItem(WATER_REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : '',
        waterId: typeof item.waterId === 'string' ? item.waterId : '',
        author: typeof item.author === 'string' ? item.author : '',
        rating: typeof item.rating === 'number' ? Math.min(5, Math.max(1, Math.round(item.rating))) : 5,
        date: typeof item.date === 'string' ? item.date : new Date().toISOString().slice(0, 10),
        text: typeof item.text === 'string' ? item.text : '',
        user: true,
      }))
      .filter((item) => item.id && item.waterId && item.author.trim() && item.text.trim());
  } catch {
    return [];
  }
}

export function saveUserWaterReviews(reviews: WaterReview[]): boolean {
  try {
    localStorage.setItem(WATER_REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    return true;
  } catch {
    return false;
  }
}
