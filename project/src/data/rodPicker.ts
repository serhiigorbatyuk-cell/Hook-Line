import type { FishId } from '@/data/fishing';
import { getProducts } from '@/data/products';
import type { Product } from '@/data/products';
import { localizeWithUk } from '@/data/localize';
import type { Localized } from '@/data/localize';
import type { LanguageCode, TranslationKey } from '@/data/translations';

export type RodStyleId = 'spinning' | 'ultralight' | 'feeder' | 'carp' | 'travel' | 'ice';
export type RodBudgetId = 'any' | 'value' | 'mid' | 'premium';

const l = localizeWithUk;

export const rodStyleOrder: RodStyleId[] = ['spinning', 'ultralight', 'feeder', 'carp', 'travel', 'ice'];

export const rodStyles: Array<{ id: RodStyleId; label: Localized; summary: Localized }> = [
  {
    id: 'spinning',
    label: l('Universal spinning', 'Універсальний спінінг'),
    summary: l(
      'Lures from 5 to 30 g on lakes, rivers and reservoirs.',
      'Приманки від 5 до 30 г на озерах, річках і водосховищах.',
    ),
  },
  {
    id: 'ultralight',
    label: l('Light spinning / micro-jig', 'Легкий спінінг / мікроджиг'),
    summary: l(
      'Small spinners, micro-jigs and light floats for perch, trout and chub.',
      'Дрібні вертушки, мікроджиг і легкі поплавки для окуня, форелі та головня.',
    ),
  },
  {
    id: 'feeder',
    label: l('Feeder & ledger', 'Фідер і донка'),
    summary: l(
      'Feeders and sinkers on lakes and rivers; bream, crucian and tench.',
      'Годівниці й грузила на озерах і річках; лящ, карась і лин.',
    ),
  },
  {
    id: 'carp',
    label: l('Carp fishing', 'Коропова ловля'),
    summary: l(
      'Method feeders and heavy rigs for strong carp and catfish.',
      'Методні годівниці та міцні оснастки для сильного коропа й сома.',
    ),
  },
  {
    id: 'travel',
    label: l('Compact rod for trips', 'Компактне вудилище для поїздок'),
    summary: l(
      'Packs into a backpack or suitcase and still fishes like a full-size spinning rod.',
      'Поміщається в рюкзак чи валізу, але ловить як повнорозмірний спінінг.',
    ),
  },
  {
    id: 'ice',
    label: l('Ice fishing', 'Зимова ловля з льоду'),
    summary: l(
      'A short sensitive rod for fishing at the hole in winter.',
      'Коротке чутливе вудилище для ловлі біля лунки взимку.',
    ),
  },
];

export const rodBudgets: Array<{ id: RodBudgetId; labelKey: TranslationKey; limit: number }> = [
  { id: 'any', labelKey: 'rodPickerBudgetAny', limit: Infinity },
  { id: 'value', labelKey: 'rodPickerBudgetValue', limit: 1600 },
  { id: 'mid', labelKey: 'rodPickerBudgetMid', limit: 2000 },
  { id: 'premium', labelKey: 'rodPickerBudgetPremium', limit: 3000 },
];

type RodProfile = {
  id: string;
  styles: Partial<Record<RodStyleId, number>>;
  fishIds: FishId[];
  reasons: Partial<Record<RodStyleId, Localized>>;
  fallbackReason: Localized;
};

