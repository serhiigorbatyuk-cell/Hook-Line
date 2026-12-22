import type { FishId } from '@/data/fishing';
import { localizeWithUk } from '@/data/localize';
import type { Localized } from '@/data/localize';
import type { TranslationKey } from '@/data/translations';

export type BaitSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type BaitKind = 'natural' | 'lure';

export type BaitId =
  | 'worm'
  | 'maggot'
  | 'bloodworm'
  | 'corn'
  | 'peas'
  | 'bread'
  | 'dough'
  | 'barley'
  | 'boilies'
  | 'pellets'
  | 'live-bait'
  | 'dead-bait'
  | 'frog'
  | 'leech'
  | 'liver'
  | 'caddisfly'
  | 'fly'
  | 'spinner'
  | 'spoon'
  | 'wobbler'
  | 'jig';

export type BaitInfo = {
  id: BaitId;
  kind: BaitKind;
  name: Localized;
};

type BaitOption = {
  baitId: BaitId;
  baseScore: number;
  seasons: BaitSeason[];
  note: Localized;
};

export type BaitRecommendation = {
  bait: BaitInfo;
  score: number;
  note: Localized;
};

export const baitSeasons: BaitSeason[] = ['spring', 'summer', 'autumn', 'winter'];

export const baitSeasonLabelKeys: Record<BaitSeason, TranslationKey> = {
  spring: 'seasonSpring',
  summer: 'seasonSummer',
  autumn: 'seasonAutumn',
  winter: 'seasonWinter',
};

const l = localizeWithUk;

export const baits: BaitInfo[] = [
  { id: 'worm', kind: 'natural', name: l('Earthworm', 'Дощовий черв’як') },
  { id: 'maggot', kind: 'natural', name: l('Maggot', 'Опариш') },
  { id: 'bloodworm', kind: 'natural', name: l('Bloodworm', 'Мотиль') },
  { id: 'corn', kind: 'natural', name: l('Corn', 'Кукурудза') },
  { id: 'peas', kind: 'natural', name: l('Peas', 'Горох') },
  { id: 'bread', kind: 'natural', name: l('Bread crumb', 'Хлібний м’якуш') },
  { id: 'dough', kind: 'natural', name: l('Dough', 'Тісто') },
  { id: 'barley', kind: 'natural', name: l('Pearl barley', 'Перловка') },
  { id: 'boilies', kind: 'natural', name: l('Boilies', 'Бойли') },
  { id: 'pellets', kind: 'natural', name: l('Pellets', 'Пелети') },
  { id: 'live-bait', kind: 'natural', name: l('Live bait', 'Живець') },
  { id: 'dead-bait', kind: 'natural', name: l('Dead bait', 'Мертва рибка') },
  { id: 'frog', kind: 'natural', name: l('Frog', 'Жаба') },
  { id: 'leech', kind: 'natural', name: l('Leech', 'П’явка') },
  { id: 'liver', kind: 'natural', name: l('Liver', 'Печінка') },
  { id: 'caddisfly', kind: 'natural', name: l('Caddisfly larva', 'Личинка ручайника') },
  { id: 'fly', kind: 'lure', name: l('Fly', 'Муха') },
  { id: 'spinner', kind: 'lure', name: l('Spinner', 'Обертальна блешня') },
  { id: 'spoon', kind: 'lure', name: l('Spoon', 'Коливальна блешня') },
  { id: 'wobbler', kind: 'lure', name: l('Wobbler', 'Воблер') },
  { id: 'jig', kind: 'lure', name: l('Silicone jig', 'Силіконовий джиг') },
];

const baitById = new Map(baits.map((bait) => [bait.id, bait]));

