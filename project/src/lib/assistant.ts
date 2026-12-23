import type { LanguageCode, TranslationKey } from '@/data/translations';
import {
  fishIds,
  getKit,
  getKits,
  getPrimaryKitForFish,
  getWaterbodies,
} from '@/data/fishing';
import type { FishId, Kit, KitId, Waterbody } from '@/data/fishing';
import { currency } from '@/lib/ui';

export type AssistantReply = {
  text: string;
  kitIds: KitId[];
  waterId?: string;
};

export const assistantQuickPrompts: TranslationKey[] = [
  'assistantQuickPike',
  'assistantQuickCarp',
  'assistantQuickWind',
  'assistantQuickBudget',
  'assistantQuickRod',
];

export const assistantBudgetRange = {
  min: 1000,
  max: 10000,
  step: 100,
  default: 4500,
  presets: [3000, 4000, 5000, 7000],
};

export type BudgetAdvice = {
  budget: number;
  /** Kit that makes the most of the budget (the priciest affordable one). */
  best: Kit | null;
  /** Every affordable kit, best fit first. */
  fits: Kit[];
  cheapest: Kit;
};

/** Rank ready kits against an explicit budget. */
export function getBudgetAdvice(budget: number, language: LanguageCode): BudgetAdvice {
  const kits = getKits(language).slice().sort((a, b) => a.price - b.price);
  const cheapest = kits[0];
  const fits = kits
    .filter((kit) => kit.price <= budget)
    .sort((a, b) => b.price - a.price || b.items.length - a.items.length);
  return { budget, best: fits[0] ?? null, fits, cheapest };
}

const rainStems = ['rain', 'дожд', 'дощ', 'deszcz', 'regen', 'pluie', 'pluv', 'lluv', 'piog', 'ploa', 'yagmur', 'yagis', 'dest', 'prsi'];
const windStems = ['wind', 'вітер', 'вітр', 'віт', 'wiatr', 'wiat', 'vent', 'viento', 'vento', 'vant', 'ruzgar', 'firtina', 'storm', 'шторм', 'бурев', 'burz', 'orag', 'stormy', 'ветер', 'буря', 'ветр'];

const fishStems: Record<FishId, string[]> = {
  pike: ['pike', 'щук', 'szczup', 'hecht', 'brochet', 'lucio', 'luccio', 'stiuc', 'turna', 'stik', 'stika', 'shchuka'],
  perch: ['perch', 'окун', 'okon', 'barsch', 'perca', 'persico', 'biban', 'levrek', 'okoun'],
  zander: ['zander', 'sandacz', 'судак', 'sandre', 'lucioperc', 'salau', 'sudak', 'candat'],
  carp: ['carp', 'короп', 'karp', 'karpfen', 'carpe', 'carpa', 'crap', 'sazan', 'kapr'],
  trout: ['trout', 'форел', 'pstrag', 'forell', 'truite', 'trucha', 'trota', 'pastrav', 'alabal', 'pstruh'],
  catfish: ['catfish', 'сом', 'wels', 'silur', 'somn', 'yayin', 'sumec', 'sum'],
  bream: ['bream', 'лящ', 'лещ', 'leszcz', 'brasse', 'brachsen', 'platica'],
  crucian: ['crucian', 'карас', 'karas', 'karausche', 'carassin', 'carassio'],
  roach: ['roach', 'плотв', 'ploc', 'rotauge', 'gardon', 'rutil'],
  tench: ['tench', 'линь', 'линя', 'линю', 'линем', 'лині', 'tanche', 'tinca', 'tenca'],
  chub: ['chub', 'головень', 'головн', 'голавл', 'klen', 'chevesn', 'dobel', 'gobio'],
  asp: ['asp', 'жерех', 'шереспер', 'bolen', 'rapfen', 'aspe'],
  burbot: ['burbot', 'минь', 'миня', 'минем', 'миню', 'мині', 'mietus', 'quappe', 'lota'],
};

