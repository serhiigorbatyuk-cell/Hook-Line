import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { localizeWithUk } from '@/data/localize';
import type { Localized } from '@/data/localize';
import type { TranslationKey } from '@/data/translations';

export type RigKind = 'float' | 'feeder' | 'spinning' | 'drop-shot' | 'winter';
export type RigLeaderMaterial = 'none' | 'fluorocarbon' | 'steel';

export type RigKindOption = { id: RigKind; label: Localized };
export type RigLineOption = { id: string; label: Localized; strengthKg: number; diameterMm: number };
export type RigLeaderOption = { id: string; label: Localized; strengthKg: number; material: RigLeaderMaterial };
export type RigHookOption = { id: string; label: Localized; maxFishKg: number };
export type RigWeightOption = { id: string; label: Localized; grams: number };
export type RigBaitOption = { id: string; label: Localized };

export type RigSelection = {
  kind: RigKind;
  fishId: FishId;
  lineId: string;
  leaderId: string;
  hookId: string;
  weightId: string;
  baitId: string;
};

export type SavedRig = RigSelection & {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
};

export type RigPreset = {
  id: string;
  name: Localized;
  selection: RigSelection;
};

export const RIG_STORAGE_KEY = 'hookline-rigs';

const l = localizeWithUk;

export const rigKinds: RigKindOption[] = [
  { id: 'float', label: l('Float rig', 'Поплавкова оснастка') },
  { id: 'feeder', label: l('Feeder rig', 'Фідерна оснастка') },
  { id: 'spinning', label: l('Spinning rig', 'Спінінгова оснастка') },
  { id: 'drop-shot', label: l('Drop-shot', 'Дроп-шот') },
  { id: 'winter', label: l('Winter rig', 'Зимова оснастка') },
];

export const rigLines: RigLineOption[] = [
  { id: 'braid-012', label: l('Braid 0.12 mm · 8 kg', 'Плетінка 0.12 мм · 8 кг'), strengthKg: 8, diameterMm: 0.12 },
  { id: 'braid-016', label: l('Braid 0.16 mm · 13 kg', 'Плетінка 0.16 мм · 13 кг'), strengthKg: 13, diameterMm: 0.16 },
  { id: 'braid-020', label: l('Braid 0.20 mm · 18 kg', 'Плетінка 0.20 мм · 18 кг'), strengthKg: 18, diameterMm: 0.2 },
  { id: 'mono-020', label: l('Mono 0.20 mm · 4 kg', 'Монофіл 0.20 мм · 4 кг'), strengthKg: 4, diameterMm: 0.2 },
  { id: 'mono-025', label: l('Mono 0.25 mm · 7 kg', 'Монофіл 0.25 мм · 7 кг'), strengthKg: 7, diameterMm: 0.25 },
  { id: 'mono-035', label: l('Mono 0.35 mm · 11 kg', 'Монофіл 0.35 мм · 11 кг'), strengthKg: 11, diameterMm: 0.35 },
  { id: 'fluoro-028', label: l('Fluorocarbon 0.28 mm · 6.5 kg', 'Флюорокарбон 0.28 мм · 6.5 кг'), strengthKg: 6.5, diameterMm: 0.28 },
  { id: 'winter-012', label: l('Winter mono 0.12 mm · 2.5 kg', 'Зимовий монофіл 0.12 мм · 2.5 кг'), strengthKg: 2.5, diameterMm: 0.12 },
];

export const rigLeaders: RigLeaderOption[] = [
  { id: 'none', label: l('No leader', 'Без повідця'), strengthKg: 0, material: 'none' },
  { id: 'fluoro-030', label: l('Fluorocarbon 0.30 mm · 7 kg', 'Флюорокарбон 0.30 мм · 7 кг'), strengthKg: 7, material: 'fluorocarbon' },
  { id: 'fluoro-040', label: l('Fluorocarbon 0.40 mm · 11 kg', 'Флюорокарбон 0.40 мм · 11 кг'), strengthKg: 11, material: 'fluorocarbon' },
  { id: 'steel-015', label: l('Steel leader 15 cm · 8 kg', 'Сталевий повідець 15 см · 8 кг'), strengthKg: 8, material: 'steel' },
  { id: 'steel-025', label: l('Steel leader 25 cm · 12 kg', 'Сталевий повідець 25 см · 12 кг'), strengthKg: 12, material: 'steel' },
];

