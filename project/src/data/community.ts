import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import type { LanguageCode } from '@/data/translations';

/** Community content is stored in both UI languages so seeded data never leaks another language into an English page. */
export type LocalizedText = { en: string; uk: string };

export type CommunityAngler = {
  id: string;
  name: LocalizedText;
  region: LocalizedText;
  bio: LocalizedText;
  /** Favourite fish shown on the angler card. */
  fishId: FishId;
  followersBase: number;
  colors: [string, string];
};

export type CommunityCatch = {
  id: string;
  anglerId: string;
  waterId: string;
  fishId: FishId;
  weight?: number;
  length?: number;
  photo?: string;
  caption: LocalizedText;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  createdAt: number;
  likesBase: number;
  /** Seed votes already counted in the weekly best-catch contest. */
  seedVotes?: number;
  /** True when the catch takes part in the weekly best-catch vote. */
  featured?: boolean;
  /** True for catches shared on this device. */
  user?: boolean;
};

export type CommunityStory = {
  id: string;
  anglerId: string;
  waterId: string;
  photo: string;
  caption: LocalizedText;
  createdAt: number;
  user?: boolean;
};

export type CommunityTeamEmblem = 'waves' | 'fish' | 'anchor' | 'trophy';

export type CommunityTeam = {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  region: LocalizedText;
  captainId: string;
  memberIds: string[];
  emblem: CommunityTeamEmblem;
  points: number;
  createdAt: number;
  user?: boolean;
};

export type CommunityChallengeMetric = 'catch' | 'story' | 'vote' | 'follow' | 'team' | 'message';
export type CommunityChallengeIcon = 'map' | 'camera' | 'vote' | 'follow' | 'team' | 'message';

export type CommunityChallenge = {
  id: string;
  metric: CommunityChallengeMetric;
  icon: CommunityChallengeIcon;
  target: number;
  title: LocalizedText;
  description: LocalizedText;
  reward: LocalizedText;
};

export type CommunityMessage = {
  id: string;
  from: 'me' | 'them';
  text: string;
  createdAt: number;
};

export type SeedMessage = {
  id: string;
  text: LocalizedText;
  minutesAgo: number;
};

export type CommunityState = {
  version: 1;
  weekKey: string;
  sharedCatches: CommunityCatch[];
  likedCatchIds: string[];
  followedAnglerIds: string[];
  stories: CommunityStory[];
  viewedStoryIds: string[];
  joinedChallenges: string[];
  challengeProgress: Record<string, number>;
  customTeams: CommunityTeam[];
  joinedTeamIds: string[];
  votes: Record<string, string>;
  messages: Record<string, CommunityMessage[]>;
};

export const COMMUNITY_STORAGE_KEY = 'hookline-community';
export const COMMUNITY_STATE_VERSION = 1;

const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

/** Stock photos available when a user wants to try the sharing flow without uploading a file. */
export const communityDemoPhotos: string[] = [
  pexels(17213802),
  pexels(13615163),
  pexels(5537773),
  pexels(8878986),
  pexels(11250845),
  pexels(7805770),
];

