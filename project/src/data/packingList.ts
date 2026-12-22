import type { FishId, WaterType } from '@/data/fishing';
import { getBaitRecommendations } from '@/data/baitPicker';
import type { BaitSeason } from '@/data/baitPicker';
import { localizeWithUk } from '@/data/localize';
import type { Localized } from '@/data/localize';
import type { TranslationKey } from '@/data/translations';

export type PackingMethod = 'spinning' | 'float' | 'feeder' | 'bottom' | 'winter';
export type PackingDuration = 'short' | 'day' | 'overnight';
export type PackingGroup = 'tackle' | 'bait' | 'comfort' | 'essentials';

export type PackingConfig = {
  season: BaitSeason;
  method: PackingMethod;
  fishId: FishId;
  waterType: WaterType;
  duration: PackingDuration;
};

export type PackingItem = {
  id: string;
  group: PackingGroup;
  label: Localized;
};

export const packingGroupOrder: PackingGroup[] = ['tackle', 'bait', 'comfort', 'essentials'];

export const packingMethods: Array<{ id: PackingMethod; label: Localized }> = [
  { id: 'spinning', label: localizeWithUk('Spinning', 'Спінінг') },
  { id: 'float', label: localizeWithUk('Float rod', 'Поплавок') },
  { id: 'feeder', label: localizeWithUk('Feeder', 'Фідер') },
  { id: 'bottom', label: localizeWithUk('Bottom / ledger', 'Донка') },
  { id: 'winter', label: localizeWithUk('Ice fishing', 'Зимова вудка') },
];

export const packingDurations: PackingDuration[] = ['short', 'day', 'overnight'];

export const packingDurationLabelKeys: Record<PackingDuration, TranslationKey> = {
  short: 'packingDurationShort',
  day: 'packingDurationDay',
  overnight: 'packingDurationOvernight',
};

const leaderFish: FishId[] = ['pike', 'zander', 'asp', 'catfish', 'trout'];
const liveBaitFish: FishId[] = ['pike', 'zander', 'catfish', 'burbot'];
const careFish: FishId[] = ['pike', 'zander', 'trout', 'carp', 'catfish', 'asp'];
const groundbaitFish: FishId[] = ['bream', 'crucian', 'carp', 'roach', 'tench', 'chub'];

const l = localizeWithUk;