const baitOptions: Record<FishId, BaitOption[]> = {
  pike: [
    {
      baitId: 'live-bait',
      baseScore: 5,
      seasons: ['spring', 'autumn', 'winter'],
      note: l(
        'Rig it on a single or double hook behind the dorsal fin and cast near reeds or drop-offs.',
        'Насаджуйте на одинарний або подвійний гачок за спинним плавцем і закидайте біля очерету чи бровок.',
      ),
    },
    {
      baitId: 'dead-bait',
      baseScore: 4,
      seasons: ['autumn', 'winter'],
      note: l(
        'Use a fresh roach or smelt on a dead-bait rig and change it every 20–30 minutes.',
        'Використовуйте свіжу плотву чи снеток на жерлиці або донці й міняйте кожні 20–30 хвилин.',
      ),
    },
    {
      baitId: 'frog',
      baseScore: 4,
      seasons: ['summer'],
      note: l(
        'Fish it on the surface among lily pads in the early morning or at dusk.',
        'Проводьте по поверхні серед латаття рано вранці або на сутінках.',
      ),
    },
    {
      baitId: 'jig',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use a 10–15 cm silicone lure on an offset hook with a steady retrieve near the bottom.',
        'Ставте силікон 10–15 см на офсетному гачку й ведіть рівномірно біля дна.',
      ),
    },
    {
      baitId: 'spinner',
      baseScore: 3,
      seasons: ['spring', 'autumn'],
      note: l(
        'Cast parallel to the reeds and retrieve just above the grass.',
        'Закидайте паралельно очерету й ведіть трохи вище трави.',
      ),
    },
  ],
  perch: [
    {
      baitId: 'worm',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Pinch a piece of worm on a small hook; a bunch of 2–3 worms works better for big perch.',
        'Насадіть шматочок черв’яка на дрібний гачок; для великого окуня краще пучок із 2–3 черв’яків.',
      ),
    },
    {
      baitId: 'bloodworm',
      baseScore: 4,
      seasons: ['winter', 'spring'],
      note: l(
        'Put 2–3 bloodworms on a tiny jig or #14–16 hook and play with short pauses.',
        'Насаджуйте 2–3 мотилі на дрібну мормишку або гачок №14–16 і робіть короткі паузи.',
      ),
    },
    {
      baitId: 'maggot',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Fish a light float rig with 1–2 maggots and feed a little crumb to hold the school.',
        'Ловіть легкою поплавковою снастю на 1–2 опариші й підкиньте трохи сухарів, щоб утримати зграю.',
      ),
    },
    {
      baitId: 'spinner',
      baseScore: 4,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a small spinner #0–1 with a slow retrieve near the bank.',
        'Ставте дрібну обертальну блешню №0–1 і ведіть повільно біля берега.',
      ),
    },
    {
      baitId: 'jig',
      baseScore: 3,
      seasons: ['autumn', 'winter'],
      note: l(
        'Try a 3–5 cm silicone lure on a 2–5 g jig head with short twitches.',
        'Спробуйте силікон 3–5 см на джиг-голові 2–5 г із короткими підриваннями.',
      ),
    },
  ],
  zander: [
    {
      baitId: 'jig',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn', 'winter'],
      note: l(
        'Use a 7–12 cm silicone lure on a 10–20 g jig head and retrieve slowly along the bottom edge.',
        'Ставте силікон 7–12 см на джиг-голову 10–20 г й ведіть повільно по бровці.',
      ),
    },
    {
      baitId: 'live-bait',
      baseScore: 5,
      seasons: ['spring', 'autumn', 'winter'],
      note: l(
        'Fish a live roach on a bottom rig at dusk, near deep edges and current.',
        'Ловіть на живця-плотву донною снастю на сутінках біля глибоких бровок і течії.',
      ),
    },
    {
      baitId: 'dead-bait',
      baseScore: 4,
      seasons: ['autumn', 'winter'],
      note: l(
        'Use a fresh narrow fish on a single hook with a sliding sinker.',
        'Використовуйте свіжу вузьку рибку на одинарному гачку з ковзним грузилом.',
      ),
    },
    {
      baitId: 'wobbler',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Cast a 7–11 cm minnow at dusk with a slow, steady retrieve.',
        'Закидайте воблер-мінноу 7–11 см на сутінках із повільною рівномірною проводкою.',
      ),
    },
    {
      baitId: 'worm',
      baseScore: 3,
      seasons: ['spring', 'autumn'],
      note: l(
        'A bunch of worms on a bottom rig works on quiet evenings.',
        'Пучок черв’яків на донці працює тихими вечорами.',
      ),
    },
  ],
  carp: [
    {
      baitId: 'boilies',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a 16–20 mm boilie on a hair rig and bait a few spots with a handful of matching boilies.',
        'Ставте бойл 16–20 мм на волосяну оснастку й пригодіть кілька точок жменею таких самих бойлів.',
      ),
    },
    {
      baitId: 'corn',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Put 2–3 grains on a #6–8 hook; a can of corn also makes a simple baiting mix.',
        'Насаджуйте 2–3 зернини на гачок №6–8; банка кукурудзи також стане простою прикормкою.',
      ),
    },
    {
      baitId: 'pellets',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use a banded pellet on a hair rig and feed a few pellets around the rig.',
        'Використовуйте пелетс на волосяній оснастці й підкиньте кілька пелетсів навколо.',
      ),
    },
    {
      baitId: 'dough',
      baseScore: 4,
      seasons: ['spring', 'summer'],
      note: l(
        'Knead a dense dough that holds on the hair for 20–30 minutes.',
        'Замісіть щільне тісто, яке тримається на волосіні 20–30 хвилин.',
      ),
    },
    {
      baitId: 'worm',
      baseScore: 4,
      seasons: ['spring', 'autumn'],
      note: l(
        'A bunch of 4–5 worms on a large hook is a reliable spring and autumn option.',
        'Пучок із 4–5 черв’яків на великому гачку — надійний варіант навесні й восени.',
      ),
    },
    {
      baitId: 'peas',
      baseScore: 4,
      seasons: ['summer'],
      note: l(
        'Steam peas until soft and put 2–3 peas on a hair rig or a #6 hook.',
        'Розпарте горох до м’якості й насадіть 2–3 горошини на волосяну оснастку чи гачок №6.',
      ),
    },
  ],
  trout: [
    {
      baitId: 'fly',
      baseScore: 5,
      seasons: ['spring', 'summer'],
      note: l(
        'Drift a dry fly or nymph with the current; fish upstream and stay out of sight.',
        'Проводьте суху мушку чи нимфу за течією; ловіть проти течії й не показуйтеся рибі.',
      ),
    },
    {
      baitId: 'spinner',
      baseScore: 4,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a small spinner #00–1 with a thin line and cast upstream.',
        'Ставте дрібну обертальну блешню №00–1 на тонкій волосінні й закидайте проти течії.',
      ),
    },
    {
      baitId: 'worm',
      baseScore: 4,
      seasons: ['spring', 'autumn'],
      note: l(
        'Fish a small bunch of worms on a light float or bottom rig after rain.',
        'Ловіть невеликий пучок черв’яків легкою поплавковою чи донною снастю після дощу.',
      ),
    },
    {
      baitId: 'maggot',
      baseScore: 4,
      seasons: ['winter', 'spring'],
      note: l(
        'Use 1–2 maggots on a #14–16 hook in cold, clear water.',
        'Насаджуйте 1–2 опариші на гачок №14–16 у холодній чистій воді.',
      ),
    },
    {
      baitId: 'wobbler',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Try a small minnow or crankbait in pools and under overhanging banks.',
        'Спробуйте дрібну мінноу або кренк у ямах і під навислими берегами.',
      ),
    },
    {
      baitId: 'bloodworm',
      baseScore: 4,
      seasons: ['winter'],
      note: l(
        'Fish bloodworm on a light winter rig close to the bottom.',
        'Ловіть на мотиля легкою зимовою снастю біля дна.',
      ),
    },
  ],
  catfish: [
    {
      baitId: 'liver',
      baseScore: 5,
      seasons: ['summer', 'autumn'],
      note: l(
        'Put a strip of fresh liver on a large hook and fish the bottom at dusk.',
        'Насадіть смужку свіжої печінки на великий гачок і ловіть з дна на сутінках.',
      ),
    },
    {
      baitId: 'live-bait',
      baseScore: 5,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use a live roach or perch on a strong bottom rig near a deep pool.',
        'Використовуйте живця-плотву чи окуня на міцній донці біля глибокої ями.',
      ),
    },
    {
      baitId: 'dead-bait',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use a fresh fish fillet or a whole small fish on a single hook.',
        'Використовуйте свіже філе чи цілу дрібну рибку на одинарному гачку.',
      ),
    },
    {
      baitId: 'worm',
      baseScore: 4,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'A large bunch of worms on a hook works well in warm, cloudy water.',
        'Великий пучок черв’яків на гачку добре працює в теплій каламутній воді.',
      ),
    },
    {
      baitId: 'frog',
      baseScore: 4,
      seasons: ['summer'],
      note: l(
        'Fish a frog near reeds and lily pads after dark.',
        'Ловіть жабу біля очерету й латаття після темряви.',
      ),
    },
    {
      baitId: 'leech',
      baseScore: 4,
      seasons: ['spring', 'summer'],
      note: l(
        'Rig a leech on a single hook and fish it slowly along the bottom.',
        'Насадіть п’явку на одинарний гачок і ведіть повільно по дну.',
      ),
    },
  ],
  bream: [
    {
      baitId: 'worm',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use 2–3 worms on a #8–10 hook over a groundbait patch.',
        'Насаджуйте 2–3 черв’яки на гачок №8–10 над плямою прикормки.',
      ),
    },
    {
      baitId: 'bloodworm',
      baseScore: 4,
      seasons: ['winter', 'spring'],
      note: l(
        'Put 2–3 bloodworms on a small hook and fish a quiet winter spot with minimal feed.',
        'Насаджуйте 2–3 мотилі на дрібний гачок і ловіть у тихому зимовому місці з мінімумом прикормки.',
      ),
    },
    {
      baitId: 'maggot',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use 2–3 maggots on a feeder rig with a groundbait feeder.',
        'Ставте 2–3 опариші на фідерну оснастку з годівницею.',
      ),
    },
    {
      baitId: 'corn',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Try a grain of corn on a hair rig over pellets and groundbait.',
        'Спробуйте зерно кукурудзи на волосяній оснастці над пелетсом і прикормкою.',
      ),
    },
    {
      baitId: 'dough',
      baseScore: 3,
      seasons: ['spring', 'autumn'],
      note: l(
        'Use a soft dough ball on a float rig in cool water.',
        'Використовуйте м’яку кульку тіста на поплавковій снасті в прохолодній воді.',
      ),
    },
  ],
  crucian: [
    {
      baitId: 'worm',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a piece of worm on a #10 hook near reeds and weed.',
        'Насадіть шматочок черв’яка на гачок №10 біля очерету й водоростей.',
      ),
    },
    {
      baitId: 'bloodworm',
      baseScore: 4,
      seasons: ['winter'],
      note: l(
        'Fish 1–2 bloodworms on a tiny hook in the deepest quiet spot.',
        'Ловіть 1–2 мотилі на дрібний гачок у найглибшому тихому місці.',
      ),
    },
    {
      baitId: 'maggot',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use 1–2 maggots on a light float rig with a little groundbait.',
        'Насаджуйте 1–2 опариші на легку поплавкову снасть із трохи прикормки.',
      ),
    },
    {
      baitId: 'corn',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Put a single corn grain on a small hook; crucians love sweet baits.',
        'Насаджуйте одне зерно кукурудзи на дрібний гачок — карасі люблять солодке.',
      ),
    },
    {
      baitId: 'bread',
      baseScore: 4,
      seasons: ['spring', 'summer'],
      note: l(
        'Pinch a small bread crumb so it stays soft and covers the hook point.',
        'Відщипніть дрібний м’якуш хліба, щоб він залишався м’яким і закривав жало гачка.',
      ),
    },
    {
      baitId: 'dough',
      baseScore: 4,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a pea-sized piece of dough scented with honey or vanilla.',
        'Використовуйте кульку тіста завбільшки з горошину з медом чи ваніллю.',
      ),
    },
  ],
  roach: [
    {
      baitId: 'maggot',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Fish 1–2 maggots on a #14–16 hook with a light float and regular small feeds.',
        'Ловіть на 1–2 опариші гачком №14–16 легкою поплавковою снастю й регулярно підкидайте дрібні порції.',
      ),
    },
    {
      baitId: 'bloodworm',
      baseScore: 4,
      seasons: ['winter', 'spring'],
      note: l(
        'Use one or two bloodworms on a tiny hook in cold water.',
        'Насаджуйте одного-двох мотилів на дрібний гачок у холодній воді.',
      ),
    },
    {
      baitId: 'bread',
      baseScore: 4,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Squeeze a small bread crumb around the hook and feed crumb mixed with water.',
        'Щільно притисніть дрібний м’якуш до гачка; пригодовуйте сухарями, змішаними з водою.',
      ),
    },
    {
      baitId: 'corn',
      baseScore: 4,
      seasons: ['summer'],
      note: l(
        'Try one corn grain on a #12 hook when the fish are larger.',
        'Спробуйте одне зерно кукурудзи на гачок №12, коли риба більша.',
      ),
    },
    {
      baitId: 'caddisfly',
      baseScore: 4,
      seasons: ['winter'],
      note: l(
        'Put a caddisfly larva on a small jig or hook in clear winter water.',
        'Насадіть личинку ручайника на дрібну мормишку чи гачок у прозорій зимовій воді.',
      ),
    },
    {
      baitId: 'dough',
      baseScore: 3,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use a tiny soft dough ball for cautious bites.',
        'Використовуйте крихітну м’яку кульку тіста для обережної поклівки.',
      ),
    },
  ],
  tench: [
    {
      baitId: 'worm',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a bunch of 3–4 worms on a #8 hook near lily pads at dawn.',
        'Насаджуйте пучок із 3–4 черв’яків на гачок №8 біля латаття на світанку.',
      ),
    },
    {
      baitId: 'corn',
      baseScore: 4,
      seasons: ['summer'],
      note: l(
        'Put 2–3 corn grains on a hair rig over a light groundbait patch.',
        'Насаджуйте 2–3 зернини кукурудзи на волосяну оснастку над легкою плямою прикормки.',
      ),
    },
    {
      baitId: 'maggot',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Use 3–4 maggots on a #10 hook; tench picks them up confidently in warm water.',
        'Ставте 3–4 опариші на гачок №10 — у теплій воді лин бере їх упевнено.',
      ),
    },
    {
      baitId: 'dough',
      baseScore: 4,
      seasons: ['spring', 'summer'],
      note: l(
        'Use a fragrant dough ball with honey or garlic on a float rig.',
        'Використовуйте ароматну кульку тіста з медом чи часником на поплавковій снасті.',
      ),
    },
    {
      baitId: 'barley',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Steam pearl barley and put 3–4 grains on a hook over a light feed.',
        'Розпарте перловку й насадіть 3–4 зернини на гачок над легкою прикормкою.',
      ),
    },
    {
      baitId: 'bread',
      baseScore: 3,
      seasons: ['summer'],
      note: l(
        'Press a piece of bread crumb around a #10 hook near weed.',
        'Щільно насадіть шматочок хлібного м’якуша на гачок №10 біля водоростей.',
      ),
    },
  ],
  chub: [
    {
      baitId: 'wobbler',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Cast a small minnow under overhanging branches and retrieve against the current.',
        'Закидайте дрібну мінноу під навислі гілки й ведіть проти течії.',
      ),
    },
    {
      baitId: 'spinner',
      baseScore: 4,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a small spinner in riffles and at the edge of the current.',
        'Використовуйте дрібну обертальну блешню на перекатах і межі течії.',
      ),
    },
    {
      baitId: 'bread',
      baseScore: 4,
      seasons: ['spring', 'summer'],
      note: l(
        'Free-line a bread crust or crumb with the current — no weight needed.',
        'Пустіть м’якуш або скоринку хліба за течією без грузила.',
      ),
    },
    {
      baitId: 'maggot',
      baseScore: 4,
      seasons: ['spring', 'autumn'],
      note: l(
        'Fish 2–3 maggots on a light float rig along the current seam.',
        'Ловіть на 2–3 опариші легкою поплавковою снастю вздовж межі течії.',
      ),
    },
    {
      baitId: 'worm',
      baseScore: 4,
      seasons: ['spring', 'autumn'],
      note: l(
        'Roll a worm bunch along the bottom of a shallow run.',
        'Проводьте пучок черв’яків по дну неглибокої струмини.',
      ),
    },
    {
      baitId: 'fly',
      baseScore: 4,
      seasons: ['summer'],
      note: l(
        'Try a dry fly or small beetle imitation at dusk in clear water.',
        'Спробуйте суху мушку чи імітацію жука на сутінках у прозорій воді.',
      ),
    },
  ],
  asp: [
    {
      baitId: 'wobbler',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Cast a narrow minnow far across the current and retrieve quickly at the surface.',
        'Закидайте вузьку мінноу далеко впоперек течії й ведіть швидко біля поверхні.',
      ),
    },
    {
      baitId: 'spinner',
      baseScore: 5,
      seasons: ['spring', 'summer', 'autumn'],
      note: l(
        'Use a fast spinner with a bright blade in open water at dawn or dusk.',
        'Ставте швидкісну обертальну блешню з яскравим пелюсткою на відкритій воді на світанку чи сутінках.',
      ),
    },
    {
      baitId: 'live-bait',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Fish a small live bleak or roach under a float in the current.',
        'Ловіть дрібного живця-уклейку чи плотву під поплавцем на течії.',
      ),
    },
    {
      baitId: 'jig',
      baseScore: 4,
      seasons: ['summer', 'autumn'],
      note: l(
        'Try a slim silicone lure on a light jig head with a fast retrieve.',
        'Спробуйте вузький силікон на легкій джиг-голові зі швидкою проводкою.',
      ),
    },
    {
      baitId: 'fly',
      baseScore: 4,
      seasons: ['summer'],
      note: l(
        'Use a streamer or large dry fly during an evening hatch.',
        'Використовуйте стример або велику суху мушку під вечірній виліт комах.',
      ),
    },
    {
      baitId: 'dead-bait',
      baseScore: 3,
      seasons: ['autumn'],
      note: l(
        'A small dead fish on a bottom rig can take a careless asp in autumn.',
        'Дрібна мертва рибка на донці іноді бере жереха восени.',
      ),
    },
  ],
  burbot: [
    {
      baitId: 'dead-bait',
      baseScore: 5,
      seasons: ['autumn', 'winter'],
      note: l(
        'Fish a fresh piece of fish on a bottom rig at night, close to a deep edge.',
        'Ловіть свіжий шматочок риби на донці вночі біля глибокої бровки.',
      ),
    },
    {
      baitId: 'live-bait',
      baseScore: 5,
      seasons: ['autumn', 'winter'],
      note: l(
        'Use a small live fish on a bottom rig and wait for a confident bite.',
        'Використовуйте дрібного живця на донці й чекайте впевненої поклівки.',
      ),
    },
    {
      baitId: 'worm',
      baseScore: 4,
      seasons: ['spring', 'autumn', 'winter'],
      note: l(
        'A bunch of worms on a single hook is a simple night bait.',
        'Пучок черв’яків на одинарному гачку — проста нічна наживка.',
      ),
    },
    {
      baitId: 'jig',
      baseScore: 4,
      seasons: ['winter'],
      note: l(
        'Fish a jig with a piece of fish or worm in deep winter water.',
        'Ловіть джигом зі шматочком риби чи черв’яком у глибокій зимовій воді.',
      ),
    },
    {
      baitId: 'liver',
      baseScore: 4,
      seasons: ['winter'],
      note: l(
        'Use a strip of liver on a bottom rig in cold water.',
        'Насадіть смужку печінки на донну снасть у холодній воді.',
      ),
    },
    {
      baitId: 'leech',
      baseScore: 3,
      seasons: ['autumn'],
      note: l(
        'Try a leech on a bottom rig on mild autumn nights.',
        'Спробуйте п’явку на донці в теплі осінні ночі.',
      ),
    },
  ],
};