export const rigHooks: RigHookOption[] = [
  { id: 'hook-14', label: l('Hook #14', 'Гачок №14'), maxFishKg: 0.5 },
  { id: 'hook-10', label: l('Hook #10', 'Гачок №10'), maxFishKg: 1.5 },
  { id: 'hook-6', label: l('Hook #6', 'Гачок №6'), maxFishKg: 4 },
  { id: 'hook-1', label: l('Hook #1', 'Гачок №1'), maxFishKg: 8 },
  { id: 'offset-3-0', label: l('Offset hook 3/0', 'Офсетний гачок 3/0'), maxFishKg: 12 },
  { id: 'offset-5-0', label: l('Offset hook 5/0', 'Офсетний гачок 5/0'), maxFishKg: 20 },
];

export const rigWeights: RigWeightOption[] = [
  { id: 'none', label: l('No weight', 'Без грузила'), grams: 0 },
  { id: 'float-2', label: l('Float shot 2 g', 'Поплавкова дробинка 2 г'), grams: 2 },
  { id: 'float-5', label: l('Olive 5 g', 'Оливка 5 г'), grams: 5 },
  { id: 'feeder-30', label: l('Feeder 30 g', 'Годівниця 30 г'), grams: 30 },
  { id: 'feeder-60', label: l('Feeder 60 g', 'Годівниця 60 г'), grams: 60 },
  { id: 'jig-7', label: l('Jig head 7 g', 'Джиг-голова 7 г'), grams: 7 },
  { id: 'jig-14', label: l('Jig head 14 g', 'Джиг-голова 14 г'), grams: 14 },
  { id: 'dropshot-10', label: l('Drop-shot sinker 10 g', 'Дроп-шот грузило 10 г'), grams: 10 },
  { id: 'dropshot-18', label: l('Drop-shot sinker 18 g', 'Дроп-шот грузило 18 г'), grams: 18 },
  { id: 'winter-2', label: l('Winter jig 2 g', 'Зимова мормишка 2 г'), grams: 2 },
];

export const rigBaits: RigBaitOption[] = [
  { id: 'worm', label: l('Earthworm', 'Дощовий черв’як') },
  { id: 'maggot', label: l('Maggot', 'Опариш') },
  { id: 'corn', label: l('Corn', 'Кукурудза') },
  { id: 'bloodworm', label: l('Bloodworm', 'Мотиль') },
  { id: 'live-bait', label: l('Live bait', 'Живець') },
  { id: 'wobbler', label: l('Wobbler', 'Воблер') },
  { id: 'silicone', label: l('Silicone lure', 'Силіконова приманка') },
  { id: 'foam', label: l('Foam ball', 'Пінопластова кулька') },
  { id: 'boilies', label: l('Boilies', 'Бойли') },
];

export const defaultRigSelection: RigSelection = {
  kind: 'float',
  fishId: 'crucian',
  lineId: 'mono-020',
  leaderId: 'none',
  hookId: 'hook-10',
  weightId: 'float-2',
  baitId: 'worm',
};

export const rigPresets: RigPreset[] = [
  {
    id: 'pike-spinning',
    name: l('Pike spinning', 'Щучий спінінг'),
    selection: {
      kind: 'spinning',
      fishId: 'pike',
      lineId: 'braid-016',
      leaderId: 'steel-025',
      hookId: 'offset-3-0',
      weightId: 'jig-14',
      baitId: 'silicone',
    },
  },
  {
    id: 'crucian-float',
    name: l('Crucian float', 'Поплавок на карася'),
    selection: {
      kind: 'float',
      fishId: 'crucian',
      lineId: 'mono-020',
      leaderId: 'none',
      hookId: 'hook-10',
      weightId: 'float-2',
      baitId: 'worm',
    },
  },
  {
    id: 'bream-feeder',
    name: l('Bream feeder', 'Фідер на ляща'),
    selection: {
      kind: 'feeder',
      fishId: 'bream',
      lineId: 'mono-025',
      leaderId: 'none',
      hookId: 'hook-6',
      weightId: 'feeder-30',
      baitId: 'corn',
    },
  },
  {
    id: 'perch-dropshot',
    name: l('Perch drop-shot', 'Дроп-шот на окуня'),
    selection: {
      kind: 'drop-shot',
      fishId: 'perch',
      lineId: 'braid-012',
      leaderId: 'fluoro-030',
      hookId: 'hook-10',
      weightId: 'dropshot-10',
      baitId: 'silicone',
    },
  },
  {
    id: 'zander-jig',
    name: l('Zander jig', 'Джиг на судака'),
    selection: {
      kind: 'spinning',
      fishId: 'zander',
      lineId: 'braid-016',
      leaderId: 'fluoro-040',
      hookId: 'offset-3-0',
      weightId: 'jig-14',
      baitId: 'silicone',
    },
  },
  {
    id: 'carp-feeder',
    name: l('Carp feeder', 'Фідер на коропа'),
    selection: {
      kind: 'feeder',
      fishId: 'carp',
      lineId: 'mono-035',
      leaderId: 'none',
      hookId: 'hook-6',
      weightId: 'feeder-60',
      baitId: 'boilies',
    },
  },
  {
    id: 'winter-perch',
    name: l('Winter perch', 'Зимовий окунь'),
    selection: {
      kind: 'winter',
      fishId: 'perch',
      lineId: 'winter-012',
      leaderId: 'none',
      hookId: 'hook-14',
      weightId: 'winter-2',
      baitId: 'bloodworm',
    },
  },
];