export const seedAnglers: CommunityAngler[] = [
  {
    id: 'andrii-k',
    name: { en: 'Andrii Koval', uk: 'Андрій Коваль' },
    region: { en: 'Kyiv region', uk: 'Київська область' },
    bio: {
      en: 'Spinning angler chasing pike and zander on the Kyiv Reservoir. Shares spots, lures and honest blank-trip reports.',
      uk: 'Спінінгіст, полює на щуку й судака на Київському водосховищі. Ділиться точками, приманками й чесними звітами про порожні виїзди.',
    },
    fishId: 'pike',
    followersBase: 348,
    colors: ['#0f766e', '#5eead4'],
  },
  {
    id: 'olena-m',
    name: { en: 'Olena Moroz', uk: 'Олена Мороз' },
    region: { en: 'Volyn region', uk: 'Волинська область' },
    bio: {
      en: 'Float and feeder angler on Lake Svityaz: carp, bream and slow mornings without a hurry.',
      uk: 'Поплавок і фідер на Світязі: короп, лящ і тихі ранки без поспіху.',
    },
    fishId: 'carp',
    followersBase: 512,
    colors: ['#1d4ed8', '#7dd3fc'],
  },
  {
    id: 'taras-b',
    name: { en: 'Taras Bondar', uk: 'Тарас Бондар' },
    region: { en: 'Vinnytsia region', uk: 'Вінницька область' },
    bio: {
      en: 'Carp and catfish on the Southern Bug. Loves night sessions and big baits.',
      uk: 'Короп і сом на Південному Бузі. Люблю нічні виїзди та великі насадки.',
    },
    fishId: 'catfish',
    followersBase: 289,
    colors: ['#b45309', '#fbbf24'],
  },
  {
    id: 'oksana-r',
    name: { en: 'Oksana Rudenko', uk: 'Оксана Руденко' },
    region: { en: 'Poltava region', uk: 'Полтавська область' },
    bio: {
      en: 'Light spinning and float fishing: perch, roach and first solo trips to the water.',
      uk: 'Легкий спінінг і поплавок: окунь, плотва й перші самостійні виїзди на воду.',
    },
    fishId: 'perch',
    followersBase: 421,
    colors: ['#7e22ce', '#e879f9'],
  },
  {
    id: 'maksym-l',
    name: { en: 'Maksym Levchenko', uk: 'Максим Левченко' },
    region: { en: 'Dnipro region', uk: 'Дніпропетровська область' },
    bio: {
      en: 'Zander on the Dnipro, jigging and evening runs to the river edges.',
      uk: 'Судак на Дніпрі, джиг і вечірні виходи на бровки.',
    },
    fishId: 'zander',
    followersBase: 634,
    colors: ['#4338ca', '#818cf8'],
  },
  {
    id: 'nazar-p',
    name: { en: 'Nazar Petryshyn', uk: 'Назар Петришин' },
    region: { en: 'Ternopil region', uk: 'Тернопільська область' },
    bio: {
      en: 'Mountain rivers and the Dnister: trout, chub and light lures.',
      uk: 'Гірські річки та Дністер: форель, головень і легкі приманки.',
    },
    fishId: 'trout',
    followersBase: 198,
    colors: ['#15803d', '#86efac'],
  },
];

export const seedAnglerIds = seedAnglers.map((angler) => angler.id);

const knownFishIds = new Set<string>(fishIds);
const seedAnglerIdSet = new Set(seedAnglerIds);

const DAY_MS = 24 * 60 * 60 * 1000;
const MODULE_NOW = Date.now();

function localIsoDate(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function isoDaysAgo(days: number): string {
  const date = new Date(MODULE_NOW - days * DAY_MS);
  return localIsoDate(date);
}

function seedCreatedAt(daysAgo: number, hoursAgo = 0): number {
  return MODULE_NOW - daysAgo * DAY_MS - hoursAgo * 60 * 60 * 1000;
}

/* ---------- Weekly helpers ---------- */

/** Monday 00:00 of the week containing `date` (local time). */
export function getCommunityWeekStart(date: Date = new Date()): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offsetFromMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - offsetFromMonday);
  return start;
}

export type CommunityWeek = { key: string; start: string; end: string; startDate: string; endDate: string };

/** Stable week key plus ISO start/end dates; tasks and votes reset when the key changes. */
export function getCommunityWeek(date: Date = new Date()): CommunityWeek {
  const startDate = getCommunityWeekStart(date);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);
  const start = localIsoDate(startDate);
  return { key: start, start, end: localIsoDate(endDate), startDate: start, endDate: localIsoDate(endDate) };
}

export function localizeText(text: LocalizedText, language: LanguageCode): string {
  return language === 'uk' ? text.uk || text.en : text.en || text.uk;
}

/* ---------- Seed catches ---------- */