const waterAliases: Record<string, string[]> = {
  'kyiv-reservoir': ['kyiv', 'kiev', 'київ', 'киев', 'kyivske', 'київське'],
  'kaniv-reservoir': ['kaniv', 'канів', 'канев', 'канівське'],
  'dnipro-rzhyshchiv': ['rzhyshchiv', 'ржищів', 'ржищев', 'rzhyshch'],
  'dnister-zalishchyky': ['zalishchyky', 'заліщики', 'залищики', 'dnister', 'дністер', 'dniester', 'dniestr'],
  'lake-svityaz': ['svityaz', 'світяз', 'svitiaz', 'світязь'],
  'southern-bug': ['bug', 'буг', 'pivdennyi', 'південний'],
  'siverskyi-donets': ['donets', 'донець', 'siverskyi', 'сіверський', 'sviatohirsk', 'святогірськ'],
  'dnipro-buh-estuary': ['estuary', 'лиман', 'liman', 'dnipro-buh', 'бузький', 'dnipro-bug'],
  'kremenchuk-reservoir': ['kremenchuk', 'кременчук', 'кременчуцьке'],
  'dnipro-khortytsia': ['khortytsia', 'хортиц', 'zaporizhzhia', 'запоріжж', 'zaporozhye'],
  'dnipro-kherson': ['kherson', 'херсон'],
  'lake-yalpuh': ['yalpuh', 'ялпуг'],
  'lake-synevyr': ['synevyr', 'синевир'],
  'ternopil-pond': ['ternopil', 'тернопіл', 'ternopilskyi', 'тернопільськ'],
  'prut-chernivtsi': ['prut', 'прут', 'chernivtsi', 'чернівц'],
  'desna-chernihiv': ['desna', 'десна', 'chernihiv', 'чернігів', 'chernigov'],
  'vorskla-poltava': ['vorskla', 'ворскла', 'poltava', 'полтав'],
  'seim-baturyn': ['seim', 'сейм', 'baturyn', 'батурин'],
  'ros-korsun': ['ros', 'рось', 'korsun', 'корсун'],
  'sasyk-lagoon': ['sasyk', 'сасик', 'kunduk', 'кундук'],
  'dnister-khotyn': ['khotyn', 'хотин'],
  'molochnyi-estuary': ['molochnyi', 'молочн', 'molochna'],
  'siverskyi-donets-chuhuiv': ['chuhuiv', 'чугуїв', 'чугуев'],
  'stryi-river': ['stryi', 'стри'],
  'teteriv-zhytomyr': ['teteriv', 'тетерів', 'zhytomyr', 'житомир'],
  'lake-mjosa': ['mjosa', 'мйоса', 'mjesa'],
  'lake-saimaa': ['saimaa', 'саймаа', 'saima'],
  'lake-vanern': ['vanern', 'венерн', 'vaner'],
  'loch-ness': ['ness', 'loch', 'лох', 'несс'],
  'lough-corrib': ['corrib', 'корріб', 'корриб'],
  'ijsselmeer': ['ijsselmeer', 'исселмер', 'ісселмер', 'ijssel'],
  'lake-balaton': ['balaton', 'балатон'],
  'lake-geneva': ['geneva', 'женев', 'leman', 'léman'],
  'danube-delta': ['danube', 'дунай', 'delta', 'дельта', 'danube delta', 'дельта дунаю'],
  'lake-onega': ['onega', 'онег', 'онеж', 'онез'],
  'ebro-mequinenza': ['ebro', 'ебро', 'эбро', 'mequinenza', 'мекіненса'],
  'lake-como': ['como', 'комо'],
  'loire-tours': ['loire', 'луар'],
  'lake-baikal': ['baikal', 'байкал'],
  'lake-khanka': ['khanka', 'ханка', 'hanka'],
  'amur-khabarovsk': ['amur', 'амур', 'khabarovsk', 'хабаров'],
  'lake-biwa': ['biwa', 'біва', 'бива'],
  'yangtze-wuhan': ['yangtze', 'янцзи', 'янцзы', 'wuhan', 'ухан'],
  'lake-issyk-kul': ['issyk', 'иссик', 'іссик', 'kyrgyz', 'киргиз'],
  'lake-sevan': ['sevan', 'севан'],
  'mekong-luang-prabang': ['mekong', 'меконг', 'luang', 'лаос'],
  'dal-lake': ['srinagar', 'срінагар', 'kashmir', 'кашмір'],
  'nile-aswan': ['nile', 'ніл', 'нил', 'aswan', 'асуан'],
  'lake-victoria': ['victoria', 'вікторі', 'виктори', 'mwanza', 'мванз', 'tanzania', 'танзані'],
  'vaal-parys': ['vaal', 'вааль', 'parys', 'паріс', 'africa', 'африк'],
  'lake-superior': ['superior', 'верхн'],
  'st-lawrence-quebec': ['lawrence', 'лаврент', 'quebec', 'квебек'],
  'lake-winnipeg': ['winnipeg', 'вінніпег', 'виннипег'],
  'mississippi-st-louis': ['mississippi', 'міссісіпі', 'миссисипи', 'louis', 'луїс'],
  'yellowstone-river': ['yellowstone', 'єллоустон', 'еллоустон'],
  'lake-mead': ['mead', 'colorado', 'колорадо'],
  'lake-titicaca': ['titicaca', 'тітікака', 'титикака'],
  'limay-neuquen': ['limay', 'лімай', 'patagonia', 'патагон', 'neuquen', 'неукен'],
  'parana-santa-fe': ['parana', 'парана', 'санта'],
  'amazon-manaus': ['amazon', 'амазон', 'manaus', 'манаус', 'brazil', 'бразил'],
  'murray-renmark': ['murray', 'мюррей', 'renmark', 'ренмарк', 'australia', 'австрал'],
  'lake-taupo': ['taupo', 'таупо', 'zealand', 'зеланд'],
  'lake-bled': ['bled', 'блед', 'bledske', 'бледське', 'slovenia', 'словен'],
  'lake-ohrid': ['ohrid', 'охрид', 'ohridske', 'охридське', 'macedonia', 'македон'],
  'lake-garda': ['garda', 'гарда', 'гард', 'gardske', 'гардське'],
  'lake-constance': ['constance', 'констанц', 'bodensee', 'боденськ', 'боденське'],
  'lake-neusiedl': ['neusiedl', 'нойзідль', 'нойзідл', 'нойзидл', 'neusiedler', 'бургенланд'],
  'lake-vattern': ['vattern', 'веттерн'],
  'lake-peipus': ['peipus', 'чудськ', 'чудское'],
  'lake-ladoga': ['ladoga', 'ладоз', 'ладога', 'ладожск'],
  'vltava-prague': ['vltava', 'влтава', 'влтав', 'prague', 'прага', 'праз', 'чех'],
  'danube-budapest': ['budapest', 'будапешт'],
  'rhine-cologne': ['rhine', 'рейн', 'cologne', 'кельн', 'koln'],
  'seine-paris': ['seine', 'сена', 'сені', 'сеною', 'paris', 'париж'],
  'thames-london': ['thames', 'темз', 'london', 'лондон'],
  'lake-annecy': ['annecy', 'ансі', 'анси', 'аннеси'],
  'lake-skadar': ['skadar', 'скадар', 'скадарськ'],
  'lake-windermere': ['windermere', 'віндермір', 'виндермир', 'віндермер', 'district'],
  'lake-khovsgol': ['khovsgol', 'khuvsgul', 'ховсгел', 'хубсугул', 'ховсгол', 'mongolia', 'монгол'],
  'lake-balkhash': ['balkhash', 'балхаш', 'kazakhstan', 'казахстан'],
  'lake-toba': ['toba', 'тоба', 'sumatra', 'суматра'],
  'tonle-sap': ['tonle', 'tonlesap', 'тонле', 'тонлесап', 'cambodia', 'камбодж'],
  'ganges-varanasi': ['ganges', 'ганг', 'varanasi', 'варанасі', 'варанаси', 'india', 'індія'],
  'mekong-delta': ['vietnam', 'вєтнам', 'вьетнам', 'mekong delta', 'дельта меконгу', 'дельта меконга'],
  'red-river-hanoi': ['hanoi', 'ханой', 'ханої', 'хано', 'хонг', 'red river', 'червона річка'],
  'irrawaddy-mandalay': ['irrawaddy', 'іраваді', 'иравади', 'mandalay', 'мандалай', 'мандала', 'myanmar', 'мянма', 'мянм'],
  'lake-inle': ['inle', 'інле', 'инле'],
  'volga-delta': ['volga', 'волга', 'волги', 'волз', 'astrakhan', 'астрахан', 'volga delta', 'дельта волги'],
  'ob-novosibirsk': ['novosibirsk', 'новосибір', 'новосибир', 'siberia', 'сибір'],
  'sea-of-galilee': ['galilee', 'галіле', 'галилея', 'kineret', 'кінерет', 'tiberias', 'тиберіад', 'israel', 'ізраїл'],
  'lake-beysehir': ['beysehir', 'бейшехір', 'бейшехир'],
  'ural-river': ['ural', 'урал', 'atyrau', 'атирау'],
  'lake-malawi': ['malawi', 'малаві', 'малави', 'nyasa', 'ніяса'],
  'lake-tanganyika': ['tanganyika', 'тангань', 'тагань', 'танганаїка'],
  'lake-turkana': ['turkana', 'туркана', 'туркан', 'rudolf', 'рудольф'],
  'okavango-delta': ['okavango', 'окаванго', 'botswana', 'ботсван', 'okavango delta', 'дельта окаванго'],
  'zambezi-victoria-falls': ['zambezi', 'замбезі', 'замбези'],
  'congo-kinshasa': ['congo', 'конго', 'kinshasa', 'кіншаса', 'киншаса'],
  'lake-kariba': ['kariba', 'каріба', 'каріб', 'кариба'],
  'lake-chad': ['chad', 'чад'],
  'lake-naivasha': ['naivasha', 'найваша', 'найваші', 'найваш', 'найваши'],
  'lake-michigan': ['michigan', 'мічиган', 'мичиган', 'chicago', 'чикаго'],
  'lake-huron': ['huron', 'гурон', 'georgian', 'джорджіан'],
  'lake-erie': ['erie', 'ері', 'эри', 'cleveland', 'клівленд'],
  'lake-ontario': ['ontario', 'онтаріо', 'онтарио', 'toronto', 'торонто'],
  'lake-of-the-woods': ['woods', 'лісове', 'лісового', 'лісовому', 'лесное', 'kenora', 'кенора'],
  'great-slave-lake': ['slave', 'невільнич', 'невольнич', 'yellowknife', 'єллоунайф'],
  'columbia-river-portland': ['columbia', 'колумбія', 'колумб', 'колумбия', 'portland', 'портленд', 'oregon', 'орегон'],
  'lake-powell': ['powell', 'пауелл', 'пауэлл', 'пауел', 'arizona', 'аризона'],
  'missouri-kansas-city': ['missouri', 'міссурі', 'миссури', 'kansas', 'канзас', 'mizzou'],
  'lake-okeechobee': ['okeechobee', 'окічобі', 'окичоби', 'florida', 'флорида'],
  'chesapeake-bay': ['chesapeake', 'чесапік', 'чесапик', 'maryland', 'меріленд'],
  'yukon-fairbanks': ['yukon', 'юкон', 'fairbanks', 'фербенкс', 'alaska', 'аляск'],
  'orinoco-guayana': ['orinoco', 'оріноко', 'ориноко', 'guayana', 'гуаяна', 'venezuela', 'венесуел'],
  'pantanal': ['pantanal', 'пантанал', 'боліві'],
  'lake-maracaibo': ['maracaibo', 'маракайбо', 'маракаибо', 'zulia', 'сулія'],
  'rio-de-la-plata': ['laplata', 'буенос', 'buenos', 'montevideo', 'монтевідео', 'уругвай', 'uruguay', 'rio de la plata', 'ла плата'],
  'nahuel-huapi': ['nahuel', 'науель', 'huapi', 'уапі', 'bariloche', 'барілоче'],
  'lake-buenos-aires': ['carrera', 'каррера', 'каррер', 'pueyrredon', 'buenos aires', 'буенос айрес'],
  'sao-francisco': ['francisco', 'франсіску', 'sertao', 'сертан', 'bahia', 'баїя'],
  'patos-lagoon': ['patos', 'патус', 'lagoa', 'лагоа', 'riogrande'],
  'lake-wakatipu': ['wakatipu', 'вакатіпу', 'вакатипу', 'queenstown', 'квінстаун', 'квинстаун'],
  'lake-rotorua': ['rotorua', 'роторуа'],
  'lake-eildon': ['eildon', 'ейлдон', 'эйлдон'],
  'darling-river': ['darling', 'дарлінг', 'дарлинг', 'bourke', 'борк'],
};