/** Minimum main-line strength that is comfortable for a given fish (kg). */
const fishMinLineKg: Record<FishId, number> = {
  pike: 8,
  perch: 2.5,
  zander: 7,
  carp: 7,
  trout: 2,
  catfish: 14,
  bream: 4,
  crucian: 3,
  roach: 2,
  tench: 4,
  chub: 3,
  asp: 5,
  burbot: 4,
};

const smallFish: FishId[] = ['roach', 'perch', 'crucian'];
const mediumFish: FishId[] = ['bream', 'trout', 'tench', 'chub', 'asp', 'burbot'];

export function getRigWarnings(selection: RigSelection): TranslationKey[] {
  const line = rigLines.find((item) => item.id === selection.lineId) ?? rigLines[0];
  const leader = rigLeaders.find((item) => item.id === selection.leaderId) ?? rigLeaders[0];
  const hook = rigHooks.find((item) => item.id === selection.hookId) ?? rigHooks[0];
  const weight = rigWeights.find((item) => item.id === selection.weightId) ?? rigWeights[0];
  const warnings: TranslationKey[] = [];

  if (selection.fishId === 'pike' && leader.material !== 'steel') {
    warnings.push('rigWarningPikeLeader');
  }
  if (leader.material !== 'none' && leader.strengthKg < line.strengthKg - 2) {
    warnings.push('rigWarningWeakLeader');
  }
  if (
    (smallFish.includes(selection.fishId) && hook.maxFishKg >= 4) ||
    (mediumFish.includes(selection.fishId) && hook.maxFishKg >= 8)
  ) {
    warnings.push('rigWarningBigHook');
  }
  const effectiveStrength = leader.material === 'none' ? line.strengthKg : Math.min(line.strengthKg, leader.strengthKg);
  if (effectiveStrength < fishMinLineKg[selection.fishId]) {
    warnings.push('rigWarningLightLine');
  }
  if ((selection.kind === 'feeder' || selection.kind === 'drop-shot') && weight.grams === 0) {
    warnings.push('rigWarningNoWeight');
  }
  if (selection.kind === 'float' && leader.material === 'steel') {
    warnings.push('rigWarningSteelFloat');
  }
  return warnings;
}

export function loadRigs(): SavedRig[] {
  try {
    const raw = localStorage.getItem(RIG_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const kindIds = new Set<string>(rigKinds.map((item) => item.id));
    const fishSet = new Set<string>(fishIds);
    const lineIds = new Set(rigLines.map((item) => item.id));
    const leaderIds = new Set(rigLeaders.map((item) => item.id));
    const hookIds = new Set(rigHooks.map((item) => item.id));
    const weightIds = new Set(rigWeights.map((item) => item.id));
    const baitIds = new Set(rigBaits.map((item) => item.id));

    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : '',
        name: typeof item.name === 'string' ? item.name.trim().slice(0, 80) : '',
        kind: typeof item.kind === 'string' ? (item.kind as RigKind) : 'float',
        fishId: typeof item.fishId === 'string' ? (item.fishId as FishId) : 'pike',
        lineId: typeof item.lineId === 'string' ? item.lineId : '',
        leaderId: typeof item.leaderId === 'string' ? item.leaderId : '',
        hookId: typeof item.hookId === 'string' ? item.hookId : '',
        weightId: typeof item.weightId === 'string' ? item.weightId : '',
        baitId: typeof item.baitId === 'string' ? item.baitId : '',
        createdAt: typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? item.createdAt : 0,
        updatedAt: typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? item.updatedAt : 0,
      }))
      .filter(
        (rig) =>
          rig.id &&
          rig.name &&
          kindIds.has(rig.kind) &&
          fishSet.has(rig.fishId) &&
          lineIds.has(rig.lineId) &&
          leaderIds.has(rig.leaderId) &&
          hookIds.has(rig.hookId) &&
          weightIds.has(rig.weightId) &&
          baitIds.has(rig.baitId),
      );
  } catch {
    return [];
  }
}

/** Returns false when browser storage is unavailable or full. */
export function saveRigs(rigs: SavedRig[]): boolean {
  try {
    localStorage.setItem(RIG_STORAGE_KEY, JSON.stringify(rigs));
    return true;
  } catch {
    return false;
  }
}