export const seedCatches: CommunityCatch[] = [
  {
    id: 'catch-andrii-pike',
    anglerId: 'andrii-k',
    waterId: 'kyiv-reservoir',
    fishId: 'pike',
    weight: 4.2,
    length: 82,
    photo: pexels(17213802),
    caption: {
      en: 'Morning shift on the reservoir: she took the minnow right at the reed edge. 4.2 kg and a fight I will remember.',
      uk: 'Ранкова зміна на водосховищі: взяла мінноу біля самого очерету. 4,2 кг і боротьба, яку запам’ятаю.',
    },
    date: isoDaysAgo(0),
    createdAt: seedCreatedAt(0, 3),
    likesBase: 47,
    seedVotes: 34,
    featured: true,
  },
  {
    id: 'catch-olena-perch',
    anglerId: 'olena-m',
    waterId: 'lake-svityaz',
    fishId: 'perch',
    weight: 0.62,
    length: 31,
    photo: pexels(13615163),
    caption: {
      en: 'Clear water, a light float and a greedy perch before the wind picked up.',
      uk: 'Чиста вода, легкий поплавок і жадібний окунь ще до того, як піднявся вітер.',
    },
    date: isoDaysAgo(0),
    createdAt: seedCreatedAt(0, 1),
    likesBase: 31,
  },
  {
    id: 'catch-taras-carp',
    anglerId: 'taras-b',
    waterId: 'southern-bug',
    fishId: 'carp',
    weight: 7.8,
    length: 74,
    photo: pexels(5537773),
    caption: {
      en: 'Night feeder session on the Southern Bug — corn and patience brought this 7.8 kg mirror carp.',
      uk: 'Нічна фідерна сесія на Південному Бузі — кукурудза й терпіння принесли цього дзеркального коропа на 7,8 кг.',
    },
    date: isoDaysAgo(2),
    createdAt: seedCreatedAt(2, 4),
    likesBase: 63,
    seedVotes: 41,
    featured: true,
  },
  {
    id: 'catch-maksym-zander',
    anglerId: 'maksym-l',
    waterId: 'dnipro-rzhyshchiv',
    fishId: 'zander',
    weight: 2.4,
    length: 62,
    photo: pexels(8878986),
    caption: {
      en: 'Last light below Rzhyshchiv: a slow jig lift and a solid zander hit.',
      uk: 'Останнє світло під Ржищевом: повільна підривка джига й упевнена поклівка судака.',
    },
    date: isoDaysAgo(0),
    createdAt: seedCreatedAt(0, 5),
    likesBase: 52,
    seedVotes: 39,
    featured: true,
  },
  {
    id: 'catch-nazar-trout',
    anglerId: 'nazar-p',
    waterId: 'dnister-zalishchyky',
    fishId: 'trout',
    weight: 1.3,
    length: 48,
    photo: pexels(11250845),
    caption: {
      en: 'Cold morning in the canyon. The trout took a small spinner in the current seam.',
      uk: 'Холодний ранок у каньйоні. Форель взяла маленьку блешню на межі течій.',
    },
    date: isoDaysAgo(3),
    createdAt: seedCreatedAt(3, 2),
    likesBase: 28,
    seedVotes: 22,
    featured: true,
  },
  {
    id: 'catch-oksana-perch',
    anglerId: 'oksana-r',
    waterId: 'kaniv-reservoir',
    fishId: 'perch',
    weight: 0.48,
    length: 27,
    photo: pexels(12796774),
    caption: {
      en: 'A short after-work trip: perch were active near the dam and this one was the biggest.',
      uk: 'Короткий виїзд після роботи: окунь був активний біля дамби, і цей виявився найбільшим.',
    },
    date: isoDaysAgo(1),
    createdAt: seedCreatedAt(1, 6),
    likesBase: 22,
  },
  {
    id: 'catch-andrii-zander',
    anglerId: 'andrii-k',
    waterId: 'kaniv-reservoir',
    fishId: 'zander',
    weight: 3.1,
    length: 68,
    photo: pexels(37477174),
    caption: {
      en: 'Found the edge at 6 metres and got a zander on the first pass. Released after a quick photo.',
      uk: 'Знайшов бровку на 6 метрах і взяв судака з першого проходу. Відпустив після швидкого фото.',
    },
    date: isoDaysAgo(4),
    createdAt: seedCreatedAt(4, 1),
    likesBase: 44,
  },
  {
    id: 'catch-olena-carp',
    anglerId: 'olena-m',
    waterId: 'lake-svityaz',
    fishId: 'carp',
    weight: 5.6,
    length: 66,
    photo: pexels(5538270),
    caption: {
      en: 'Warm shallows, a method feeder and a beautiful common carp to finish the day.',
      uk: 'Тепле мілководдя, методний фідер і красивий короп на завершення дня.',
    },
    date: isoDaysAgo(5),
    createdAt: seedCreatedAt(5, 3),
    likesBase: 36,
    seedVotes: 27,
    featured: true,
  },
  {
    id: 'catch-maksym-pike',
    anglerId: 'maksym-l',
    waterId: 'kremenchuk-reservoir',
    fishId: 'pike',
    weight: 5.2,
    length: 88,
    photo: pexels(7805770),
    caption: {
      en: 'Windy but worth it: a 5.2 kg pike came from the sheltered side of the reed island.',
      uk: 'Вітряно, але воно того варте: щука на 5,2 кг вийшла із затіненої сторони очеретяного острова.',
    },
    date: isoDaysAgo(2),
    createdAt: seedCreatedAt(2, 7),
    likesBase: 39,
  },
  {
    id: 'catch-taras-catfish',
    anglerId: 'taras-b',
    waterId: 'southern-bug',
    fishId: 'catfish',
    weight: 12.4,
    length: 118,
    photo: pexels(5538276),
    caption: {
      en: 'The quiver tip bent at midnight. 12.4 kg of Southern Bug catfish — my best night session this year.',
      uk: 'Вершинка зігнулася опівночі. Сом із Південного Бугу на 12,4 кг — моя найкраща нічна сесія цього року.',
    },
    date: isoDaysAgo(6),
    createdAt: seedCreatedAt(6, 2),
    likesBase: 58,
  },
];