export const baitFishTips: Record<FishId, Localized> = {
  pike: l(
    'Pike follows bright lures and live bait near cover; always use a steel or tough fluorocarbon leader.',
    'Щука виходить на яскраві приманки й живця біля укриттів; завжди ставте сталевий або міцний флюорокарбоновий повідець.',
  ),
  perch: l(
    'Perch gathers in small schools — find one and fish the spot thoroughly with short pauses.',
    'Окунь тримається невеликими зграями — знайдіть одну й ретельно обловіть місце з короткими паузами.',
  ),
  zander: l(
    'Zander prefers low light and deep edges; slow retrieves and pauses work better than fast ones.',
    'Судак любить сутінки та глибокі бровки; повільна проводка з паузами працює краще за швидку.',
  ),
  carp: l(
    'Carp are careful and strong: use a hair rig, a quiet spot and a few freebies around the bait.',
    'Короп обережний і сильний: використовуйте волосяну оснастку, тиху точку й кілька вільних принадь навколо.',
  ),
  trout: l(
    'Trout see well in clear water — stay low, use light tackle and release fish gently.',
    'Форель добре бачить у прозорій воді — не виглядайте над водою, використовуйте легкі снасті й дбайливо відпускайте рибу.',
  ),
  catfish: l(
    'Catfish hunt at night in deep pools; a strong line and a fresh, smelly bait are key.',
    'Сом полює вночі в глибоких ямах; міцна волосінь і свіжа пахуча наживка — головне.',
  ),
  bream: l(
    'Bream approaches cautiously — feed the spot first and keep the bait still on the bottom.',
    'Лящ підходить обережно — спершу пригодіть точку й тримайте наживку нерухомо на дні.',
  ),
  crucian: l(
    'Crucian likes warm, quiet backwaters and sweet baits; a small hook and light float are enough.',
    'Карась любить теплі тихі затоки й солодкі наживки; дрібного гачка та легкого поплавка достатньо.',
  ),
  roach: l(
    'Roach responds well to frequent small feeds and a light rig; bites can be very fast.',
    'Плотва добре реагує на часті дрібні підгодовування й легку снасть; поклівки бувають дуже швидкими.',
  ),
  tench: l(
    'Tench comes to the margins at dawn; look for bubbles and fish near lily pads.',
    'Лин виходить до берега на світанку; шукайте бульбашки й ловіть біля латаття.',
  ),
  chub: l(
    'Chub is cautious near the surface — approach from behind cover and cast upstream.',
    'Головень обережний біля поверхні — підходьте з-за укриття й закидайте проти течії.',
  ),
  asp: l(
    'Asp strikes in short bursts at dawn and dusk — be ready to cast into the commotion.',
    'Жерех б’є короткими серіями на світанку й сутінках — будьте готові закинути в місце бою.',
  ),
  burbot: l(
    'Burbot is most active at night in cold water; fish slowly and be patient.',
    'Минь найактивніший уночі в холодній воді; ловіть повільно й наберіться терпіння.',
  ),
};