const budgetStems = ['budget', 'бюджет', 'бюдж', 'budzet', 'presupuesto', 'butce', 'rozp'];
const deliveryStems = ['delivery', 'shipping', 'достав', 'dostaw', 'versand', 'liefer', 'livrais', 'envio', 'spedi', 'livrar', 'kargo', 'doruc'];
const paymentStems = ['pay', 'payment', 'card', 'cash', 'оплат', 'плат', 'płat', 'zahl', 'paiement', 'pago', 'pagamento', 'plata', 'ödeme', 'odeme', 'platb'];
const returnStems = ['return', 'refund', 'exchange', 'поверн', 'обмін', 'zwrot', 'wymian', 'rücks', 'umtausch', 'retour', 'rembours', 'devol', 'cambio', 'resi', 'rimbors', 'returnare', 'iade', 'vrac', 'vrác'];
const rodStems = ['rod', 'вудилищ', 'вудк', 'вудоч', 'wędk', 'wedk', 'rute', 'canne', 'caña', 'cana', 'canna', 'lanset', 'kamış', 'kamis', 'prut'];
const choiceStems = ['first', 'перш', 'pierwsz', 'erste', 'ersten', 'premi', 'prima', 'ilk', 'prvn', 'prvni', 'choose', 'choice', 'обрат', 'выбрат', 'вибрат', 'wyb', 'wahl', 'chois', 'eleg', 'scegl', 'alege', 'seç', 'sec', 'vybr', 'how', 'як', 'jak', 'wie', 'comment', 'como', 'come', 'cum', 'nasil', 'beginner', 'новачк', 'poczatk', 'anfang', 'debut', 'princip', 'incep', 'başlang', 'baslang', 'zacatecn'];