export function getPackingList(config: PackingConfig): PackingItem[] {
  const { season, method, fishId, waterType, duration } = config;
  const items: PackingItem[] = [];
  const seen = new Set<string>();

  const add = (id: string, en: string, uk: string, group: PackingGroup) => {
    if (seen.has(id)) return;
    seen.add(id);
    items.push({ id, group, label: l(en, uk) });
  };

  const isLong = duration === 'overnight';
  const isDay = duration === 'day' || isLong;

  /* ── Tackle & rigs ── */
  if (method === 'spinning') {
    add('method-rod', 'Spinning rod and reel matched to the lure weight', 'Спінінгове вудлище й котушка під вагу приманок', 'tackle');
  } else if (method === 'float') {
    add('method-rod', 'Float rod, reel and floats', 'Поплавкове вудлище, котушка й поплавці', 'tackle');
  } else if (method === 'feeder') {
    add('method-rod', 'Feeder rod, reel and feeders (30–60 g)', 'Фідерне вудлище, котушка й годівниці (30–60 г)', 'tackle');
  } else if (method === 'bottom') {
    add('method-rod', 'Bottom rods, reels and sinkers', 'Донні вудлища, котушки й грузила', 'tackle');
  } else {
    add('method-rod', 'Ice rods, reels and winter line', 'Зимові вудлища, котушки й зимова волосінь', 'tackle');
  }

  add('main-line', 'Main line with a reserve spool', 'Основна волосінь із запасним мотком', 'tackle');
  add('hooks', 'Hooks of the right size plus a spare pack', 'Гачки потрібного розміру й запасна пачка', 'tackle');
  add('terminal-tackle', 'Swivels, beads, stoppers and weights', 'Вертлюги, бісер, стопори й грузила', 'tackle');
  add('landing-net', 'Landing net with a soft mesh', 'Підсака з м’якою сіткою', 'tackle');
  add('pliers', 'Pliers, scissors and a hook sharpener', 'Плоскогубці, ножиці й точило для гачків', 'tackle');
  add('towel', 'Towel and a dry cloth for hands', 'Рушник і суха ганчірка для рук', 'tackle');

  if (method === 'spinning') {
    add('rod-support', 'Light rod stand or holder', 'Легка підставка або тримач для вудлища', 'tackle');
    add('spare-leaders', 'Spare leaders (steel or fluorocarbon)', 'Запасні повідці (сталеві або флюорокарбонові)', 'tackle');
    add('lure-set', 'Lures: spinners, wobblers and silicone', 'Приманки: блешні, воблери й силікон', 'tackle');
    add('spare-hooks', 'Spare treble and offset hooks, jig heads', 'Запасні трійники, офсетні гачки й джиг-голови', 'tackle');
    add('lip-grip', 'Lip grip or wet mat for releasing fish', 'Ліпатор або мокрий килимок для відпускання риби', 'tackle');
  } else if (method === 'float') {
    add('rod-support', 'Rod stand or holder', 'Підставка або тримач для вудлища', 'tackle');
    add('float-box', 'Floats of different weights and a float box', 'Поплавці різної ваги й коробка для них', 'tackle');
    add('split-shot', 'Split shot and small sinkers', 'Дрібні грузила й дробинки', 'tackle');
    add('disgorger', 'Disgorger for deep-hooked fish', 'Екстрактор для глибоко заглиблених гачків', 'tackle');
  } else if (method === 'feeder') {
    add('rod-support', 'Rod pod or two rod stands', 'Род-под або дві підставки', 'tackle');
    add('feeders', 'Set of feeders 30–60 g and shock leaders', 'Набір годівниць 30–60 г і шок-лідер', 'tackle');
    add('hair-rigs', 'Quick-change hooks and hair rigs', 'Швидкозмінні гачки й волосяні оснастки', 'tackle');
    add('bite-alarms', 'Bite alarms or bells', 'Сигналізатори або дзвіночки', 'tackle');
  } else if (method === 'bottom') {
    add('rod-support', 'Rod holders', 'Тримачі для вудлищ', 'tackle');
    add('bottom-weights', 'Sinkers 30–100 g and leashes for the current', 'Грузила 30–100 г і повідці під течію', 'tackle');
    add('bite-alarms', 'Bells or bite alarms', 'Дзвіночки або сигналізатори', 'tackle');
  } else {
    add('rod-support', 'Seat box or small sled for gear', 'Ящик або невеликі санчата для речей', 'tackle');
    add('ice-auger', 'Ice auger and ice scoop', 'Льодобур і черпак для криги', 'tackle');
    add('winter-jigs', 'Jigs, mormyshki and a winter box', 'Мормишки, балансири й зимова коробка', 'tackle');
    add('ice-spikes', 'Ice spikes and a safety cord', 'Льодоходи й страхувальний шнур', 'tackle');
    add('winter-gloves', 'Warm gloves and spare dry mittens', 'Теплі рукавички й запасні сухі рукавиці', 'comfort');
    add('winter-hat', 'Warm hat and buff', 'Тепла шапка й баф', 'comfort');
  }

  if (leaderFish.includes(fishId) && method !== 'spinning') {
    add('spare-leaders', 'Spare leaders (steel for pike, fluorocarbon for trout and zander)', 'Запасні повідці (сталь для щуки, флюорокарбон для форелі й судака)', 'tackle');
  }
  if (careFish.includes(fishId)) {
    add('fish-care-mat', 'Wet mat or cradle for handling fish', 'Мокрий килимок або люлька для риби', 'tackle');
  }
  if (waterType === 'river' && (method === 'feeder' || method === 'bottom')) {
    add('current-weights', 'Heavier feeders or sinkers (60–100 g) for the current', 'Важчі годівниці або грузила (60–100 г) під течію', 'tackle');
  }

  /* ── Baits & groundbait ── */
  const topBaits = getBaitRecommendations(fishId, season).slice(0, 2);
  topBaits.forEach((recommendation) => {
    const isLure = recommendation.bait.kind === 'lure';
    add(
      `bait-${recommendation.bait.id}`,
      `${isLure ? 'Lure' : 'Bait'}: ${recommendation.bait.name.en}`,
      `${isLure ? 'Приманка' : 'Наживка'}: ${recommendation.bait.name.uk}`,
      'bait',
    );
  });
  add('bait-container', 'Bait box or container to keep baits fresh', 'Коробка або контейнер, щоб наживка залишалася свіжою', 'bait');
  if (liveBaitFish.includes(fishId) || topBaits.some((recommendation) => recommendation.bait.id === 'live-bait')) {
    add('livebait-container', 'Can or bucket with aerator for live bait', 'Канна або відро з аератором для живця', 'bait');
  }
  if (groundbaitFish.includes(fishId) && (method === 'float' || method === 'feeder' || method === 'bottom')) {
    add('groundbait', 'Groundbait mix for the target fish', 'Суміш прикормки для цільової риби', 'bait');
    add('groundbait-tools', 'Bowl and sieve for mixing groundbait', 'Миска й сито для замішування прикормки', 'bait');
  }
  add('bait-spare', 'Spare bait or lure in case of snags', 'Запасна наживка чи приманка на випадок зачепів', 'bait');

  /* ── Comfort & safety ── */
  if (duration === 'short') {
    add('water', 'Water 1–1.5 l', 'Вода 1–1,5 л', 'comfort');
    add('snack', 'Sandwich or snack', 'Бутерброд або перекус', 'comfort');
  } else if (duration === 'day') {
    add('water', 'Water 2 l', 'Вода 2 л', 'comfort');
    add('food', 'Food for the day', 'Їжа на день', 'comfort');
    add('thermos', 'Thermos with tea or coffee', 'Термос із чаєм або кавою', 'comfort');
    add('chair', 'Folding chair or seat box', 'Складне крісло або ящик', 'comfort');
  } else {
    add('water', 'Water for the whole trip (3+ l per person)', 'Вода на весь виїзд (від 3 л на людину)', 'comfort');
    add('food', 'Food for all meals plus a reserve', 'Їжа на всі прийоми їжі та запас', 'comfort');
    add('thermos', 'Thermos for hot drinks', 'Термос для гарячих напоїв', 'comfort');
    add('chair', 'Folding chair', 'Складне крісло', 'comfort');
    add('tent', 'Tent or tarp with pegs', 'Намет або тент із кілочками', 'comfort');
    add('sleeping-bag', 'Sleeping bag and mat', 'Спальник і килимок', 'comfort');
    add('lantern', 'Camp lantern and spare batteries', 'Кемпінговий ліхтар і запасні батарейки', 'comfort');
    add('stove', 'Gas stove or fire kit', 'Газова горілка або набір для вогню', 'comfort');
  }

  if (duration !== 'short' || season === 'autumn' || season === 'winter') {
    add('headlamp', 'Headlamp with spare batteries', 'Налобний ліхтарик із запасними батарейками', 'comfort');
  }

  if (waterType === 'river') {
    add('water-boots', 'Rubber boots or waders for a steep, slippery bank', 'Гумові чоботи або заброди для стрімкого слизького берега', 'comfort');
  } else if (waterType === 'lake') {
    add('water-boots', 'Rubber boots for a soft, overgrown bank', 'Гумові чоботи для м’якого зарослого берега', 'comfort');
  } else if (waterType === 'reservoir') {
    add('polarised-glasses', 'Polarised sunglasses for open water', 'Поляризаційні окуляри для відкритої води', 'comfort');
  } else {
    add('water-boots', 'Boots with good grip for wet sand and mud', 'Чоботи з добрим протектором для вологого піску й мулу', 'comfort');
  }

  if (season === 'spring') {
    add('rain-jacket', 'Rain jacket or cape', 'Дощовик або плащ', 'comfort');
    add('warm-layer', 'Warm fleece or jacket for cool mornings', 'Тепла фліска або куртка для прохолодного ранку', 'comfort');
    add('tick-repellent', 'Tick and insect repellent', 'Засіб від кліщів і комах', 'comfort');
    add('water-boots', 'Waterproof rubber boots', 'Непромокальні гумові чоботи', 'comfort');
  } else if (season === 'summer') {
    add('sunscreen', 'Sunscreen SPF 30+', 'Сонцезахисний крем SPF 30+', 'comfort');
    add('sun-cap', 'Cap and polarised sunglasses', 'Кепка й поляризаційні окуляри', 'comfort');
    add('polarised-glasses', 'Polarised sunglasses for glare', 'Поляризаційні окуляри від відблисків', 'comfort');
    add('insect-repellent', 'Insect repellent', 'Засіб від комах', 'comfort');
    add('cool-bag', 'Cool bag for bait and drinks', 'Термосумка для наживки й напоїв', 'comfort');
  } else if (season === 'autumn') {
    add('rain-jacket', 'Waterproof rain jacket', 'Непромокальна дощова куртка', 'comfort');
    add('warm-layer', 'Warm fleece and spare dry socks', 'Тепла фліска й запасні сухі шкарпетки', 'comfort');
    add('thermos', 'Thermos with hot tea', 'Термос із гарячим чаєм', 'comfort');
    add('insect-repellent', 'Insect repellent for mild evenings', 'Засіб від комах для теплих вечорів', 'comfort');
  } else {
    add('winter-suit', 'Warm winter suit or thermal layers', 'Теплий зимовий костюм або термобілизна', 'comfort');
    add('winter-boots', 'Warm waterproof boots', 'Теплі водонепроникні чоботи', 'comfort');
    add('winter-gloves', 'Warm gloves and spare dry mittens', 'Теплі рукавички й запасні сухі рукавиці', 'comfort');
    add('winter-hat', 'Warm hat and buff', 'Тепла шапка й баф', 'comfort');
    add('thermos', 'Thermos with hot tea or coffee', 'Термос із гарячим чаєм або кавою', 'comfort');
    add('hand-warmers', 'Hand warmers', 'Хімічні грілки для рук', 'comfort');
  }

  if (fishId === 'trout') {
    add('polarised-glasses', 'Polarised glasses to spot fish in clear water', 'Поляризаційні окуляри, щоб бачити рибу в прозорій воді', 'comfort');
  }
  if (isLong) {
    add('insect-repellent', 'Insect repellent for the evening and night', 'Засіб від комах на вечір і ніч', 'comfort');
  }
  if (isDay && season === 'summer') {
    add('wet-wipes', 'Wet wipes and a small towel', 'Вологі серветки й невеликий рушник', 'comfort');
  }

  /* ── Essentials & documents ── */
  add('documents', 'Fishing permit or documents (if required)', 'Дозвіл на риболовлю або документи (за потреби)', 'essentials');
  add('rules', 'Check local rules: minimum size and bag limit', 'Перевірте місцеві правила: мінімальний розмір і норма вилову', 'essentials');
  add('first-aid', 'Small first-aid kit and personal medicines', 'Невелика аптечка й особисті ліки', 'essentials');
  add('phone', 'Charged phone and power bank', 'Заряджений телефон і павербанк', 'essentials');
  add('trash-bag', 'Trash bag — take everything back with you', 'Пакет для сміття — забирайте все із собою', 'essentials');
  add('knife', 'Knife or multitool', 'Ніж або мультитул', 'essentials');

  if (season === 'spring') {
    add('spawn-rules', 'Check spawning bans for the region before the trip', 'Перевірте нерестові заборони для регіону перед виїздом', 'essentials');
  }
  if (method === 'winter') {
    add('ice-safety', 'Check ice thickness (at least 7–10 cm) and never go alone', 'Перевірте товщину криги (щонайменше 7–10 см) і не виходьте на лід самі', 'essentials');
  }
  if (isLong) {
    add('emergency-contact', 'Tell someone your route and return time', 'Повідомте близьким маршрут і час повернення', 'essentials');
  }

  return packingGroupOrder.flatMap((group) => items.filter((item) => item.group === group));
}