/* ---------- Seed stories ---------- */

function story(
  id: string,
  anglerId: string,
  waterId: string,
  photoId: number,
  hoursAgo: number,
  en: string,
  uk: string,
): CommunityStory {
  return {
    id,
    anglerId,
    waterId,
    photo: pexels(photoId),
    caption: { en, uk },
    createdAt: MODULE_NOW - hoursAgo * 60 * 60 * 1000,
  };
}

export const seedStories: CommunityStory[] = [
  story(
    'story-andrii-1',
    'andrii-k',
    'kyiv-reservoir',
    17213802,
    1,
    'First light over the reservoir. The reeds were alive before the wind arrived.',
    'Перше світло над водосховищем. Очерет ожив ще до вітру.',
  ),
  story(
    'story-maksym-1',
    'maksym-l',
    'dnipro-rzhyshchiv',
    8878986,
    2,
    'A quiet stretch below Rzhyshchiv — one cast, one chance at last light.',
    'Тиха ділянка під Ржищевом — один закид, один шанс на останньому світлі.',
  ),
  story(
    'story-olena-1',
    'olena-m',
    'lake-svityaz',
    5538270,
    3,
    'Svityaz at dawn: glass water and not a single boat on the horizon.',
    'Світязь на світанку: вода як скло й жодного човна на горизонті.',
  ),
  story(
    'story-taras-1',
    'taras-b',
    'southern-bug',
    5537773,
    5,
    'Golden hour on the Southern Bug. The feeder rod never stopped twitching.',
    'Золота година на Південному Бузі. Фідерне вудилище не переставало здригатися.',
  ),
  story(
    'story-nazar-1',
    'nazar-p',
    'dnister-zalishchyky',
    11250845,
    7,
    'Clear, cold water in the Dnister canyon. A small spinner did the job.',
    'Чиста холодна вода в каньйоні Дністра. Маленька блешня зробила свою справу.',
  ),
  story(
    'story-andrii-2',
    'andrii-k',
    'kaniv-reservoir',
    37477174,
    20,
    'Evening zander hunt on the Kaniv Reservoir. Released to fight another day.',
    'Вечірнє полювання на судака на Канівському водосховищі. Відпустив, щоб жив далі.',
  ),
  story(
    'story-maksym-2',
    'maksym-l',
    'kremenchuk-reservoir',
    7805770,
    22,
    'The lee side of the reed island paid off when the wind pushed everyone else home.',
    'Затишна сторона очеретяного острова віддячила, коли вітер погнав усіх додому.',
  ),
  story(
    'story-olena-2',
    'olena-m',
    'lake-svityaz',
    5538273,
    26,
    'Carp on the method feeder just before lunch. A proper Svityaz fish.',
    'Короп на методний фідер просто перед обідом. Справжня світязька риба.',
  ),
  story(
    'story-taras-2',
    'taras-b',
    'southern-bug',
    5538276,
    30,
    'Night shift on the bank: lanterns, thermos and a bite at midnight.',
    'Нічна зміна на березі: ліхтарі, термос і поклівка опівночі.',
  ),
];