/**
 * Lowercase, strip diacritics (including decomposed Ukrainian й / ї) and fold
 * a few special letters. Applied to both user tokens and dictionary stems so
 * "Байкал", "Київ" and "Mjøsa" match regardless of accents.
 */
function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ł/g, 'l')
    .replace(/ß/g, 'ss')
    .replace(/đ/g, 'd');
}

/** Split normalised text into word tokens (Latin + Cyrillic). */
function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(/[^a-z0-9а-яёі]+/)
    .filter(Boolean);
}

function has(tokens: string[], stems: string[]): boolean {
  return tokens.some((token) =>
    stems.some((stem) => {
      const normalized = normalizeText(stem);
      if (!normalized || !token.startsWith(normalized)) return false;
      // "sum" (catfish in PL/CS) must not match "summer".
      if (normalized === 'sum' && token.startsWith('summ')) return false;
      return true;
    }),
  );
}

function detectFish(tokens: string[]): FishId | undefined {
  for (const token of tokens) {
    for (const id of fishIds) {
      if (has([token], fishStems[id])) return id;
    }
  }
  return undefined;
}

function detectWater(tokens: string[], waterbodies: Waterbody[]): Waterbody | undefined {
  const text = ` ${tokens.join(' ')} `;
  // Explicit multi-word names ("дельта волги", "буенос айрес") win over generic single words.
  for (const water of waterbodies) {
    const aliases = (waterAliases[water.id] ?? []).map(normalizeText).filter(Boolean);
    if (aliases.some((alias) => alias.includes(' ') && text.includes(` ${alias} `))) return water;
  }
  return waterbodies.find((water) => {
    const aliases = (waterAliases[water.id] ?? []).map(normalizeText).filter(Boolean);
    return tokens.some((token) => aliases.some((alias) => token === alias || token.startsWith(alias)));
  });
}