const rodProfiles: RodProfile[] = [
  {
    id: 'river-pro-240',
    styles: { spinning: 98, ultralight: 62, travel: 60 },
    fishIds: ['pike', 'perch', 'zander', 'carp', 'catfish', 'asp', 'chub'],
    reasons: {
      spinning: l(
        'The 7–28 g test range covers most spinning lures, from small wobblers to 25 g jigs, and the 2.40 m length casts accurately from the bank.',
        'Тест 7–28 г покриває більшість спінінгових приманок — від дрібних воблерів до джига 25 г, а довжина 2,40 м дає точний закид із берега.',
      ),
      ultralight: l(
        'Works with lighter lures too, but for the smallest micro-jigs a dedicated 3–15 g blank is more sensitive.',
        'Працює й із легшими приманками, але для найдрібнішого мікроджига чутливішим буде окремий бланк із тестом 3–15 г.',
      ),
      travel: l(
        'Two sections and a 126 cm transport length fit a car boot, though not a small backpack.',
        'Дві секції й транспортна довжина 126 см поміщаються в багажник, але не в невеликий рюкзак.',
      ),
    },
    fallbackReason: l(
      'Versatile 2.40 m spinning rod for lakes and rivers.',
      'Універсальний спінінг 2,40 м для озер і річок.',
    ),
  },
  {
    id: 'river-lite-210',
    styles: { ultralight: 98, spinning: 70, travel: 66 },
    fishIds: ['perch', 'trout', 'chub', 'roach', 'crucian'],
    reasons: {
      ultralight: l(
        'Test 3–15 g and 2.10 m length load small spinners, micro-jigs and light floats; the fast blank passes every perch nibble.',
        'Тест 3–15 г і довжина 2,10 м добре завантажують дрібні вертушки, мікроджиг і легкі поплавки; швидкий бланк передає кожен дотик окуня.',
      ),
      spinning: l(
        'A light spinning option for perch, trout and chub when a 7–28 g rod feels too stiff.',
        'Легкий спінінговий варіант для окуня, форелі та головня, коли вудилище з тестом 7–28 г здається надто жорстким.',
      ),
      travel: l(
        'At 2.10 m it fits a car boot, but it has two sections rather than a compact travel blank.',
        'Завдовжки 2,10 м поміщається в багажник, але складається з двох секцій, а не з компактного дорожнього бланка.',
      ),
    },
    fallbackReason: l(
      'Light, sensitive rod for small lures and cautious fish.',
      'Легке чуйне вудилище для дрібних приманок і обережної риби.',
    ),
  },
  {
    id: 'travel-spinning-240',
    styles: { travel: 98, ultralight: 78, spinning: 74 },
    fishIds: ['pike', 'perch', 'zander', 'trout', 'chub', 'asp'],
    reasons: {
      travel: l(
        'Four sections and a 64 cm transport length fit a backpack or suitcase, while the 5–21 g test still handles spinners, wobblers and light jigs.',
        'Чотири секції й транспортна довжина 64 см поміщаються в рюкзак чи валізу, а тест 5–21 г упорається з вертушками, воблерами та легким джигом.',
      ),
      spinning: l(
        'Casts and retrieves like a full-size spinning rod, with a slightly lighter test range than a universal rod.',
        'Кидає й веде приманку як повнорозмірний спінінг, але має трохи легший тест, ніж універсальне вудилище.',
      ),
      ultralight: l(
        'The 5–21 g test handles light lures well; for the smallest micro-jigs a dedicated 3–15 g blank is more sensitive.',
        'Тест 5–21 г добре працює з легкими приманками; для найдрібнішого мікроджига чутливішим буде окремий бланк 3–15 г.',
      ),
    },
    fallbackReason: l(
      'Four-piece travel spinning rod that fits in a backpack.',
      'Чотирисекційний дорожній спінінг, що поміщається в рюкзак.',
    ),
  },
  {
    id: 'feeder-master-360',
    styles: { feeder: 98, carp: 64 },
    fishIds: ['bream', 'crucian', 'tench', 'roach', 'carp', 'catfish'],
    reasons: {
      feeder: l(
        'Three interchangeable 1–3 oz tips show the softest bite, and the 3.60 m blank casts feeders up to 100 g accurately.',
        'Три змінні вершинки 1–3 унції показують найобережнішу поклівку, а бланк 3,60 м точно кидає годівниці до 100 г.',
      ),
      carp: l(
        'Can handle a method feeder for carp, but it lacks the power and 2.75–3.5 lb test of a dedicated carp rod.',
        'Впорається з методною годівницею для коропа, але поступається потужністю й тестом 2,75–3,5 lb спеціальному короповому вудилищу.',
      ),
    },
    fallbackReason: l(
      'Three-piece feeder rod with three sensitive tips.',
      'Трьохсекційний фідер із трьома чутливими вершинками.',
    ),
  },
  {
    id: 'carp-legend-360',
    styles: { carp: 98, feeder: 64 },
    fishIds: ['carp', 'catfish', 'bream', 'tench'],
    reasons: {
      carp: l(
        'A powerful 2.75–3.5 lb two-piece blank tames hard-fighting carp and casts method feeders to the far bank.',
        'Потужний двочастковий бланк із тестом 2,75–3,5 lb впокорює сильного коропа й кидає методні годівниці на дальню бровку.',
      ),
      feeder: l(
        'Works with method feeders, but the stiff carp blank is less sensitive for small bream and crucian bites.',
        'Працює з методними годівницями, але жорсткий короповий бланк гірше передає обережні поклівки дрібного ляща й карася.',
      ),
    },
    fallbackReason: l(
      'Powerful two-piece carp rod for long casts and big fish.',
      'Потужне двочасткове коропове вудилище для дальніх закидів і великої риби.',
    ),
  },
  {
    id: 'ice-rod-600',
    styles: { ice: 98 },
    fishIds: ['perch', 'roach', 'bream', 'crucian', 'pike'],
    reasons: {
      ice: l(
        'A short 0.60 m rod with a soft tip that spots the lightest bite at the hole and a warm cork handle.',
        'Коротке вудилище 0,60 м із м’якою вершинкою, що помічає найлегшу поклівку біля лунки, і теплою корковою рукояттю.',
      ),
    },
    fallbackReason: l(
      'Short sensitive ice rod for fishing at the hole.',
      'Коротке чутливе зимове вудилище для ловлі біля лунки.',
    ),
  },
];

export type RodRecommendation = {
  rod: RodProfile;
  product: Product;
  /** 0–99 match score for the selected style and fish. */
  score: number;
  reason: Localized;
  /** null when no target fish is selected. */
  fishMatch: boolean | null;
};

export function getRodRecommendations(
  language: LanguageCode,
  style: RodStyleId,
  fishId: FishId | 'any',
  budget: RodBudgetId,
): RodRecommendation[] {
  const products = new Map(getProducts(language).map((product) => [product.id, product]));
  const limit = rodBudgets.find((item) => item.id === budget)?.limit ?? Infinity;

  return rodProfiles
    .map((profile): RodRecommendation | null => {
      const base = profile.styles[style];
      if (!base) return null;
      const product = products.get(profile.id);
      if (!product || product.price > limit) return null;
      const fishMatch = fishId === 'any' ? null : profile.fishIds.includes(fishId);
      const fishBonus = fishMatch === null ? 0 : fishMatch ? 4 : -22;
      const score = Math.max(10, Math.min(99, base + fishBonus));
      return {
        rod: profile,
        product,
        score,
        reason: profile.reasons[style] ?? profile.fallbackReason,
        fishMatch,
      };
    })
    .filter((item): item is RodRecommendation => item !== null)
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price);
}