/* ---------- Weekly challenges ---------- */

export const communityChallenges: CommunityChallenge[] = [
  {
    id: 'weekly-catches',
    metric: 'catch',
    icon: 'map',
    target: 2,
    title: { en: 'Catch map reporter', uk: 'Репортер мапи уловів' },
    description: {
      en: 'Share 2 catches on the catch map so other anglers can see where the fish are biting.',
      uk: 'Поділіться 2 уловами на мапі, щоб інші рибалки бачили, де клює риба.',
    },
    reward: { en: 'Map Reporter badge', uk: 'Значок «Репортер мапи»' },
  },
  {
    id: 'weekly-stories',
    metric: 'story',
    icon: 'camera',
    target: 2,
    title: { en: 'Water storyteller', uk: 'Оповідач води' },
    description: {
      en: 'Publish 2 photo stories from your fishing trips.',
      uk: 'Опублікуйте 2 фотоісторії зі своїх рибальських виїздів.',
    },
    reward: { en: 'Storyteller badge', uk: 'Значок «Оповідач води»' },
  },
  {
    id: 'weekly-vote',
    metric: 'vote',
    icon: 'vote',
    target: 1,
    title: { en: 'Voice of the week', uk: 'Голос тижня' },
    description: {
      en: 'Cast your vote for the best catch of the week.',
      uk: 'Віддайте голос за найкращий улов тижня.',
    },
    reward: { en: 'Voter badge', uk: 'Значок «Голос тижня»' },
  },
  {
    id: 'weekly-follow',
    metric: 'follow',
    icon: 'follow',
    target: 2,
    title: { en: 'Angler’s circle', uk: 'Коло рибалок' },
    description: {
      en: 'Follow 2 anglers whose posts you want to keep up with.',
      uk: 'Підпишіться на 2 рибалок, за чиїми публікаціями хочете стежити.',
    },
    reward: { en: 'Community badge', uk: 'Значок «Спільнота»' },
  },
  {
    id: 'weekly-team',
    metric: 'team',
    icon: 'team',
    target: 1,
    title: { en: 'Team spirit', uk: 'Командний дух' },
    description: {
      en: 'Join an angler team or create your own club.',
      uk: 'Приєднайтеся до команди рибалок або створіть власний клуб.',
    },
    reward: { en: 'Team player badge', uk: 'Значок «Командний гравець»' },
  },
  {
    id: 'weekly-message',
    metric: 'message',
    icon: 'message',
    target: 1,
    title: { en: 'First mate', uk: 'На зв’язку' },
    description: {
      en: 'Send a private message to another angler.',
      uk: 'Надішліть приватне повідомлення іншому рибалці.',
    },
    reward: { en: 'Good mate badge', uk: 'Значок «Надійний напарник»' },
  },
];

/* ---------- Seed messages ---------- */

export const seedMessages: Record<string, SeedMessage[]> = {
  'andrii-k': [
    {
      id: 'seed-msg-andrii-1',
      text: {
        en: 'Hi! Good to see you in the community. I mostly fish the Kyiv Reservoir — ask if you need a tip for pike.',
        uk: 'Привіт! Радий бачити тебе в спільноті. Я здебільшого ловлю на Київському водосховищі — питай, якщо потрібна порада щодо щуки.',
      },
      minutesAgo: 180,
    },
    {
      id: 'seed-msg-andrii-2',
      text: {
        en: 'Share your catch on the map and I will follow your posts. Tight lines!',
        uk: 'Поділися уловом на мапі, і я стежитиму за твоїми публікаціями. Ні хвоста, ні луски!',
      },
      minutesAgo: 174,
    },
  ],
  'olena-m': [
    {
      id: 'seed-msg-olena-1',
      text: {
        en: 'Welcome to the community! If you ever plan a quiet morning on Lake Svityaz, message me — I will share a few float spots.',
        uk: 'Вітаю в спільноті! Якщо плануєш тихий ранок на Світязі — напиши, підкажу кілька поплавкових точок.',
      },
      minutesAgo: 1440,
    },
  ],
  'maksym-l': [
    {
      id: 'seed-msg-maksym-1',
      text: {
        en: 'Saw your profile — glad you joined us. Jigging for zander on the Dnipro is my thing, ask away.',
        uk: 'Побачив твій профіль — добре, що ти з нами. Джиг на судака на Дніпрі — моя тема, питай.',
      },
      minutesAgo: 2880,
    },
  ],
};