export const baitSeasonTips: Record<BaitSeason, Localized> = {
  spring: l(
    'After spawning, fish move to the shallows — start with smaller baits and watch for spawning bans.',
    'Після нересту риба виходить на мілину — починайте з дрібніших наживок і пам’ятайте про нерестові заборони.',
  ),
  summer: l(
    'Feed little but often and keep baits fresh in the heat; at dawn and dusk fish come closer to the bank.',
    'У спеку годуйте потроху, але часто, і тримайте наживку свіжою; на світанку й сутінках риба підходить ближче до берега.',
  ),
  autumn: l(
    'Cooling water makes fish feed actively — increase portions and try more nutritious baits.',
    'У прохолодній воді риба годується активніше — збільшуйте порції та пробуйте поживніші наживки.',
  ),
  winter: l(
    'Fish bite more cautiously in cold water: reduce the bait size, lengthen pauses, and use bloodworm or small jigs.',
    'У холодній воді риба клює обережніше: зменшуйте наживку, робіть довші паузи й використовуйте мотиля або дрібні мормишки.',
  ),
};

export function getBaitRecommendations(fishId: FishId, season: BaitSeason): BaitRecommendation[] {
  const options = baitOptions[fishId] ?? baitOptions.pike;
  return options
    .map((option) => ({
      bait: baitById.get(option.baitId) ?? baits[0],
      score: option.baseScore + (option.seasons.includes(season) ? 2 : 0),
      note: option.note,
    }))
    .sort((a, b) => b.score - a.score);
}

export function seasonForMonth(monthIndex: number): BaitSeason {
  if (monthIndex === 11 || monthIndex <= 1) return 'winter';
  if (monthIndex <= 4) return 'spring';
  if (monthIndex <= 7) return 'summer';
  return 'autumn';
}