function detectBudget(raw: string, tokens: string[]): number | undefined {
  const mentionsMoney = /₴|грн|uah|budget|бюджет|бюдж|budżet|presupuesto|bütçe/i.test(raw) || has(tokens, budgetStems);
  if (!mentionsMoney) return undefined;
  const normalized = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const match = normalized.match(/\d[\d\s.,]*/);
  if (!match) return undefined;
  const digits = match[0].replace(/[^\d]/g, '');
  if (!digits) return undefined;
  const value = Number(digits);
  return value >= 300 && value <= 200000 ? value : undefined;
}

function detectFaq(tokens: string[]): TranslationKey | undefined {
  if (has(tokens, deliveryStems)) return 'aiDeliveryAnswer';
  if (has(tokens, paymentStems)) return 'aiPaymentAnswer';
  if (has(tokens, returnStems)) return 'aiReturnAnswer';
  return undefined;
}

/**
 * Rule-based local assistant: understands fish, waterbodies, weather, budget
 * and beginner FAQ intents in the active language. No network or API key needed.
 */
export function getAssistantReply(raw: string, language: LanguageCode, t: (key: TranslationKey) => string): AssistantReply {
  const tokens = tokenize(raw);
  const allKits = getKits(language)
    .slice()
    .sort((a, b) => a.price - b.price || b.items.length - a.items.length);
  const cheapest = allKits[0];
  const fish = detectFish(tokens);
  const water = detectWater(tokens, getWaterbodies(language));
  const rough = has(tokens, rainStems) || has(tokens, windStems);
  const budget = detectBudget(raw, tokens);
  const wantsRod = has(tokens, rodStems) && has(tokens, choiceStems);
  const faqKey = detectFaq(tokens);

  const affordable = budget === undefined ? allKits : allKits.filter((kit) => kit.price <= budget);
  const budgetLine = (kit: Kit) => ` ${t('aiBudgetTip')} ${currency(kit.price)}.`;

  // 1. Gear selection: fish / waterbody / weather / explicit budget.
  if (fish || water || rough || budget !== undefined) {
    const preferred = fish
      ? getKit(getPrimaryKitForFish(fish), language)
      : water
        ? getKit(water.kitId, language)
        : undefined;

    let chosen: Kit;
    let overBudget = false;

    if (budget !== undefined && affordable.length === 0) {
      // Nothing fits the budget — say so honestly, but still show the kit that matches the fish/water.
      chosen = preferred ?? cheapest;
      overBudget = true;
    } else if (preferred) {
      if (budget === undefined || preferred.price <= budget) {
        chosen = preferred;
      } else {
        overBudget = true;
        const matchingFishAlt = affordable.find((kit) => (fish ? kit.fishIds.includes(fish) : false));
        chosen = matchingFishAlt ?? affordable[0] ?? cheapest;
      }
    } else if (budget !== undefined) {
      chosen = affordable[affordable.length - 1] ?? cheapest;
    } else {
      chosen = getKit('storm-weather', language);
    }

    let outKits: KitId[];
    if (!preferred && budget !== undefined && affordable.length > 0) {
      // Pure budget request: show the best fit and one cheaper alternative.
      outKits = affordable.slice(-2).reverse().map((kit) => kit.id);
    } else {
      outKits = [chosen.id];
    }
    if (rough && !outKits.includes('storm-weather')) outKits.push('storm-weather');

    let text: string;
    if (budget !== undefined && affordable.length === 0) {
      // The budget is below the cheapest ready kit: lead with an honest budget tip.
      text = `${t('aiBudgetTip')} ${t('readyKits')} — ${currency(cheapest.price)}. ${t('aiKitIntro')} ${chosen.name}. ${chosen.description}`;
    } else if (water && preferred && chosen.id === preferred.id) {
      text = `${water.name} (${water.region}). ${t('aiWaterIntro')} ${chosen.name}. ${chosen.description}`;
    } else if (!preferred) {
      // Budget-only request names the best fit; weather-only explains the weather first.
      text =
        budget !== undefined
          ? `${t('assistantBudgetBest')}: ${chosen.name}. ${chosen.description}`
          : `${t('aiWeatherAnswer')} ${t('aiKitIntro')} ${chosen.name}. ${chosen.description}`;
    } else {
      text = `${t('aiKitIntro')} ${chosen.name}. ${chosen.description}`;
    }

    if (budget !== undefined && !overBudget) text += budgetLine(chosen);
    else if (overBudget && affordable.length > 0) text += budgetLine(chosen);
    if (rough) text += ` ${t('aiWeatherAnswer')}`;

    return { text, kitIds: outKits, waterId: water?.id };
  }

  // 2. Beginner rod question.
  if (wantsRod) {
    const candidates: KitId[] = ['perch-light', 'pike-start'];
    const fitting = budget === undefined
      ? candidates
      : candidates.filter((id) => getKit(id, language).price <= budget);
    const chosenIds: KitId[] = fitting.length
      ? fitting
      : [affordable[0]?.id ?? cheapest.id];
    let text = t('aiRodAnswer');
    if (budget !== undefined) {
      text += budgetLine(getKit(chosenIds[0], language));
    }
    return { text, kitIds: chosenIds };
  }

  // 3. Beginner FAQ (delivery, payment, returns).
  if (faqKey) return { text: t(faqKey), kitIds: [] };

  // 4. Could not understand the request — ask for fish / water / weather.
  return { text: t('aiClarify'), kitIds: [] };
}