export function getSeedConversationMessages(anglerId: string, language: LanguageCode): CommunityMessage[] {
  return (seedMessages[anglerId] ?? []).map((message) => ({
    id: message.id,
    from: 'them',
    text: localizeText(message.text, language),
    createdAt: MODULE_NOW - message.minutesAgo * 60_000,
  }));
}

/* ---------- Seed teams ---------- */

export const seedTeams: CommunityTeam[] = [
  {
    id: 'team-neon-fin',
    name: { en: 'Neon Fins', uk: 'Неонові плавці' },
    description: {
      en: 'Kyiv spinning crew: pike, zander and weekend trips to the reservoirs. Beginners welcome.',
      uk: 'Київська спінінгова команда: щука, судак і виїзди на водосховища у вихідні. Новачкам завжди раді.',
    },
    region: { en: 'Kyiv', uk: 'Київ' },
    captainId: 'andrii-k',
    memberIds: ['andrii-k', 'olena-m', 'oksana-r'],
    emblem: 'waves',
    points: 1280,
    createdAt: seedCreatedAt(40),
  },
  {
    id: 'team-svityaz',
    name: { en: 'Svityaz Keepers', uk: 'Хранителі Світязя' },
    description: {
      en: 'Calm-water club for float and feeder anglers. We share groundbait recipes and clean the bank after trips.',
      uk: 'Клуб спокійної води для поплавка й фідера. Ділимося рецептами прикормки та прибираємо берег після виїздів.',
    },
    region: { en: 'Volyn region', uk: 'Волинська область' },
    captainId: 'olena-m',
    memberIds: ['olena-m', 'nazar-p'],
    emblem: 'fish',
    points: 960,
    createdAt: seedCreatedAt(35),
  },
  {
    id: 'team-bug-carp',
    name: { en: 'Bug Carp Club', uk: 'Короповий клуб Бугу' },
    description: {
      en: 'Night sessions on the Southern Bug: carp, catfish and strong tea from a thermos.',
      uk: 'Нічні сесії на Південному Бузі: короп, сом і міцний чай із термоса.',
    },
    region: { en: 'Vinnytsia', uk: 'Вінниця' },
    captainId: 'taras-b',
    memberIds: ['taras-b', 'maksym-l'],
    emblem: 'anchor',
    points: 1140,
    createdAt: seedCreatedAt(28),
  },
  {
    id: 'team-dnister-spin',
    name: { en: 'Dnister Spinning', uk: 'Дністер Спінінг' },
    description: {
      en: 'Light lures, clear rivers and trout mornings in the Dnister canyon.',
      uk: 'Легкі приманки, чисті річки й форелеві ранки в каньйоні Дністра.',
    },
    region: { en: 'Ternopil region', uk: 'Тернопільська область' },
    captainId: 'nazar-p',
    memberIds: ['nazar-p', 'andrii-k'],
    emblem: 'trophy',
    points: 870,
    createdAt: seedCreatedAt(22),
  },
];

/* ---------- Persisted state ---------- */

export function emptyCommunityState(weekKey: string = getCommunityWeek().key): CommunityState {
  return {
    version: COMMUNITY_STATE_VERSION,
    weekKey,
    sharedCatches: [],
    likedCatchIds: [],
    followedAnglerIds: [],
    stories: [],
    viewedStoryIds: [],
    joinedChallenges: [],
    challengeProgress: {},
    customTeams: [],
    joinedTeamIds: [],
    votes: {},
    messages: {},
  };
}

/** Current week's activity count for a challenge metric (used when joining a challenge mid-week). */
export function getCommunityMetricCount(state: CommunityState, metric: CommunityChallengeMetric): number {
  switch (metric) {
    case 'catch':
      return state.sharedCatches.length;
    case 'story':
      return state.stories.length;
    case 'vote':
      return Object.keys(state.votes).length > 0 ? 1 : 0;
    case 'follow':
      return state.followedAnglerIds.length;
    case 'team':
      return state.joinedTeamIds.length;
    case 'message':
      return Object.values(state.messages).some((list) => list.some((message) => message.from === 'me')) ? 1 : 0;
  }
}

export function applyChallengeProgress(
  state: CommunityState,
  metric: CommunityChallengeMetric,
  amount = 1,
): CommunityState {
  let changed = false;
  const nextProgress = { ...state.challengeProgress };
  for (const challenge of communityChallenges) {
    if (challenge.metric !== metric) continue;
    if (!state.joinedChallenges.includes(challenge.id)) continue;
    const current = nextProgress[challenge.id] ?? 0;
    if (current >= challenge.target) continue;
    nextProgress[challenge.id] = Math.min(challenge.target, current + amount);
    changed = true;
  }
  return changed ? { ...state, challengeProgress: nextProgress } : state;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function parseLocalized(value: unknown): LocalizedText | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? { en: trimmed, uk: trimmed } : null;
  }
  if (!isRecord(value)) return null;
  const en = typeof value.en === 'string' ? value.en.trim() : '';
  const uk = typeof value.uk === 'string' ? value.uk.trim() : '';
  if (!en && !uk) return null;
  return { en: en || uk, uk: uk || en };
}

function parsePositiveNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined;
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string' && item.length > 0)));
}

function parseNumberRecord(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const result: Record<string, number> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'number' && Number.isFinite(entry) && entry >= 0) result[key] = entry;
  }
  return result;
}

function parseStringRecord(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string' && entry) result[key] = entry;
  }
  return result;
}

function parsePhoto(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  if (value.startsWith('data:image/') || value.startsWith('https://') || value.startsWith('http://')) return value;
  return undefined;
}

function parseSharedCatch(value: unknown): CommunityCatch | null {
  if (!isRecord(value)) return null;
  const id = typeof value.id === 'string' ? value.id : '';
  const anglerId = typeof value.anglerId === 'string' ? value.anglerId : '';
  const waterId = typeof value.waterId === 'string' ? value.waterId : '';
  const fishId = typeof value.fishId === 'string' && knownFishIds.has(value.fishId) ? (value.fishId as FishId) : null;
  const caption = parseLocalized(value.caption) ?? { en: '', uk: '' };
  const date = typeof value.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.date) ? value.date : '';
  const createdAt = typeof value.createdAt === 'number' && Number.isFinite(value.createdAt) ? value.createdAt : 0;
  if (!id || !anglerId || !waterId || !fishId || !date) return null;
  return {
    id,
    anglerId,
    waterId,
    fishId,
    weight: parsePositiveNumber(value.weight),
    length: parsePositiveNumber(value.length),
    photo: parsePhoto(value.photo),
    caption,
    date,
    createdAt,
    likesBase: 0,
    user: true,
  };
}

function parseStory(value: unknown): CommunityStory | null {
  if (!isRecord(value)) return null;
  const id = typeof value.id === 'string' ? value.id : '';
  const anglerId = typeof value.anglerId === 'string' ? value.anglerId : '';
  const waterId = typeof value.waterId === 'string' ? value.waterId : '';
  const photo = parsePhoto(value.photo);
  const caption = parseLocalized(value.caption);
  const createdAt = typeof value.createdAt === 'number' && Number.isFinite(value.createdAt) ? value.createdAt : 0;
  if (!id || !anglerId || !waterId || !photo || !caption) return null;
  return { id, anglerId, waterId, photo, caption, createdAt, user: true };
}

const teamEmblems: CommunityTeamEmblem[] = ['waves', 'fish', 'anchor', 'trophy'];

function parseTeam(value: unknown): CommunityTeam | null {
  if (!isRecord(value)) return null;
  const id = typeof value.id === 'string' ? value.id : '';
  const name = parseLocalized(value.name);
  const description = parseLocalized(value.description);
  const region = parseLocalized(value.region);
  const captainId = typeof value.captainId === 'string' ? value.captainId : '';
  const emblem = typeof value.emblem === 'string' && teamEmblems.includes(value.emblem as CommunityTeamEmblem)
    ? (value.emblem as CommunityTeamEmblem)
    : 'waves';
  if (!id || !name || !description || !region || !captainId) return null;
  return {
    id,
    name,
    description,
    region,
    captainId,
    memberIds: parseStringArray(value.memberIds),
    emblem,
    points: typeof value.points === 'number' && Number.isFinite(value.points) ? value.points : 0,
    createdAt: typeof value.createdAt === 'number' && Number.isFinite(value.createdAt) ? value.createdAt : Date.now(),
    user: true,
  };
}

function parseMessages(value: unknown): Record<string, CommunityMessage[]> {
  if (!isRecord(value)) return {};
  const result: Record<string, CommunityMessage[]> = {};
  for (const [anglerId, rawMessages] of Object.entries(value)) {
    if (!anglerId || !Array.isArray(rawMessages)) continue;
    const messages = rawMessages
      .filter(isRecord)
      .map((message, index): CommunityMessage | null => {
        const text = typeof message.text === 'string' ? message.text.trim().slice(0, 2000) : '';
        if (!text) return null;
        const from = message.from === 'them' ? 'them' : 'me';
        const createdAt =
          typeof message.createdAt === 'number' && Number.isFinite(message.createdAt) ? message.createdAt : Date.now();
        return {
          id: typeof message.id === 'string' && message.id ? message.id : `msg-restored-${index}`,
          from,
          text,
          createdAt,
        };
      })
      .filter((message): message is CommunityMessage => Boolean(message));
    if (messages.length > 0) result[anglerId] = messages;
  }
  return result;
}

/** Loads local community activity. Weekly tasks reset automatically when a new week starts. */
export function loadCommunityState(): CommunityState {
  const week = getCommunityWeek();
  const fallback = emptyCommunityState(week.key);
  try {
    const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fallback;

    const storedWeekKey = typeof parsed.weekKey === 'string' && parsed.weekKey ? parsed.weekKey : week.key;
    const sameWeek = storedWeekKey === week.key;
    const sharedCatches = Array.isArray(parsed.sharedCatches)
      ? parsed.sharedCatches
          .map(parseSharedCatch)
          .filter((item): item is CommunityCatch => Boolean(item))
      : [];
    const stories = Array.isArray(parsed.stories)
      ? parsed.stories.map(parseStory).filter((item): item is CommunityStory => Boolean(item))
      : [];
    const customTeams = Array.isArray(parsed.customTeams)
      ? parsed.customTeams.map(parseTeam).filter((item): item is CommunityTeam => Boolean(item))
      : [];

    const storedVotes = sameWeek ? parseStringRecord(parsed.votes) : {};
    // Only one vote per week is allowed, so keep at most one stored entry.
    const votes = Object.fromEntries(Object.entries(storedVotes).slice(0, 1));

    return {
      version: COMMUNITY_STATE_VERSION,
      weekKey: week.key,
      sharedCatches,
      likedCatchIds: parseStringArray(parsed.likedCatchIds),
      followedAnglerIds: parseStringArray(parsed.followedAnglerIds).filter((id) => seedAnglerIdSet.has(id)),
      stories,
      viewedStoryIds: parseStringArray(parsed.viewedStoryIds),
      joinedChallenges: sameWeek
        ? parseStringArray(parsed.joinedChallenges).filter((id) =>
            communityChallenges.some((challenge) => challenge.id === id),
          )
        : [],
      challengeProgress: sameWeek ? parseNumberRecord(parsed.challengeProgress) : {},
      customTeams,
      joinedTeamIds: parseStringArray(parsed.joinedTeamIds),
      votes,
      messages: parseMessages(parsed.messages),
    };
  } catch {
    return fallback;
  }
}

/** Returns false when storage is unavailable or the browser quota is exceeded. */
export function saveCommunityState(state: CommunityState): boolean {
  try {
    localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function makeCommunityId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
