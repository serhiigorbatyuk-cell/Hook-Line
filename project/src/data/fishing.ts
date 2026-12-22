import type { LanguageCode, TranslationKey } from '@/data/translations';
import { localizeWithUk, pickLocalized } from '@/data/localize';
import type { Localized } from '@/data/localize';
import { getProducts } from '@/data/products';

export type FishId =
  | 'pike'
  | 'perch'
  | 'zander'
  | 'carp'
  | 'trout'
  | 'catfish'
  | 'bream'
  | 'crucian'
  | 'roach'
  | 'tench'
  | 'chub'
  | 'asp'
  | 'burbot';
export type KitId = 'pike-start' | 'perch-light' | 'carp-calm' | 'feeder-start' | 'storm-weather';
export type WaterType = 'reservoir' | 'river' | 'lake' | 'estuary';
export type ContinentId = 'europe' | 'asia' | 'africa' | 'north-america' | 'south-america' | 'oceania';
export const continentIds: ContinentId[] = [
  'europe',
  'asia',
  'africa',
  'north-america',
  'south-america',
  'oceania',
];
export const continentLabelKeys: Record<ContinentId, TranslationKey> = {
  europe: 'continentEurope',
  asia: 'continentAsia',
  africa: 'continentAfrica',
  'north-america': 'continentNorthAmerica',
  'south-america': 'continentSouthAmerica',
  oceania: 'continentOceania',
};
export const waterTypeLabelKeys: Record<WaterType, TranslationKey> = {
  lake: 'waterTypeLake',
  river: 'waterTypeRiver',
  reservoir: 'waterTypeReservoir',
  estuary: 'waterTypeEstuary',
};

export type Fish = {
  id: FishId;
  name: string;
  hint: string;
};

export type KitItem = {
  productId: string;
  quantity: number;
};

export type Kit = {
  id: KitId;
  name: string;
  description: string;
  baitTip: string;
  /** Empty means the kit fits every fish (weather / comfort kit). */
  fishIds: FishId[];
  items: KitItem[];
  price: number;
};

export type WaterWeather = {
  temperature: number;
  pressure: number;
  windSpeed: number;
  precipitation: number;
  cloudCover: number;
  weatherCode: number;
};

export type Waterbody = {
  id: string;
  name: string;
  region: string;
  type: WaterType;
  continent: ContinentId;
  /** Ukrainian waterbodies get their own quick filter chip on the map. */
  ukrainian: boolean;
  lat: number;
  lng: number;
  description: string;
  fishIds: FishId[];
  kitId: KitId;
  fallbackWeather: WaterWeather;
};

export const fishIds: FishId[] = [
  'pike',
  'perch',
  'zander',
  'carp',
  'trout',
  'catfish',
  'bream',
  'crucian',
  'roach',
  'tench',
  'chub',
  'asp',
  'burbot',
];

type FishContent = {
  name: string;
  hint: string;
};

type FishTranslation = { en: FishContent } & Partial<Record<LanguageCode, FishContent>>;

const fishContent: Record<FishId, FishTranslation> = {
  pike: {
    en: { name: 'Pike', hint: 'Active predator in reeds and near the bank — best at dawn and in cool weather.' },
    uk: { name: 'Щука', hint: 'Активний хижак у очереті та біля берега — найкраще на світанку й у прохолоду.' },
    pl: { name: 'Szczupak', hint: 'Aktywny drapieżnik w trzcinach i przy brzegu — najlepiej o świcie i w chłodniejsze dni.' },
    de: { name: 'Hecht', hint: 'Aktiver Räuber in Schilf und Ufernähe — am besten im Morgengrauen und bei kühlem Wetter.' },
    fr: { name: 'Brochet', hint: 'Prédateur actif dans les roseaux et près des berges — idéal à l’aube et par temps frais.' },
    es: { name: 'Lucio', hint: 'Depredador activo entre juncos y cerca de la orilla: mejor al amanecer y con frío.' },
    it: { name: 'Luccio', hint: 'Predatore attivo tra i canneti e vicino alla riva: meglio all’alba e con il fresco.' },
    ro: { name: 'Știucă', hint: 'Prădător activ printre stuf și lângă mal — cel mai bine în zori și pe vreme răcoroasă.' },
    tr: { name: 'Turna', hint: 'Sazlıklarda ve kıyıya yakın aktif bir avcı — en iyisi şafakta ve serin havada.' },
    cs: { name: 'Štika', hint: 'Aktivní predátor v rákosí a u břehu — nejlépe za úsvitu a v chladnějším počasí.' },
  },
  perch: {
    en: { name: 'Perch', hint: 'Small but eager — a great first fish for beginner spinning.' },
    uk: { name: 'Окунь', hint: 'Невеликий, але жадібний — чудова перша риба для новачка зі спінінгом.' },
    pl: { name: 'Okoń', hint: 'Niewielki, ale chętny — świetna pierwsza ryba dla początkującego spinningisty.' },
    de: { name: 'Barsch', hint: 'Klein, aber bissfreudig — der ideale erste Fisch für Einsteiger am Spinnfischen.' },
    fr: { name: 'Perche', hint: 'Petite mais vorace — le premier poisson idéal pour débuter au lancer.' },
    es: { name: 'Perca', hint: 'Pequeña pero voraz: el primer pez ideal para empezar con el spinning.' },
    it: { name: 'Persico', hint: 'Piccolo ma vorace: il primo pesce ideale per iniziare con lo spinning.' },
    ro: { name: 'Biban', hint: 'Mic, dar lacom — prima captură ideală pentru începători la spinning.' },
    tr: { name: 'Levrek', hint: 'Küçük ama iştahlı — yeni başlayanlar için spin avında harika bir ilk balık.' },
    cs: { name: 'Okoun', hint: 'Malý, ale dravý — skvělá první ryba pro začátečníky se spiningem.' },
  },
  zander: {
    en: { name: 'Zander', hint: 'Likes deep edges, current and cloudy days; best at dusk.' },
    uk: { name: 'Судак', hint: 'Любить глибокі бровки, течію та похмурі дні; найкраще на сутінках.' },
    pl: { name: 'Sandacz', hint: 'Lubi głębokie krawędzie, nurt i pochmurne dni; najlepiej o zmierzchu.' },
    de: { name: 'Zander', hint: 'Mag tiefe Kanten, Strömung und trübe Tage; am besten in der Dämmerung.' },
    fr: { name: 'Sandre', hint: 'Aime les cassures profondes, le courant et les jours couverts ; surtout au crépuscule.' },
    es: { name: 'Lucioperca', hint: 'Prefiere bordes profundos, corriente y días nublados; mejor al anochecer.' },
    it: { name: 'Lucioperca', hint: 'Ama i fondali profondi, la corrente e le giornate nuvolose; meglio al crepuscolo.' },
    ro: { name: 'Șalău', hint: 'Preferă pragurile adânci, curentul și zilele înnorate; cel mai bine la amurg.' },
    tr: { name: 'Sudak', hint: 'Derin kenarları, akıntıyı ve kapalı günleri sever; en iyisi alacakaranlıkta.' },
    cs: { name: 'Candát', hint: 'Má rád hluboké hrany, proud a zatažené dny; nejlépe za soumraku.' },
  },
  carp: {
    en: { name: 'Carp', hint: 'Warm, calm water and patience; a strong fighter on float or feeder.' },
    uk: { name: 'Короп', hint: 'Тепла спокійна вода й терпіння; сильний боєць на поплавок чи фідер.' },
    pl: { name: 'Karp', hint: 'Ciepła, spokojna woda i cierpliwość; silny zawodnik na spławik lub feeder.' },
    de: { name: 'Karpfen', hint: 'Warmes, ruhiges Wasser und Geduld; ein starker Kämpfer an Pose oder Feeder.' },
    fr: { name: 'Carpe', hint: 'Eau chaude, calme et patience ; un combattant solide à la flotte ou au feeder.' },
    es: { name: 'Carpa', hint: 'Agua cálida, calma y paciencia; un luchador fuerte con flotador o feeder.' },
    it: { name: 'Carpa', hint: 'Acqua calda, calma e pazienza; un combattente forte a galleggiante o feeder.' },
    ro: { name: 'Crap', hint: 'Apă caldă, liniștită și răbdare; un luptător puternic la plută sau feeder.' },
    tr: { name: 'Sazan', hint: 'Ilık, durgun su ve sabır; şamandıra veya feeder ile güçlü bir savaşçı.' },
    cs: { name: 'Kapr', hint: 'Teplá klidná voda a trpělivost; silný bojovník na plavanou nebo feeder.' },
  },
  trout: {
    en: { name: 'Trout', hint: 'Cold, clear and oxygen-rich streams; light tackle and careful handling.' },
    uk: { name: 'Форель', hint: 'Холодні чисті потоки з киснем; легкі снасті й дбайливе поводження.' },
    pl: { name: 'Pstrąg', hint: 'Zimne, czyste i tlenione strumienie; lekkie zestawy i ostrożne obchodzenie się z rybą.' },
    de: { name: 'Forelle', hint: 'Kalte, klare, sauerstoffreiche Bäche; leichtes Gerät und sorgsamer Umgang.' },
    fr: { name: 'Truite', hint: 'Ruisseaux froids, clairs et bien oxygénés ; matériel léger et manipulation délicate.' },
    es: { name: 'Trucha', hint: 'Arroyos fríos, claros y oxigenados; equipo ligero y manejo cuidadoso.' },
    it: { name: 'Trota', hint: 'Torrenti freddi, limpidi e ossigenati; attrezzatura leggera e manipolazione delicata.' },
    ro: { name: 'Păstrăv', hint: 'Pâraie reci, limpezi și bogate în oxigen; echipament ușor și manipulare atentă.' },
    tr: { name: 'Alabalık', hint: 'Soğuk, berrak ve oksijenli dereler; hafif takım ve özenli tutuş.' },
    cs: { name: 'Pstruh', hint: 'Studené, čisté a okysličené potoky; lehká výbava a šetrné zacházení.' },
  },
  catfish: {
    en: { name: 'Catfish', hint: 'Warm evenings and deep pools; needs heavy gear and a strong line.' },
    uk: { name: 'Сом', hint: 'Теплі вечори й глибокі ями; потрібні міцні снасті та сильна ліска.' },
    pl: { name: 'Sum', hint: 'Ciepłe wieczory i głębokie doły; wymaga mocnego sprzętu i wytrzymałej żyłki.' },
    de: { name: 'Wels', hint: 'Warme Abende und tiefe Löcher; braucht kräftiges Gerät und eine starke Schnur.' },
    fr: { name: 'Silure', hint: 'Soirées chaudes et fosses profondes ; il faut du matériel solide et un fil résistant.' },
    es: { name: 'Siluro', hint: 'Tardes cálidas y pozas profundas; necesita equipo resistente y una línea fuerte.' },
    it: { name: 'Siluro', hint: 'Sere calde e buche profonde; servono attrezzatura robusta e una lenza forte.' },
    ro: { name: 'Somn', hint: 'Seri calde și gropi adânci; are nevoie de echipament robust și fir rezistent.' },
    tr: { name: 'Yayın', hint: 'Sıcak akşamlar ve derin çukurlar; sağlam takım ve güçlü misina gerekir.' },
    cs: { name: 'Sumec', hint: 'Teplé večery a hluboké tůně; chce to pevnou výbavu a silný vlasec.' },
  },
  bream: {
    en: { name: 'Bream', hint: 'Bottom feeder with a cautious bite — feeder or float with groundbait works best in calm water.' },
    uk: { name: 'Лящ', hint: 'Донна риба з обережною поклівкою — найкраще фідер або поплавок із прикормкою на спокійній воді.' },
  },
  crucian: {
    en: { name: 'Crucian carp', hint: 'Lives in warm ponds and quiet bays; a float rig with a small hook and corn or worm is hard to beat.' },
    uk: { name: 'Карась', hint: 'Мешкає в теплих ставках і тихих затоках; поплавкова снасть із дрібним гачком на кукурудзу чи черв’яка — поза конкуренцією.' },
  },
  roach: {
    en: { name: 'Roach', hint: 'Lively fish that bites all season; try a light float rig with maggots or bread crumb close to the bank.' },
    uk: { name: 'Плотва', hint: 'Жвава риба, що клює весь сезон; спробуйте легку поплавкову снасть на опариша чи хлібний м’якуш біля берега.' },
  },
  tench: {
    en: { name: 'Tench', hint: 'Strong fighter in warm, weedy water; fish feeder or float at dawn near lily pads.' },
    uk: { name: 'Лин', hint: 'Сильний боєць у теплій воді з водоростями; ловіть фідером чи поплавком на світанку біля латаття.' },
  },
  chub: {
    en: { name: 'Chub', hint: 'Loves current and overhanging branches; light spinning with a small wobbler or spinner works on clear rivers.' },
    uk: { name: 'Головень', hint: 'Любить течію та навислі над водою гілки; на чистих річках працює легкий спінінг із дрібним воблером чи блешнею.' },
  },
  asp: {
    en: { name: 'Asp', hint: 'Fast predator of open water and currents; chase it with a minnow or spinner at dawn and dusk.' },
    uk: { name: 'Жерех', hint: 'Швидкий хижак відкритої води та течій; ловіть на мінноу чи блешню на світанку та сутінках.' },
  },
  burbot: {
    en: { name: 'Burbot', hint: 'Nocturnal bottom predator in cold rivers and lakes; fish jig or feeder with a piece of fish or worm at night.' },
    uk: { name: 'Минь', hint: 'Нічний донний хижак холодних річок і озер; ловіть на джиг або фідер із шматочком риби чи черв’яком уночі.' },
  },
};

type KitContent = { name: string; description: string; baitTip: string };

type KitBase = {
  id: KitId;
  fishIds: FishId[];
  items: KitItem[];
  content: { en: KitContent } & Partial<Record<LanguageCode, KitContent>>;
};

const kitBases: KitBase[] = [
  {
    id: 'pike-start',
    fishIds: ['pike', 'zander', 'asp'],
    items: [
      { productId: 'river-pro-240', quantity: 1 },
      { productId: 'reel-aurora-2500', quantity: 1 },
      { productId: 'braid-force-015', quantity: 1 },
      { productId: 'minnow-70', quantity: 1 },
    ],
    content: {
      en: {
        name: 'Pike Start Kit',
        description: 'Everything a beginner needs for pike and zander: rod, reel, braid and a proven minnow lure.',
        baitTip: 'Cast the 7 cm minnow along reed edges and drop-offs, retrieve slowly with short pauses.',
      },
      uk: {
        name: 'Набір «Щука Старт»',
        description: 'Усе, що потрібно новачку для щуки та судака: вудилище, котушка, плетінка й перевірений воблер.',
        baitTip: 'Кидайте 7-см мінноу вздовж очерету та бровок, ведіть повільно з короткими паузами.',
      },
      pl: {
        name: 'Zestaw Szczupak Start',
        description: 'Wszystko, czego potrzebuje początkujący na szczupaka i sandacza: wędka, kołowrotek, plecionka i sprawdzony wobler.',
        baitTip: 'Prowadź 7-centymetrowego minnowa wzdłuż trzcin i krawędzi, powoli, z krótkimi pauzami.',
      },
      de: {
        name: 'Hecht-Start-Set',
        description: 'Alles für Einsteiger auf Hecht und Zander: Rute, Rolle, Geflecht und ein bewährter Wobbler.',
        baitTip: 'Führe den 7-cm-Minnow langsam mit kurzen Pausen an Schilfkanten und Kanten entlang.',
      },
      fr: {
        name: 'Kit Brochet Débutant',
        description: 'Tout ce qu’il faut pour débuter la pêche du brochet et du sandre : canne, moulinet, tresse et un leurre éprouvé.',
        baitTip: 'Lancez le minnow de 7 cm le long des roseaux et des cassures, ramenez lentement avec de courtes pauses.',
      },
      es: {
        name: 'Kit Lucio Inicial',
        description: 'Todo lo que necesita un principiante para lucio y lucioperca: caña, carrete, trenzado y un señuelo probado.',
        baitTip: 'Lanza el minnow de 7 cm junto a juncos y bordes, recoge despacio con pausas cortas.',
      },
      it: {
        name: 'Kit Luccio Base',
        description: 'Tutto ciò che serve a un principiante per luccio e lucioperca: canna, mulinello, treccia ed esca collaudata.',
        baitTip: 'Lancia il minnow da 7 cm lungo i canneti e i salti di fondo, recupera lento con brevi pause.',
      },
      ro: {
        name: 'Kit Știucă Începător',
        description: 'Tot ce are nevoie un începător pentru știucă și șalău: lansetă, mulinetă, fir împletit și o nălucă dovedită.',
        baitTip: 'Lansează minnow-ul de 7 cm de-a lungul stufului și pragurilor, recuperează lent cu pauze scurte.',
      },
      tr: {
        name: 'Turna Başlangıç Seti',
        description: 'Turna ve sudak için yeni başlayanın ihtiyacı olan her şey: kamış, makine, örgü misina ve kanıtlanmış bir yem.',
        baitTip: '7 cm minnow’u sazlık kenarları ve derinlik geçişleri boyunca atın, kısa duraklamalarla yavaş çekin.',
      },
      cs: {
        name: 'Sada Štika Start',
        description: 'Vše, co začátečník potřebuje na štiku a candáta: prut, naviják, pletenka a osvědčená nástraha.',
        baitTip: 'Házej 7cm minnow podél rákosí a hran, veď ho pomalu s krátkými pauzami.',
      },
    },
  },
  {
    id: 'perch-light',
    fishIds: ['perch', 'trout', 'chub'],
    items: [
      { productId: 'river-pro-240', quantity: 1 },
      { productId: 'reel-aurora-2500', quantity: 1 },
      { productId: 'line-clear-025', quantity: 1 },
      { productId: 'minnow-70', quantity: 1 },
    ],
    content: {
      en: {
        name: 'Perch Light Kit',
        description: 'A light, forgiving setup for perch and trout: sensitive rod, smooth reel, clear line and a small lure.',
        baitTip: 'Twitch the minnow near snags and reeds; the 0.25 mm line keeps small lures lively.',
      },
      uk: {
        name: 'Набір «Окунь Легкий»',
        description: 'Легкі й прощальні снасті для окуня та форелі: чутливе вудилище, плавна котушка, прозора ліска й маленька приманка.',
        baitTip: 'Твічте мінноу біля корчів і очерету; ліска 0,25 мм зберігає гру маленьких приманок.',
      },
      pl: {
        name: 'Zestaw Okoń Light',
        description: 'Lekki, wybaczający błędy zestaw na okonia i pstrąga: czuła wędka, płynny kołowrotek, żyłka i mała przynęta.',
        baitTip: 'Twitchuj minnowa przy zaczepach i trzcinach; żyłka 0,25 mm utrzymuje żywą pracę małych przynęt.',
      },
      de: {
        name: 'Barsch-Leicht-Set',
        description: 'Leichtes, fehlerverzeihendes Gerät für Barsch und Forelle: sensible Rute, laufruhige Rolle, klare Schnur und kleiner Köder.',
        baitTip: 'Twitche den Minnow an Hindernissen und Schilf; die 0,25-mm-Schnur hält kleine Köder lebendig.',
      },
      fr: {
        name: 'Kit Perche Léger',
        description: 'Un montage léger et indulgent pour la perche et la truite : canne sensible, moulinet doux, fil clair et petit leurre.',
        baitTip: 'Twitchez le minnow près des branches et des roseaux ; le fil de 0,25 mm garde les petits leurres vifs.',
      },
      es: {
        name: 'Kit Perca Ligero',
        description: 'Equipo ligero y indulgente para perca y trucha: caña sensible, carrete suave, línea clara y señuelo pequeño.',
        baitTip: 'Trabaja el minnow con tirones cerca de ramas y juncos; la línea de 0,25 mm mantiene vivos los señuelos pequeños.',
      },
      it: {
        name: 'Kit Persico Light',
        description: 'Attrezzatura leggera e perdonante per persico e trota: canna sensibile, mulinello fluido, lenza chiara ed esca piccola.',
        baitTip: 'Twitcha il minnow vicino a rami e canneti; la lenza da 0,25 mm mantiene vivaci le esche piccole.',
      },
      ro: {
        name: 'Kit Biban Light',
        description: 'Echipament ușor și iertător pentru biban și păstrăv: lansetă sensibilă, mulinetă fluină, fir transparent și nălucă mică.',
        baitTip: 'Twitch-uiește minnow-ul lângă crengi și stuf; firul de 0,25 mm păstrează nălucile mici vii.',
      },
      tr: {
        name: 'Levrek Hafif Set',
        description: 'Levrek ve alabalık için hafif, bağışlayıcı bir takım: hassas kamış, akıcı makine, şeffaf misina ve küçük yem.',
        baitTip: 'Minnow’u dal ve sazlık kenarlarında twitchleyin; 0,25 mm misina küçük yemleri canlı tutar.',
      },
      cs: {
        name: 'Sada Okoun Light',
        description: 'Lehká a vstřícná sestava na okouna a pstruha: citlivý prut, hladký naviják, čirý vlasec a malá nástraha.',
        baitTip: 'Twitchuj minnow u překážek a rákosí; vlasec 0,25 mm udrží malé nástrahy živé.',
      },
    },
  },
  {
    id: 'carp-calm',
    fishIds: ['carp', 'catfish', 'burbot'],
    items: [
      { productId: 'river-pro-240', quantity: 1 },
      { productId: 'reel-aurora-2500', quantity: 1 },
      { productId: 'line-clear-025', quantity: 1 },
    ],
    content: {
      en: {
        name: 'Carp Calm Kit',
        description: 'A patient setup for carp and catfish in still water: rod, reel and a clear line that stays invisible in calm ponds.',
        baitTip: 'Fish calm bays at dawn with corn, boilies or worms; keep the bait in one spot and stay quiet.',
      },
      uk: {
        name: 'Набір «Короп Спокій»',
        description: 'Спокійні снасті для коропа й сома на стоячій воді: вудилище, котушка та прозора ліска, непомітна в тихому ставку.',
        baitTip: 'Ловіть у тихих затоках на світанку на кукурудзу, бойли чи черв’яка; тримайте приманку в одній точці й не шуміть.',
      },
      pl: {
        name: 'Zestaw Karp Spokój',
        description: 'Cierpliwy zestaw na karpia i suma na stojącej wodzie: wędka, kołowrotek i przezroczysta żyłka niewidoczna w spokojnym stawie.',
        baitTip: 'Łów w cichych zatokach o świcie na kukurydzę, kulki lub robaki; trzymaj przynętę w jednym miejscu i zachowaj ciszę.',
      },
      de: {
        name: 'Karpfen-Ruhe-Set',
        description: 'Ein geduldiges Set für Karpfen und Wels im Stillwasser: Rute, Rolle und eine klare Schnur, die im ruhigen Teich unsichtbar bleibt.',
        baitTip: 'Befische ruhige Buchten im Morgengrauen mit Mais, Boilies oder Würmern; halte den Köder an einem Platz und bleib leise.',
      },
      fr: {
        name: 'Kit Carpe Tranquille',
        description: 'Un montage patient pour la carpe et le silure en eau calme : canne, moulinet et un fil clair invisible dans les étangs tranquilles.',
        baitTip: 'Pêchez les baies calmes à l’aube avec maïs, bouillettes ou vers ; gardez l’appât au même endroit et restez discret.',
      },
      es: {
        name: 'Kit Carpa Calma',
        description: 'Equipo paciente para carpa y siluro en agua tranquila: caña, carrete y una línea transparente invisible en estanques calmados.',
        baitTip: 'Pesca bahías tranquilas al amanecer con maíz, boilies o gusanos; mantén el cebo en un punto y guarda silencio.',
      },
      it: {
        name: 'Kit Carpa Calma',
        description: 'Attrezzatura paziente per carpa e siluro in acqua ferma: canna, mulinello e lenza chiara invisibile negli stagni tranquilli.',
        baitTip: 'Pesca baie tranquille all’alba con mais, boilies o vermi; tieni l’esca in un punto e resta silenzioso.',
      },
      ro: {
        name: 'Kit Crap Liniște',
        description: 'Echipament răbdător pentru crap și somn în apă stătătoare: lansetă, mulinetă și fir transparent, invizibil în iazurile liniștite.',
        baitTip: 'Pescuiește golfurile liniștite în zori cu porumb, boilies sau râme; ține nada într-un singur loc și fă liniște.',
      },
      tr: {
        name: 'Sazan Sakin Set',
        description: 'Durgun suda sazan ve yayın için sabırlı bir takım: kamış, makine ve sakin göletlerde görünmeyen şeffaf misina.',
        baitTip: 'Şafakta sakin koyları mısır, boilie veya solucanla avlayın; yemi tek noktada tutun ve sessiz kalın.',
      },
      cs: {
        name: 'Sada Kapr Klid',
        description: 'Trpělivá sestava na kapra a sumce ve stojaté vodě: prut, naviják a čirý vlasec, který v klidném rybníce není vidět.',
        baitTip: 'Rybář klidné zátoky za úsvitu na kukuřici, boilies nebo žížaly; drž nástrahu na jednom místě a buď potichu.',
      },
    },
  },
  {
    id: 'feeder-start',
    fishIds: ['bream', 'crucian', 'roach', 'tench'],
    items: [
      { productId: 'feeder-master-360', quantity: 1 },
      { productId: 'feeder-reel-4000', quantity: 1 },
      { productId: 'line-clear-025', quantity: 1 },
      { productId: 'fluoro-leader-025', quantity: 1 },
    ],
    content: {
      en: {
        name: 'Feeder Start Kit',
        description: 'A calm-water setup for bream, crucian, roach and tench: feeder rod, matching reel, clear line and a fluorocarbon leader.',
        baitTip: 'Mix groundbait with corn or maggots, cast to the same spot every time and watch the quiver tip.',
      },
      uk: {
        name: 'Набір «Фідер Старт»',
        description: 'Снасті для спокійної води під ляща, карася, плотву й лина: фідерне вудилище, відповідна котушка, прозора ліска та флюорокарбоновий поводок.',
        baitTip: 'Змішайте прикормку з кукурудзою чи опаришем, закидайте в одну точку й стежте за вершинкою.',
      },
    },
  },
  {
    id: 'storm-weather',
    fishIds: [],
    items: [
      { productId: 'storm-jacket', quantity: 1 },
      { productId: 'waterproof-bag', quantity: 1 },
    ],
    content: {
      en: {
        name: 'Storm Weather Kit',
        description: 'Stay dry and keep essentials safe when wind and rain roll in: a waterproof shell and a 20 L dry bag.',
        baitTip: 'In rain and wind fish brighter lures, try sheltered bays and keep phone and documents in the dry bag.',
      },
      uk: {
        name: 'Набір «Негода»',
        description: 'Залишайтеся сухими й бережіть речі, коли насувається вітер із дощем: водозахисна куртка та гермомішок на 20 л.',
        baitTip: 'У дощ і вітер беріть яскравіші приманки, обловлюйте затишні затоки, а телефон і документи тримайте в гермомішку.',
      },
      pl: {
        name: 'Zestaw Niepogoda',
        description: 'Pozostań suchy i chroń rzeczy, gdy nadchodzi wiatr z deszczem: wodoodporna kurtka i wodoszczelny worek 20 l.',
        baitTip: 'W deszczu i wietrze używaj jaśniejszych przynęt, obławiaj osłonięte zatoki, a telefon i dokumenty trzymaj w worku.',
      },
      de: {
        name: 'Sturmwetter-Set',
        description: 'Bleib trocken und schütze deine Sachen bei Wind und Regen: wasserfeste Jacke und ein 20-l-Trockenbeutel.',
        baitTip: 'Bei Regen und Wind hellere Köder führen, geschützte Buchten befischen und Handy sowie Papiere im Trockenbeutel halten.',
      },
      fr: {
        name: 'Kit Mauvais Temps',
        description: 'Restez au sec et protégez l’essentiel quand le vent et la pluie arrivent : veste imperméable et sac étanche de 20 l.',
        baitTip: 'Sous la pluie et le vent, utilisez des leurres plus clairs, prospectez les baies abritées et gardez téléphone et papiers au sec.',
      },
      es: {
        name: 'Kit Mal Tiempo',
        description: 'Mantente seco y protege lo esencial cuando llegan viento y lluvia: chaqueta impermeable y bolsa estanca de 20 l.',
        baitTip: 'Con lluvia y viento usa señuelos más claros, prueba bahías resguardadas y guarda móvil y documentos en la bolsa estanca.',
      },
      it: {
        name: 'Kit Maltempo',
        description: 'Resta asciutto e proteggi l’essenziale quando arrivano vento e pioggia: giacca impermeabile e sacca stagna da 20 l.',
        baitTip: 'Con pioggia e vento usa esche più chiare, prova baie riparate e tieni telefono e documenti nella sacca stagna.',
      },
      ro: {
        name: 'Kit Vreme Rea',
        description: 'Rămâi uscat și protejează lucrurile esențiale când vin vântul și ploaia: jachetă impermeabilă și geantă etanșă de 20 l.',
        baitTip: 'Pe ploaie și vânt folosește năluci mai deschise, încearcă golfurile adăpostite și ține telefonul și actele în geanta etanșă.',
      },
      tr: {
        name: 'Fırtına Havası Seti',
        description: 'Rüzgâr ve yağmur bastırınca kuru kalın ve önemli eşyalarınızı koruyun: su geçirmez ceket ve 20 l kuru çanta.',
        baitTip: 'Yağmur ve rüzgârda daha parlak yemler kullanın, korunaklı koyları deneyin; telefon ve belgeleri kuru çantada tutun.',
      },
      cs: {
        name: 'Sada Nepříznivé Počasí',
        description: 'Zůstaň v suchu a ochraň důležité věci, když přijdou vítr a déšť: nepromokavá bunda a suchý vak 20 l.',
        baitTip: 'V dešti a větru ber světlejší nástrahy, prohledej chráněné zátoky a telefon s doklady nech v suchém vaku.',
      },
    },
  },
];

export const kitIds: KitId[] = kitBases.map((kit) => kit.id);

export function getFish(language: LanguageCode): Fish[] {
  return fishIds.map((id) => ({
    id,
    name: fishContent[id][language]?.name ?? fishContent[id].en.name,
    hint: fishContent[id][language]?.hint ?? fishContent[id].en.hint,
  }));
}

export function getFishName(id: FishId, language: LanguageCode): string {
  return fishContent[id]?.[language]?.name ?? fishContent[id]?.en.name ?? id;
}

export function getFishHint(id: FishId, language: LanguageCode): string {
  return fishContent[id]?.[language]?.hint ?? fishContent[id]?.en.hint ?? '';
}

function kitPrice(items: KitItem[]): number {
  const catalog = getProducts('en');
  return items.reduce((sum, item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

export function getKits(language: LanguageCode): Kit[] {
  return kitBases.map((kit) => {
    const content = kit.content[language] ?? kit.content.en;
    return {
      id: kit.id,
      name: content.name,
      description: content.description,
      baitTip: content.baitTip,
      fishIds: kit.fishIds,
      items: kit.items,
      price: kitPrice(kit.items),
    };
  });
}

export function getKit(id: KitId, language: LanguageCode): Kit {
  const kits = getKits(language);
  return kits.find((kit) => kit.id === id) ?? kits[0];
}

export function kitFitsFish(kit: Kit, fishId: FishId | 'all'): boolean {
  return fishId === 'all' || kit.fishIds.length === 0 || kit.fishIds.includes(fishId);
}

export function getPrimaryKitForFish(fishId: FishId | 'all'): KitId {
  if (fishId === 'perch' || fishId === 'trout' || fishId === 'chub') return 'perch-light';
  if (fishId === 'carp' || fishId === 'catfish' || fishId === 'burbot') return 'carp-calm';
  if (fishId === 'bream' || fishId === 'crucian' || fishId === 'roach' || fishId === 'tench') {
    return 'feeder-start';
  }
  return 'pike-start';
}

export function isRainyWeather(code: number): boolean {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
}

export function weatherKey(code: number): TranslationKey {
  if (code === 0 || code === 1) return 'wmoClear';
  if (code === 2 || code === 3) return 'wmoCloudy';
  if (code === 45 || code === 48) return 'wmoFog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'wmoRain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'wmoSnow';
  if (code >= 95) return 'wmoStorm';
  return 'wmoCloudy';
}

/** 1–10 bite activity estimate from pressure, wind, rain and temperature. */
export function activityScore(weather: WaterWeather, pressureTrend: number): number {
  let score = 6;
  const drift = Math.abs(pressureTrend);
  if (drift <= 1) score += 1.2;
  else if (drift <= 2) score += 0.3;
  else if (drift >= 4) score -= 1.8;
  else score -= 0.8;

  if (weather.pressure >= 1008 && weather.pressure <= 1024) score += 0.8;
  else if (weather.pressure < 1000 || weather.pressure > 1032) score -= 1;

  if (weather.windSpeed >= 3 && weather.windSpeed <= 9) score += 1;
  else if (weather.windSpeed > 22) score -= 2.6;
  else if (weather.windSpeed > 14) score -= 1.2;

  if (weather.precipitation > 4) score -= 1.6;
  else if (weather.precipitation > 1) score -= 0.6;
  else if (weather.precipitation === 0) score += 0.4;

  if (weather.temperature >= 10 && weather.temperature <= 22) score += 1;
  else if (weather.temperature < 2 || weather.temperature > 30) score -= 1.4;

  if (weather.weatherCode >= 95) score -= 1.2;
  else if (weather.weatherCode >= 71 && weather.weatherCode <= 77) score -= 0.8;

  return Math.max(1, Math.min(10, Math.round(score)));
}

type WaterBodyBase = {
  id: string;
  type: WaterType;
  lat: number;
  lng: number;
  fishIds: FishId[];
  kitId: KitId;
  fallbackWeather: WaterWeather;
  name: Localized;
  region: Localized;
  description: Localized;
};

const waterbodyBases: WaterBodyBase[] = [
  {
    id: 'kyiv-reservoir',
    type: 'reservoir',
    lat: 50.77,
    lng: 30.47,
    fishIds: ['pike', 'perch', 'zander', 'catfish', 'bream', 'roach', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 14, pressure: 1012, windSpeed: 13, precipitation: 0, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Kyiv Reservoir', 'Київське водосховище'),
    region: localizeWithUk('Kyiv region', 'Київська область'),
    description: localizeWithUk(
      'The largest reservoir near Kyiv: wide water, lots of flooded snags and a strong pike and zander population.',
      'Найбільше водосховище біля Києва: широка вода, багато затоплених корчів, сильна популяція щуки та судака.',
    ),
  },
  {
    id: 'kaniv-reservoir',
    type: 'reservoir',
    lat: 49.75,
    lng: 31.47,
    fishIds: ['pike', 'zander', 'perch', 'carp', 'bream', 'roach', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 16, pressure: 1015, windSpeed: 10, precipitation: 0, cloudCover: 35, weatherCode: 1 },
    name: localizeWithUk('Kaniv Reservoir', 'Канівське водосховище'),
    region: localizeWithUk('Cherkasy region', 'Черкаська область'),
    description: localizeWithUk(
      'Calm open water with gentle drop-offs — comfortable for a first boat trip and classic spinning for pike and zander.',
      'Спокійна відкрита вода з плавними бровками — зручно для першого виходу на човні та класичного спінінгу на щуку й судака.',
    ),
  },
  {
    id: 'dnipro-rzhyshchiv',
    type: 'river',
    lat: 49.95,
    lng: 31.1,
    fishIds: ['pike', 'perch', 'zander', 'catfish', 'chub', 'asp', 'bream'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 15, pressure: 1013, windSpeed: 12, precipitation: 0.4, cloudCover: 50, weatherCode: 2 },
    name: localizeWithUk('Dnipro River — Rzhyshchiv', 'Дніпро — Ржищів'),
    region: localizeWithUk('Kyiv region', 'Київська область'),
    description: localizeWithUk(
      'A scenic stretch below the Kaniv dam: current, sandy spits and deep bends where perch and pike hold all season.',
      'Мальовнича ділянка нижче Канівської дамби: течія, піщані коси й глибокі повороти, де окунь і щука тримаються весь сезон.',
    ),
  },
  {
    id: 'dnister-zalishchyky',
    type: 'river',
    lat: 48.7,
    lng: 25.75,
    fishIds: ['trout', 'perch', 'pike', 'zander', 'chub', 'roach', 'burbot'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 12, pressure: 1018, windSpeed: 7, precipitation: 0.2, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Dnister River — Zalishchyky', 'Дністер — Заліщики'),
    region: localizeWithUk('Ternopil region', 'Тернопільська область'),
    description: localizeWithUk(
      'Clear, cool water in a deep canyon bend: the best beginner-friendly place for trout and light spinning.',
      'Чиста прохолодна вода в глибокому каньйоні: найкраще місце для новачка, щоб спробувати форель і легкий спінінг.',
    ),
  },
  {
    id: 'lake-svityaz',
    type: 'lake',
    lat: 51.48,
    lng: 23.85,
    fishIds: ['carp', 'perch', 'pike', 'catfish', 'bream', 'crucian', 'roach', 'tench'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 15, pressure: 1013, windSpeed: 9, precipitation: 0, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Lake Svityaz', 'Озеро Світязь'),
    region: localizeWithUk('Volyn region', 'Волинська область'),
    description: localizeWithUk(
      'Crystal-clear, deep lake with calm reed bays — perfect for a quiet float or feeder session for carp and perch.',
      'Кришталево чисте глибоке озеро з тихими очеретяними затоками — ідеально для спокійної поплавкової чи фідерної ловлі коропа й окуня.',
    ),
  },
  {
    id: 'southern-bug',
    type: 'river',
    lat: 49.1,
    lng: 28.4,
    fishIds: ['carp', 'catfish', 'zander', 'bream', 'crucian', 'tench', 'chub'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 18, pressure: 1011, windSpeed: 11, precipitation: 0, cloudCover: 30, weatherCode: 1 },
    name: localizeWithUk('Southern Bug River', 'Південний Буг'),
    region: localizeWithUk('Vinnytsia region', 'Вінницька область'),
    description: localizeWithUk(
      'Warm, slow-flowing river with granite outcrops and deep pools — calm-water fishing for carp and evening catfish.',
      'Тепла повільна річка з гранітними скелями та глибокими ямами — спокійна ловля коропа й вечірнього сома.',
    ),
  },
  {
    id: 'siverskyi-donets',
    type: 'river',
    lat: 49.03,
    lng: 37.57,
    fishIds: ['pike', 'perch', 'zander', 'chub', 'asp', 'roach', 'bream'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 13, pressure: 1016, windSpeed: 8, precipitation: 0, cloudCover: 50, weatherCode: 2 },
    name: localizeWithUk('Siverskyi Donets — Sviatohirsk', 'Сіверський Донець — Святогірськ'),
    region: localizeWithUk('Donetsk region', 'Донецька область'),
    description: localizeWithUk(
      'Picturesque river with chalk hills, fast runs and quiet backwaters: great for a spinning walk along the bank.',
      'Мальовнича річка з крейдяними пагорбами, швидкими перекатами й тихими заводями: чудово для спінінгової прогулянки берегом.',
    ),
  },
  {
    id: 'dnipro-buh-estuary',
    type: 'estuary',
    lat: 46.65,
    lng: 31.75,
    fishIds: ['zander', 'perch', 'pike', 'catfish', 'asp', 'bream', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 17, pressure: 1014, windSpeed: 15, precipitation: 0, cloudCover: 35, weatherCode: 1 },
    name: localizeWithUk('Dnipro-Buh Estuary', 'Дніпро-Бузький лиман'),
    region: localizeWithUk('Mykolaiv region', 'Миколаївська область'),
    description: localizeWithUk(
      'Wide brackish water with steady breeze: fish the sheltered shoreline for zander and perch, and watch the wind.',
      'Широка солонувата вода з рівним вітром: ловіть у затінених берегах судака й окуня та стежте за вітром.',
    ),
  },
  {
    id: 'kremenchuk-reservoir',
    type: 'reservoir',
    lat: 49.32,
    lng: 32.55,
    fishIds: ['pike', 'zander', 'perch', 'carp', 'catfish', 'bream', 'roach', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 16, pressure: 1014, windSpeed: 11, precipitation: 0, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Kremenchuk Reservoir', 'Кременчуцьке водосховище'),
    region: localizeWithUk('Poltava region', 'Полтавська область'),
    description: localizeWithUk(
      'The largest reservoir on the Dnipro: vast open water, deep channels and flooded riverbeds — classic zander trolling and pike spinning all season.',
      'Найбільше водосховище на Дніпрі: широка відкрита вода, глибокі канали й затоплені річища — класичне полювання на судака та щуку весь сезон.',
    ),
  },
  {
    id: 'dnipro-khortytsia',
    type: 'river',
    lat: 47.83,
    lng: 35.08,
    fishIds: ['zander', 'pike', 'perch', 'catfish', 'bream', 'roach', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 18, pressure: 1012, windSpeed: 12, precipitation: 0, cloudCover: 30, weatherCode: 1 },
    name: localizeWithUk('Dnipro River — Khortytsia', 'Дніпро — Хортиця'),
    region: localizeWithUk('Zaporizhzhia region', 'Запорізька область'),
    description: localizeWithUk(
      'A legendary stretch beside Khortytsia island: rocky ridges, strong current and deep holes where zander and catfish wait.',
      'Легендарна ділянка біля острова Хортиця: кам’янисті гряди, сильна течія та глибокі ями, де чатують судак і сом.',
    ),
  },
  {
    id: 'dnipro-kherson',
    type: 'river',
    lat: 46.64,
    lng: 32.62,
    fishIds: ['catfish', 'zander', 'carp', 'bream', 'roach', 'perch', 'crucian', 'asp'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 20, pressure: 1011, windSpeed: 10, precipitation: 0, cloudCover: 25, weatherCode: 1 },
    name: localizeWithUk('Dnipro River — Kherson', 'Дніпро — Херсон'),
    region: localizeWithUk('Kherson region', 'Херсонська область'),
    description: localizeWithUk(
      'The lower Dnipro with slow channels and wide floodplain lakes: warm-water fishing for carp, catfish and big bream.',
      'Нижній Дніпро з повільними протоками й широкими заплавними озерами: тепла вода, короп, сом і великий лящ.',
    ),
  },
  {
    id: 'lake-yalpuh',
    type: 'lake',
    lat: 45.5,
    lng: 28.72,
    fishIds: ['carp', 'crucian', 'bream', 'pike', 'perch', 'catfish', 'roach', 'tench'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 20, pressure: 1013, windSpeed: 9, precipitation: 0, cloudCover: 30, weatherCode: 1 },
    name: localizeWithUk('Lake Yalpuh', 'Озеро Ялпуг'),
    region: localizeWithUk('Odesa region', 'Одеська область'),
    description: localizeWithUk(
      'The largest natural freshwater lake in Ukraine: warm, food-rich water and a reputation for carp, crucian and bream.',
      'Найбільше природне прісне озеро України: тепла, багата на корм вода та слава коропового, карасиного й лящового водоймища.',
    ),
  },
  {
    id: 'lake-synevyr',
    type: 'lake',
    lat: 48.62,
    lng: 23.68,
    fishIds: ['trout'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 11, pressure: 1016, windSpeed: 6, precipitation: 0.5, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Lake Synevyr', 'Озеро Синевир'),
    region: localizeWithUk('Zakarpattia region', 'Закарпатська область'),
    description: localizeWithUk(
      'A mountain lake in the Carpathians surrounded by spruce forest: cold, clear water and a chance to meet wild trout — bring light tackle.',
      'Гірське озеро в Карпатах посеред смерекового лісу: холодна чиста вода й шанс зустріти дику форель — беріть легкі снасті.',
    ),
  },
  {
    id: 'ternopil-pond',
    type: 'lake',
    lat: 49.56,
    lng: 25.6,
    fishIds: ['pike', 'carp', 'crucian', 'bream', 'roach', 'perch', 'tench'],
    kitId: 'feeder-start',
    fallbackWeather: { temperature: 15, pressure: 1014, windSpeed: 10, precipitation: 0, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Ternopil Pond', 'Тернопільський став'),
    region: localizeWithUk('Ternopil region', 'Тернопільська область'),
    description: localizeWithUk(
      'A big pond on the Seret river right in the city: easy bank access, quiet bays with lilies and a strong carp and pike population.',
      'Велика водойма на річці Серет у самому місті: зручні підходи з берега, тихі затоки з лататтям, багато коропа й щуки.',
    ),
  },
  {
    id: 'prut-chernivtsi',
    type: 'river',
    lat: 48.29,
    lng: 25.93,
    fishIds: ['trout', 'chub', 'perch', 'pike', 'roach', 'burbot'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 13, pressure: 1017, windSpeed: 7, precipitation: 0.3, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Prut River — Chernivtsi', 'Прут — Чернівці'),
    region: localizeWithUk('Chernivtsi region', 'Чернівецька область'),
    description: localizeWithUk(
      'A fast Carpathian river with clear water and gravel runs: light spinning for trout and chub, plus pike in the slower backwaters.',
      'Швидка карпатська річка з чистою водою та гальковими перекатами: легкий спінінг на форель і головня, а в тихих заводях — щука.',
    ),
  },
  {
    id: 'desna-chernihiv',
    type: 'river',
    lat: 51.46,
    lng: 31.32,
    fishIds: ['pike', 'zander', 'perch', 'bream', 'chub', 'asp', 'catfish', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 14, pressure: 1015, windSpeed: 9, precipitation: 0, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Desna River — Chernihiv', 'Десна — Чернігів'),
    region: localizeWithUk('Chernihiv region', 'Чернігівська область'),
    description: localizeWithUk(
      'A wide, winding river with sandy beaches and deep bends near Chernihiv: pike and zander in the pits, chub and asp in the current.',
      'Широка звивиста річка з піщаними пляжами й глибокими поворотами біля Чернігова: щука і судак у ямах, головень і жерех на течії.',
    ),
  },
  {
    id: 'vorskla-poltava',
    type: 'river',
    lat: 49.59,
    lng: 34.55,
    fishIds: ['pike', 'zander', 'perch', 'bream', 'roach', 'chub', 'catfish', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 16, pressure: 1013, windSpeed: 10, precipitation: 0, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Vorskla River — Poltava', 'Ворскла — Полтава'),
    region: localizeWithUk('Poltava region', 'Полтавська область'),
    description: localizeWithUk(
      'A calm, scenic river with slow bends, oxbows and reed beds right by Poltava — comfortable for float, feeder and light spinning.',
      'Спокійна мальовнича річка з тихими вигинами, старицями й очеретом просто біля Полтави — зручно для поплавка, фідера й легкого спінінга.',
    ),
  },
  {
    id: 'seim-baturyn',
    type: 'river',
    lat: 51.34,
    lng: 32.88,
    fishIds: ['pike', 'zander', 'perch', 'bream', 'chub', 'asp', 'roach', 'catfish'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 15, pressure: 1014, windSpeed: 9, precipitation: 0.2, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Seim River — Baturyn', 'Сейм — Батурин'),
    region: localizeWithUk('Chernihiv region', 'Чернігівська область'),
    description: localizeWithUk(
      'A slow, meandering river with rich floodplain lakes near Baturyn: good pike and zander water, especially in autumn.',
      'Повільна звивиста річка з багатими заплавними озерами біля Батурина: добра вода для щуки й судака, особливо восени.',
    ),
  },
  {
    id: 'ros-korsun',
    type: 'river',
    lat: 49.42,
    lng: 31.25,
    fishIds: ['pike', 'perch', 'chub', 'roach', 'bream', 'carp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 15, pressure: 1014, windSpeed: 8, precipitation: 0, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Ros River — Korsun-Shevchenkivskyi', 'Рось — Корсунь-Шевченківський'),
    region: localizeWithUk('Cherkasy region', 'Черкаська область'),
    description: localizeWithUk(
      'A small, rocky river with fast riffles and deep pools: great for a light spinning walk for pike, perch and chub.',
      'Невелика кам’яниста річка зі швидкими перекатами й глибокими ямами: чудово для легкої спінінгової прогулянки на щуку, окуня й головня.',
    ),
  },
  {
    id: 'sasyk-lagoon',
    type: 'estuary',
    lat: 45.72,
    lng: 29.68,
    fishIds: ['zander', 'pike', 'perch', 'bream', 'crucian', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 19, pressure: 1013, windSpeed: 14, precipitation: 0, cloudCover: 30, weatherCode: 1 },
    name: localizeWithUk('Sasyk Lagoon', 'Лиман Сасик'),
    region: localizeWithUk('Odesa region', 'Одеська область'),
    description: localizeWithUk(
      'A large coastal lagoon near the Danube delta: brackish water, open wind-swept shores and a strong zander and pike population.',
      'Велика прибережна лагуна біля Дунайської дельти: солонувата вода, відкриті вітряні береги та сильна популяція судака й щуки.',
    ),
  },
  {
    id: 'dnister-khotyn',
    type: 'river',
    lat: 48.5,
    lng: 26.49,
    fishIds: ['pike', 'zander', 'perch', 'chub', 'bream', 'roach', 'catfish', 'carp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 14, pressure: 1016, windSpeed: 9, precipitation: 0.2, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Dnister River — Khotyn', 'Дністер — Хотин'),
    region: localizeWithUk('Chernivtsi region', 'Чернівецька область'),
    description: localizeWithUk(
      'A broad, calm stretch below the Khotyn fortress: deep pools and steep banks where pike, zander and chub bite all season.',
      'Широка спокійна ділянка під Хотинською фортецею: глибокі ями й круті береги, де щука, судак і головень клюють увесь сезон.',
    ),
  },
  {
    id: 'molochnyi-estuary',
    type: 'estuary',
    lat: 46.72,
    lng: 35.37,
    fishIds: ['zander', 'pike', 'perch', 'bream', 'roach', 'crucian'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 18, pressure: 1013, windSpeed: 13, precipitation: 0, cloudCover: 35, weatherCode: 1 },
    name: localizeWithUk('Molochnyi Estuary', 'Молочний лиман'),
    region: localizeWithUk('Zaporizhzhia region', 'Запорізька область'),
    description: localizeWithUk(
      'A shallow coastal estuary with reed islands and warm water: best in spring and autumn for zander, pike and large perch.',
      'Мілководний прибережний лиман з очеретяними островами й теплою водою: найкраще навесні та восени на судака, щуку й великого окуня.',
    ),
  },
  {
    id: 'siverskyi-donets-chuhuiv',
    type: 'river',
    lat: 49.84,
    lng: 36.69,
    fishIds: ['pike', 'perch', 'zander', 'chub', 'bream', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 14, pressure: 1015, windSpeed: 9, precipitation: 0, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Siverskyi Donets — Chuhuiv', 'Сіверський Донець — Чугуїв'),
    region: localizeWithUk('Kharkiv region', 'Харківська область'),
    description: localizeWithUk(
      'Wide forest bends and sandy banks near Chuhuiv: convenient access for spinning and feeder fishing for pike, perch and bream.',
      'Широкі лісові вигини й піщані береги біля Чугуєва: зручні підходи для спінінга й фідера на щуку, окуня та ляща.',
    ),
  },
  {
    id: 'stryi-river',
    type: 'river',
    lat: 49.25,
    lng: 23.85,
    fishIds: ['trout', 'chub', 'perch', 'pike', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 12, pressure: 1017, windSpeed: 7, precipitation: 0.4, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Stryi River — Stryi', 'Стрий — Стрий'),
    region: localizeWithUk('Lviv region', 'Львівська область'),
    description: localizeWithUk(
      'A clear foothill river with cold water and fast riffles: trout and chub in the current, pike in quiet pools.',
      'Чиста передгірська річка з холодною водою й швидкими перекатами: форель і головень на течії, щука в тихих ямах.',
    ),
  },
  {
    id: 'teteriv-zhytomyr',
    type: 'river',
    lat: 50.25,
    lng: 28.66,
    fishIds: ['pike', 'zander', 'perch', 'bream', 'chub', 'roach', 'catfish'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 15, pressure: 1014, windSpeed: 9, precipitation: 0, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Teteriv River — Zhytomyr', 'Тетерів — Житомир'),
    region: localizeWithUk('Zhytomyr region', 'Житомирська область'),
    description: localizeWithUk(
      'A calm river with granite outcrops and deep pools around Zhytomyr — classic spinning for pike and perch, and feeder fishing for bream.',
      'Спокійна річка з гранітними скелями й глибокими ямами навколо Житомира — класичний спінінг на щуку й окуня та фідер на ляща.',
    ),
  },
  /* ---------- Europe ---------- */
  {
    id: 'lake-mjosa',
    type: 'lake',
    lat: 60.72,
    lng: 10.75,
    fishIds: ['trout', 'perch', 'pike', 'burbot', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 9, pressure: 1010, windSpeed: 9, precipitation: 0.2, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Lake Mjøsa', 'Озеро Мйоса'),
    region: localizeWithUk('Innlandet, Norway', 'Іннландет, Норвегія'),
    description: localizeWithUk(
      'Norway’s largest lake with deep, cold water: trophy trout and perch, pike in the bays and burbot after dark.',
      'Найбільше озеро Норвегії з глибокою холодною водою: трофейна форель і окунь, щука в затоках та минь після заходу сонця.',
    ),
  },
  {
    id: 'lake-saimaa',
    type: 'lake',
    lat: 61.25,
    lng: 28.05,
    fishIds: ['pike', 'perch', 'zander', 'trout', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 10, pressure: 1012, windSpeed: 10, precipitation: 0.3, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Lake Saimaa', 'Озеро Саймаа'),
    region: localizeWithUk('Finnish Lakeland, Finland', 'Фінське поозер’я, Фінляндія'),
    description: localizeWithUk(
      'A labyrinth of forested islands and reeds: classic pike and perch water with zander in the deeper channels.',
      'Лабіринт лісистих островів і очерету: класична вода для щуки й окуня, а в глибших протоках — судак.',
    ),
  },
  {
    id: 'lake-vanern',
    type: 'lake',
    lat: 58.9,
    lng: 13.3,
    fishIds: ['pike', 'perch', 'zander', 'trout', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 10, pressure: 1011, windSpeed: 12, precipitation: 0.2, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Lake Vänern', 'Озеро Венерн'),
    region: localizeWithUk('Västra Götaland, Sweden', 'Вестра-Йоталанд, Швеція'),
    description: localizeWithUk(
      'Huge open water with rocky skerries: trolling for trout and zander, and pike spinning around the islands.',
      'Величезна відкрита вода з кам’янистими шхерами: тролінг на форель і судака та спінінг на щуку навколо островів.',
    ),
  },
  {
    id: 'loch-ness',
    type: 'lake',
    lat: 57.32,
    lng: -4.42,
    fishIds: ['trout', 'pike', 'perch', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 10, pressure: 1009, windSpeed: 11, precipitation: 0.6, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Loch Ness', 'Озеро Лох-Несс'),
    region: localizeWithUk('Highlands, United Kingdom', 'Гайлендс, Велика Британія'),
    description: localizeWithUk(
      'A deep, dark Highland loch: brown trout and perch along the shelves, pike in the shallower bays and stunning scenery.',
      'Глибоке темне озеро в Шотландському нагір’ї: струмкова форель і окунь уздовж бровок, щука в мілкіших затоках і неймовірні краєвиди.',
    ),
  },
  {
    id: 'lough-corrib',
    type: 'lake',
    lat: 53.45,
    lng: -9.35,
    fishIds: ['trout', 'pike', 'perch', 'roach', 'bream'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 11, pressure: 1011, windSpeed: 12, precipitation: 0.5, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Lough Corrib', 'Озеро Корріб'),
    region: localizeWithUk('County Galway, Ireland', 'Графство Голвей, Ірландія'),
    description: localizeWithUk(
      'A famous wild brown trout lake dotted with islands and limestone shoals: mayfly season brings trout, with pike and coarse fish in the bays.',
      'Відоме озеро дикої струмкової форелі з безліччю островів і вапнякових мілин: у сезон метелики ловлять форель, а в затоках — щуку й білу рибу.',
    ),
  },
  {
    id: 'ijsselmeer',
    type: 'lake',
    lat: 52.8,
    lng: 5.3,
    fishIds: ['zander', 'perch', 'pike', 'bream', 'roach', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 12, pressure: 1014, windSpeed: 14, precipitation: 0.3, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('IJsselmeer', 'Ісселмер'),
    region: localizeWithUk('Flevoland, Netherlands', 'Флеволанд, Нідерланди'),
    description: localizeWithUk(
      'A big shallow former sea bay: one of Europe’s best zander and perch fisheries, with pike along the reedy shoreline.',
      'Велика мілка колишня морська затока: одне з найкращих місць Європи для ловлі судака й окуня, а вздовж очерету — щука.',
    ),
  },
  {
    id: 'lake-balaton',
    type: 'lake',
    lat: 46.85,
    lng: 17.72,
    fishIds: ['pike', 'zander', 'carp', 'bream', 'perch', 'catfish', 'crucian'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 18, pressure: 1015, windSpeed: 10, precipitation: 0, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Lake Balaton', 'Озеро Балатон'),
    region: localizeWithUk('Transdanubia, Hungary', 'Задунайський край, Угорщина'),
    description: localizeWithUk(
      'A warm, silty Central European lake: feeder for bream and carp, and spinning for pike and zander around the reed beds.',
      'Тепле мулисте озеро Центральної Європи: фідер на ляща й коропа та спінінг на щуку й судака біля очеретяних заростей.',
    ),
  },
  {
    id: 'lake-geneva',
    type: 'lake',
    lat: 46.42,
    lng: 6.5,
    fishIds: ['trout', 'perch', 'pike', 'carp', 'burbot', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 13, pressure: 1014, windSpeed: 8, precipitation: 0.2, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Lake Geneva', 'Женевське озеро'),
    region: localizeWithUk('Vaud & Haute-Savoie, Switzerland / France', 'Во й Верхня Савойя, Швейцарія / Франція'),
    description: localizeWithUk(
      'A deep Alpine lake with clear water: perch and trout in the cold depths, pike close to the shore and burbot at night.',
      'Глибоке альпійське озеро з чистою водою: окунь і форель на глибині, щука біля берега та минь уночі.',
    ),
  },
  {
    id: 'danube-delta',
    type: 'estuary',
    lat: 45.2,
    lng: 29.5,
    fishIds: ['pike', 'zander', 'perch', 'catfish', 'carp', 'bream', 'crucian', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 19, pressure: 1013, windSpeed: 11, precipitation: 0.1, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Danube Delta', 'Дунайська дельта'),
    region: localizeWithUk('Tulcea County, Romania', 'Повіт Тулча, Румунія'),
    description: localizeWithUk(
      'A maze of channels, lakes and reeds where the Danube meets the Black Sea: prime pike, zander and catfish water, plus huge carp.',
      'Лабіринт проток, озер і очерету в місці, де Дунай впадає в Чорне море: чудова вода для щуки, судака й сома, а також величезного коропа.',
    ),
  },
  {
    id: 'lake-onega',
    type: 'lake',
    lat: 61.7,
    lng: 35.5,
    fishIds: ['pike', 'perch', 'zander', 'trout', 'burbot', 'bream', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 10, pressure: 1012, windSpeed: 10, precipitation: 0.4, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Lake Onega', 'Онезьке озеро'),
    region: localizeWithUk('Republic of Karelia, Russia', 'Республіка Карелія, Росія'),
    description: localizeWithUk(
      'A vast northern lake with rocky bays and forested islands: pike and perch everywhere, zander in deep water and burbot in the evening.',
      'Величезне північне озеро з кам’янистими затоками й лісистими островами: щука й окунь усюди, судак на глибині та минь увечері.',
    ),
  },
  {
    id: 'ebro-mequinenza',
    type: 'river',
    lat: 41.37,
    lng: 0.25,
    fishIds: ['catfish', 'zander', 'carp', 'pike', 'chub', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 22, pressure: 1015, windSpeed: 12, precipitation: 0, cloudCover: 20, weatherCode: 1 },
    name: localizeWithUk('Ebro River — Mequinenza', 'Ебро — Мекіненса'),
    region: localizeWithUk('Aragon, Spain', 'Арагон, Іспанія'),
    description: localizeWithUk(
      'A slow, warm reservoir section of the Ebro famous for giant catfish and zander, with strong carp and pike as a bonus.',
      'Повільна тепла ділянка Ебро з водосховищем, відома гігантськими сомами й судаком, а також сильним коропом і щукою.',
    ),
  },
  {
    id: 'lake-como',
    type: 'lake',
    lat: 46.0,
    lng: 9.26,
    fishIds: ['trout', 'perch', 'pike', 'carp', 'chub', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 15, pressure: 1015, windSpeed: 6, precipitation: 0.2, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Lake Como', 'Озеро Комо'),
    region: localizeWithUk('Lombardy, Italy', 'Ломбардія, Італія'),
    description: localizeWithUk(
      'A steep-sided Alpine lake with clear water: perch and trout in the deep bays, pike and chub closer to the banks.',
      'Альпійське озеро з крутими берегами й чистою водою: окунь і форель у глибоких затоках, щука й головень ближче до берега.',
    ),
  },
  {
    id: 'loire-tours',
    type: 'river',
    lat: 47.39,
    lng: 0.69,
    fishIds: ['pike', 'zander', 'carp', 'catfish', 'chub', 'bream', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 15, pressure: 1015, windSpeed: 10, precipitation: 0.2, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Loire River — Tours', 'Луара — Тур'),
    region: localizeWithUk('Centre-Val de Loire, France', 'Центр — Долина Луари, Франція'),
    description: localizeWithUk(
      'A wide, gentle river with sandbanks and islands: pike and zander in the channels, carp and catfish in the slow pools.',
      'Широка спокійна річка з піщаними мілинами й островами: щука і судак у протоках, короп і сом у тихих ямах.',
    ),
  },
  /* ---------- Asia ---------- */
  {
    id: 'lake-baikal',
    type: 'lake',
    lat: 53.5,
    lng: 108.0,
    fishIds: ['pike', 'perch', 'trout', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 4, pressure: 1022, windSpeed: 8, precipitation: 0.2, cloudCover: 45, weatherCode: 3 },
    name: localizeWithUk('Lake Baikal', 'Озеро Байкал'),
    region: localizeWithUk('Irkutsk Oblast, Russia', 'Іркутська область, Росія'),
    description: localizeWithUk(
      'The deepest lake on Earth: icy clear water, rocky shores and a chance at pike, perch and local trout, with burbot in the evenings.',
      'Найглибше озеро планети: кришталево чиста холодна вода, кам’янисті береги та шанс на щуку, окуня й місцеву форель, а ввечері — минь.',
    ),
  },
  {
    id: 'lake-khanka',
    type: 'lake',
    lat: 45.0,
    lng: 132.4,
    fishIds: ['pike', 'catfish', 'carp', 'bream', 'crucian', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 16, pressure: 1013, windSpeed: 10, precipitation: 0.1, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Lake Khanka', 'Озеро Ханка'),
    region: localizeWithUk('Primorsky Krai, Russia', 'Приморський край, Росія'),
    description: localizeWithUk(
      'A large border lake in the Amur basin: shallow reedy flats rich in pike, carp, crucian and catfish.',
      'Велике прикордонне озеро в басейні Амура: мілкі очеретяні мілини, багаті на щуку, коропа, карася й сома.',
    ),
  },
  {
    id: 'amur-khabarovsk',
    type: 'river',
    lat: 48.48,
    lng: 135.07,
    fishIds: ['pike', 'catfish', 'carp', 'chub', 'bream', 'asp'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 14, pressure: 1012, windSpeed: 11, precipitation: 0.2, cloudCover: 45, weatherCode: 3 },
    name: localizeWithUk('Amur River — Khabarovsk', 'Амур — Хабаровськ'),
    region: localizeWithUk('Khabarovsk Krai, Russia', 'Хабаровський край, Росія'),
    description: localizeWithUk(
      'A mighty border river with strong current and deep pools: catfish and carp in the backwaters, pike in the side channels and chub in the current.',
      'Могутня прикордонна річка з сильною течією та глибокими ямами: сом і короп у затоках, щука в бічних протоках і головень на течії.',
    ),
  },
  {
    id: 'lake-biwa',
    type: 'lake',
    lat: 35.2,
    lng: 136.1,
    fishIds: ['carp', 'crucian', 'catfish', 'trout', 'perch'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 18, pressure: 1013, windSpeed: 8, precipitation: 0, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Lake Biwa', 'Озеро Біва'),
    region: localizeWithUk('Shiga Prefecture, Japan', 'Префектура Сіґа, Японія'),
    description: localizeWithUk(
      'Japan’s largest ancient lake: clear water, reed-lined shores and traditional carp and crucian fishing, with trout in the colder season.',
      'Найбільше давнє озеро Японії: чиста вода, очеретяні береги й традиційна ловля коропа та карася, а в холодний сезон — форель.',
    ),
  },
  {
    id: 'yangtze-wuhan',
    type: 'river',
    lat: 30.59,
    lng: 114.3,
    fishIds: ['carp', 'catfish', 'bream', 'crucian', 'chub', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 22, pressure: 1010, windSpeed: 9, precipitation: 0.2, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Yangtze River — Wuhan', 'Янцзи — Ухань'),
    region: localizeWithUk('Hubei, China', 'Хубей, Китай'),
    description: localizeWithUk(
      'The middle Yangtze with its huge floodplain lakes: warm-water fishing for carp, catfish, bream and crucian at a slow, steady pace.',
      'Середня течія Янцзи з величезними заплавними озерами: тепла вода, короп, сом, лящ і карась у спокійному ритмі.',
    ),
  },
  {
    id: 'lake-issyk-kul',
    type: 'lake',
    lat: 42.45,
    lng: 77.25,
    fishIds: ['trout', 'perch', 'carp', 'chub'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 12, pressure: 1016, windSpeed: 10, precipitation: 0, cloudCover: 30, weatherCode: 1 },
    name: localizeWithUk('Lake Issyk-Kul', 'Озеро Іссик-Куль'),
    region: localizeWithUk('Issyk-Kul Region, Kyrgyzstan', 'Іссик-Кульська область, Киргизстан'),
    description: localizeWithUk(
      'An enormous mountain lake ringed by snow peaks: clear, slightly brackish water with trout and perch, and carp in the shallow bays.',
      'Величезне гірське озеро в оточенні снігових вершин: чиста, трохи солонувата вода з фореллю й окунем, а в мілких затоках — короп.',
    ),
  },
  {
    id: 'lake-sevan',
    type: 'lake',
    lat: 40.35,
    lng: 45.35,
    fishIds: ['trout', 'carp', 'perch', 'chub', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 11, pressure: 1015, windSpeed: 9, precipitation: 0.2, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Lake Sevan', 'Озеро Севан'),
    region: localizeWithUk('Gegharkunik, Armenia', 'Гегаркунік, Вірменія'),
    description: localizeWithUk(
      'A high-altitude Alpine lake famous for its endemic trout, with carp and perch in the warmer shallow bays.',
      'Високогірне альпійське озеро, відоме ендемічною фореллю, а в тепліших мілких затоках — короп і окунь.',
    ),
  },
  {
    id: 'mekong-luang-prabang',
    type: 'river',
    lat: 19.89,
    lng: 102.14,
    fishIds: ['catfish', 'carp', 'chub'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 28, pressure: 1008, windSpeed: 8, precipitation: 0.6, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Mekong River — Luang Prabang', 'Меконг — Луангпхабанг'),
    region: localizeWithUk('Luang Prabang, Laos', 'Луангпхабанг, Лаос'),
    description: localizeWithUk(
      'A warm tropical river with islands and rocky rapids: catfish in the deep pools and carp in the quieter channels.',
      'Тепла тропічна річка з островами й кам’янистими порогами: сом у глибоких ямах і короп у тихіших протоках.',
    ),
  },
  {
    id: 'dal-lake',
    type: 'lake',
    lat: 34.12,
    lng: 74.85,
    fishIds: ['carp', 'trout', 'catfish'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 14, pressure: 1013, windSpeed: 7, precipitation: 0.2, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Dal Lake — Srinagar', 'Озеро Дал — Срінагар'),
    region: localizeWithUk('Jammu and Kashmir, India', 'Джамму й Кашмір, Індія'),
    description: localizeWithUk(
      'An iconic Himalayan lake with houseboats and clear mountain water: carp and trout in the open water, catfish in the evening.',
      'Легендарне гімалайське озеро з човнами-будинками й чистою гірською водою: короп і форель на відкритій воді, сом увечері.',
    ),
  },
  /* ---------- Africa ---------- */
  {
    id: 'nile-aswan',
    type: 'river',
    lat: 24.09,
    lng: 32.9,
    fishIds: ['catfish', 'carp', 'bream', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 26, pressure: 1008, windSpeed: 10, precipitation: 0, cloudCover: 10, weatherCode: 1 },
    name: localizeWithUk('Nile River — Aswan', 'Ніл — Асуан'),
    region: localizeWithUk('Aswan Governorate, Egypt', 'Асуан, Єгипет'),
    description: localizeWithUk(
      'A wide desert river below the dam: slow, warm water with big catfish and carp, best fished at dusk.',
      'Широка пустельна річка нижче дамби: повільна тепла вода з великим сомом і коропом, найкраще ловити на сутінках.',
    ),
  },
  {
    id: 'lake-victoria',
    type: 'lake',
    lat: -2.5,
    lng: 32.9,
    fishIds: ['catfish', 'perch', 'carp'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 25, pressure: 1012, windSpeed: 9, precipitation: 0.3, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Lake Victoria — Mwanza', 'Озеро Вікторія — Мванза'),
    region: localizeWithUk('Mwanza, Tanzania', 'Мванза, Танзанія'),
    description: localizeWithUk(
      'Africa’s largest tropical lake: a vast freshwater expanse where catfish and perch hold near rocky shores and islands.',
      'Найбільше тропічне озеро Африки: неосяжна прісна вода, де сом і окунь тримаються біля скелястих берегів та островів.',
    ),
  },
  {
    id: 'vaal-parys',
    type: 'river',
    lat: -26.9,
    lng: 27.45,
    fishIds: ['carp', 'catfish', 'bream', 'crucian'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 22, pressure: 1015, windSpeed: 10, precipitation: 0.1, cloudCover: 25, weatherCode: 1 },
    name: localizeWithUk('Vaal River — Parys', 'Вааль — Паріс'),
    region: localizeWithUk('Free State, South Africa', 'Вільна держава, Південна Африка'),
    description: localizeWithUk(
      'A broad Highveld river with rocky rapids and slow pools: classic South African carp and catfish water, great on feeder and heavy float.',
      'Широка річка Вельду з кам’янистими порогами й повільними ямами: класична південноафриканська вода для коропа й сома, чудово на фідер і важкий поплавок.',
    ),
  },
  /* ---------- North America ---------- */
  {
    id: 'lake-superior',
    type: 'lake',
    lat: 47.7,
    lng: -87.5,
    fishIds: ['trout', 'pike', 'perch', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 5, pressure: 1018, windSpeed: 13, precipitation: 0.2, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Lake Superior', 'Озеро Верхнє'),
    region: localizeWithUk('Ontario / Minnesota, Canada & USA', 'Онтаріо / Міннесота, Канада та США'),
    description: localizeWithUk(
      'The largest and coldest of the Great Lakes: crystal-clear water, rocky shores and strong lake trout, pike and burbot.',
      'Найбільше й найхолодніше з Великих озер: кришталево чиста вода, скелясті береги та сильна озерна форель, щука й минь.',
    ),
  },
  {
    id: 'st-lawrence-quebec',
    type: 'river',
    lat: 47.0,
    lng: -70.8,
    fishIds: ['pike', 'zander', 'perch', 'trout', 'catfish', 'burbot', 'carp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 9, pressure: 1014, windSpeed: 11, precipitation: 0.2, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('St. Lawrence River — Quebec', 'Річка Святого Лаврентія — Квебек'),
    region: localizeWithUk('Quebec, Canada', 'Квебек, Канада'),
    description: localizeWithUk(
      'A wide freshwater stretch of the St. Lawrence: walleye and pike around the islands, perch schools and catfish in the slower channels.',
      'Широка прісноводна ділянка Святого Лаврентія: судак і щука навколо островів, зграї окуня та сом у повільніших протоках.',
    ),
  },
  {
    id: 'lake-winnipeg',
    type: 'lake',
    lat: 52.5,
    lng: -97.5,
    fishIds: ['zander', 'pike', 'perch', 'catfish', 'carp', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 7, pressure: 1015, windSpeed: 14, precipitation: 0.1, cloudCover: 45, weatherCode: 3 },
    name: localizeWithUk('Lake Winnipeg', 'Озеро Вінніпег'),
    region: localizeWithUk('Manitoba, Canada', 'Манітоба, Канада'),
    description: localizeWithUk(
      'A vast windswept prairie lake famous for huge walleye and pike, with perch, carp and burbot as regular by-catch.',
      'Величезне продувне озеро прерій, відоме величезним судаком і щукою, а також окунем, коропом і минем як постійним приловом.',
    ),
  },
  {
    id: 'mississippi-st-louis',
    type: 'river',
    lat: 38.63,
    lng: -90.2,
    fishIds: ['catfish', 'carp', 'bream', 'zander', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 14, pressure: 1015, windSpeed: 10, precipitation: 0.1, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Mississippi River — St. Louis', 'Міссісіпі — Сент-Луїс'),
    region: localizeWithUk('Missouri, USA', 'Міссурі, США'),
    description: localizeWithUk(
      'The great river of North America: slow bends and wing dams hold big catfish, carp and walleye, best fished on heavy tackle and fresh bait.',
      'Велика річка Північної Америки: повільні вигини й дамби тримають великого сома, коропа й судака — найкраще на міцні снасті та свіжу наживку.',
    ),
  },
  {
    id: 'yellowstone-river',
    type: 'river',
    lat: 45.78,
    lng: -108.5,
    fishIds: ['trout'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 10, pressure: 1013, windSpeed: 9, precipitation: 0.2, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Yellowstone River', 'Єллоустон'),
    region: localizeWithUk('Montana, USA', 'Монтана, США'),
    description: localizeWithUk(
      'A wild mountain river with riffles and undercut banks: clear cold water for trout on light tackle.',
      'Дика гірська річка з перекатами й підмитими берегами: чиста холодна вода для форелі на легкі снасті.',
    ),
  },
  {
    id: 'lake-mead',
    type: 'reservoir',
    lat: 36.1,
    lng: -114.4,
    fishIds: ['carp', 'catfish', 'trout'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 24, pressure: 1010, windSpeed: 10, precipitation: 0, cloudCover: 10, weatherCode: 1 },
    name: localizeWithUk('Lake Mead', 'Озеро Мід'),
    region: localizeWithUk('Nevada / Arizona, USA', 'Невада / Аризона, США'),
    description: localizeWithUk(
      'A huge desert reservoir on the Colorado River: warm deep water with carp and catfish, and trout near the dam in the cooler months.',
      'Величезне пустельне водосховище на річці Колорадо: тепла глибока вода з коропом і сомом, а біля дамби в прохолодні місяці — форель.',
    ),
  },
  /* ---------- South America ---------- */
  {
    id: 'lake-titicaca',
    type: 'lake',
    lat: -15.9,
    lng: -69.4,
    fishIds: ['trout', 'catfish', 'carp'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 12, pressure: 1016, windSpeed: 9, precipitation: 0.2, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Lake Titicaca', 'Озеро Тітікака'),
    region: localizeWithUk('Puno / La Paz, Peru & Bolivia', 'Пуно / Ла-Пас, Перу та Болівія'),
    description: localizeWithUk(
      'The highest navigable lake in the world: cold, bright mountain water with trout, catfish and carp near the reed islands.',
      'Найвище судноплавне озеро світу: холодна яскрава гірська вода з фореллю, сомом і коропом біля очеретяних островів.',
    ),
  },
  {
    id: 'limay-neuquen',
    type: 'river',
    lat: -39.0,
    lng: -69.0,
    fishIds: ['trout', 'perch'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 11, pressure: 1014, windSpeed: 12, precipitation: 0.1, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Limay River — Neuquén', 'Лімай — Неукен'),
    region: localizeWithUk('Neuquén, Argentina', 'Неукен, Аргентина'),
    description: localizeWithUk(
      'A Patagonian river with cold, fast water and big brown and rainbow trout — a dream for light spinning and fly tackle.',
      'Патагонська річка з холодною швидкою водою та великою струмковою й райдужною фореллю — мрія для легкого спінінга й нахлисту.',
    ),
  },
  {
    id: 'parana-santa-fe',
    type: 'river',
    lat: -31.65,
    lng: -60.7,
    fishIds: ['catfish', 'carp', 'bream'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 22, pressure: 1012, windSpeed: 10, precipitation: 0.3, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Paraná River — Santa Fe', 'Парана — Санта-Фе'),
    region: localizeWithUk('Santa Fe, Argentina', 'Санта-Фе, Аргентина'),
    description: localizeWithUk(
      'A mighty South American river with sandy islands and deep channels: big catfish and carp in the slow water, best at dawn and dusk.',
      'Могутня південноамериканська річка з піщаними островами й глибокими протоками: великий сом і короп у повільній воді, найкраще на світанку й сутінках.',
    ),
  },
  {
    id: 'amazon-manaus',
    type: 'river',
    lat: -3.1,
    lng: -60.0,
    fishIds: ['catfish', 'perch'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 27, pressure: 1008, windSpeed: 7, precipitation: 0.4, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Amazon River — Manaus', 'Амазонка — Манаус'),
    region: localizeWithUk('Amazonas, Brazil', 'Амазонас, Бразилія'),
    description: localizeWithUk(
      'A warm giant river with flooded forests and backwaters: peacock bass (tropical perch) smashing lures and catfish on the bottom at night.',
      'Тепла велетенська річка із затопленими лісами й затоками: павичевий окунь (тропічний перч) атакує приманки, а вночі на дні — сом.',
    ),
  },
  /* ---------- Oceania ---------- */
  {
    id: 'murray-renmark',
    type: 'river',
    lat: -34.17,
    lng: 140.75,
    fishIds: ['carp', 'perch', 'trout', 'catfish'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 19, pressure: 1015, windSpeed: 11, precipitation: 0, cloudCover: 25, weatherCode: 1 },
    name: localizeWithUk('Murray River — Renmark', 'Мюррей — Ренмарк'),
    region: localizeWithUk('South Australia, Australia', 'Південна Австралія, Австралія'),
    description: localizeWithUk(
      'Australia’s great river with red-gum banks and slow bends: carp and golden perch are the main catch, with trout in the cooler upper reaches.',
      'Велика річка Австралії з евкаліптовими берегами й повільними вигинами: основна здобич — короп і золотий окунь, а у прохолодніших верхів’ях — форель.',
    ),
  },
  {
    id: 'lake-taupo',
    type: 'lake',
    lat: -38.8,
    lng: 175.9,
    fishIds: ['trout', 'perch'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 13, pressure: 1013, windSpeed: 10, precipitation: 0.3, cloudCover: 45, weatherCode: 3 },
    name: localizeWithUk('Lake Taupo', 'Озеро Таупо'),
    region: localizeWithUk('Waikato, New Zealand', 'Ваїкато, Нова Зеландія'),
    description: localizeWithUk(
      'A volcanic lake in the North Island famous worldwide for wild rainbow and brown trout: crystal-clear water and light-tackle spinning or fly.',
      'Вулканічне озеро на Північному острові, всесвітньо відоме дикою райдужною та струмковою фореллю: чиста вода, легкий спінінг або нахлист.',
    ),
  },
  /* ---------- More popular waters: Europe ---------- */
  {
    id: 'lake-bled',
    type: 'lake',
    lat: 46.36,
    lng: 14.09,
    fishIds: ['trout', 'pike', 'perch', 'carp'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 8, pressure: 1018, windSpeed: 5, precipitation: 0.2, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Lake Bled', 'Озеро Блед'),
    region: localizeWithUk('Upper Carniola, Slovenia', 'Верхня Крайна, Словенія'),
    description: localizeWithUk(
      'A picture-postcard Alpine lake with a tiny island and emerald water: clear-water perch and pike, plus trout and carp.',
      'Живописне альпійське озеро з острівцем посередині й смарагдовою водою: окунь і щука в прозорій воді, а також форель і короп.',
    ),
  },
  {
    id: 'lake-ohrid',
    type: 'lake',
    lat: 41.03,
    lng: 20.8,
    fishIds: ['trout', 'carp', 'perch', 'chub', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 11, pressure: 1017, windSpeed: 6, precipitation: 0.2, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Lake Ohrid', 'Озеро Охрид'),
    region: localizeWithUk('North Macedonia & Albania', 'Північна Македонія та Албанія'),
    description: localizeWithUk(
      'One of Europe’s oldest and deepest lakes, a UNESCO site: endemic trout, big carp and perch along the rocky shores.',
      'Одне з найстаріших і найглибших озер Європи, спадщина ЮНЕСКО: ендемічна форель, великий короп і окунь уздовж скелястих берегів.',
    ),
  },
  {
    id: 'lake-garda',
    type: 'lake',
    lat: 45.6,
    lng: 10.68,
    fishIds: ['trout', 'pike', 'perch', 'carp', 'tench'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 11, pressure: 1018, windSpeed: 6, precipitation: 0.1, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Lake Garda', 'Озеро Гарда'),
    region: localizeWithUk('Northern Italy', 'Північна Італія'),
    description: localizeWithUk(
      'Italy’s largest lake, framed by mountains: clear water for perch and trout, with pike and carp in the bays.',
      'Найбільше озеро Італії в оточенні гір: прозора вода для окуня й форелі, а в затоках — щука та короп.',
    ),
  },
  {
    id: 'lake-constance',
    type: 'lake',
    lat: 47.6,
    lng: 9.4,
    fishIds: ['trout', 'perch', 'pike', 'zander', 'burbot', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 6, pressure: 1021, windSpeed: 9, precipitation: 0.3, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Lake Constance', 'Боденське озеро'),
    region: localizeWithUk('Germany, Austria & Switzerland', 'Німеччина, Австрія та Швейцарія'),
    description: localizeWithUk(
      'A huge border lake on the Rhine: perch and trout, pike and zander in the deep bays, burbot on winter evenings.',
      'Величезне прикордонне озеро на Рейні: окунь і форель, щука та судак у глибоких затоках, минь зимовими вечорами.',
    ),
  },
  {
    id: 'lake-neusiedl',
    type: 'lake',
    lat: 47.75,
    lng: 16.75,
    fishIds: ['pike', 'zander', 'carp', 'catfish', 'bream'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 4, pressure: 1019, windSpeed: 10, precipitation: 0.1, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Lake Neusiedl', 'Озеро Нойзідль'),
    region: localizeWithUk('Burgenland, Austria & Hungary', 'Бургенланд, Австрія та Угорщина'),
    description: localizeWithUk(
      'A shallow steppe lake ringed by reeds: famous pike and zander water, with carp and catfish in the warm summer months.',
      'Мілке степове озеро в очереті: відома вода для щуки й судака, а в теплі літні місяці — короп і сом.',
    ),
  },
  {
    id: 'lake-vattern',
    type: 'lake',
    lat: 58.2,
    lng: 14.5,
    fishIds: ['trout', 'pike', 'perch', 'burbot', 'zander'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 2, pressure: 1015, windSpeed: 12, precipitation: 0.2, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Lake Vättern', 'Озеро Веттерн'),
    region: localizeWithUk('Sweden', 'Швеція'),
    description: localizeWithUk(
      'A deep, cold Swedish lake with rocky islands: trolling for big trout, pike around the skerries and burbot after dark.',
      'Глибоке холодне шведське озеро з кам’янистими островами: тролінг на велику форель, щука біля шхер і минь після заходу сонця.',
    ),
  },
  {
    id: 'lake-peipus',
    type: 'lake',
    lat: 58.7,
    lng: 27.5,
    fishIds: ['pike', 'perch', 'zander', 'bream', 'roach', 'catfish'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -1, pressure: 1018, windSpeed: 9, precipitation: 0.3, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Lake Peipus', 'Чудське озеро'),
    region: localizeWithUk('Estonia & Russia', 'Естонія та Росія'),
    description: localizeWithUk(
      'A vast shallow border lake: one of the best pike and zander fisheries in the Baltics, with huge bream in the open water.',
      'Величезне мілке прикордонне озеро: одне з найкращих місць Балтії для щуки й судака, а на відкритій воді — великий лящ.',
    ),
  },
  {
    id: 'lake-ladoga',
    type: 'lake',
    lat: 60.8,
    lng: 31.5,
    fishIds: ['pike', 'perch', 'zander', 'trout', 'bream', 'roach', 'burbot', 'catfish'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -2, pressure: 1016, windSpeed: 11, precipitation: 0.4, cloudCover: 75, weatherCode: 3 },
    name: localizeWithUk('Lake Ladoga', 'Ладозьке озеро'),
    region: localizeWithUk('Leningrad Region, Russia', 'Ленінградська область, Росія'),
    description: localizeWithUk(
      'Europe’s largest lake: rugged rocky shores and wind-swept open water with pike, zander, lake trout and big bream.',
      'Найбільше озеро Європи: скелясті береги й відкрита вітряна вода з щукою, судаком, озерною фореллю та великим лящем.',
    ),
  },
  {
    id: 'vltava-prague',
    type: 'river',
    lat: 50.08,
    lng: 14.42,
    fishIds: ['pike', 'zander', 'perch', 'carp', 'catfish', 'chub', 'bream'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 4, pressure: 1019, windSpeed: 7, precipitation: 0.2, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Vltava River — Prague', 'Влтава — Прага'),
    region: localizeWithUk('Czechia', 'Чехія'),
    description: localizeWithUk(
      'The river running through the heart of Prague: zander and pike in the city stretches, carp and chub in the calmer pools.',
      'Річка, що протікає серцем Праги: судак і щука в міських ділянках, короп і головень у спокійніших ямах.',
    ),
  },
  {
    id: 'danube-budapest',
    type: 'river',
    lat: 47.5,
    lng: 19.05,
    fishIds: ['pike', 'zander', 'catfish', 'carp', 'bream', 'asp', 'chub'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 4, pressure: 1020, windSpeed: 9, precipitation: 0.2, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Danube River — Budapest', 'Дунай — Будапешт'),
    region: localizeWithUk('Hungary', 'Угорщина'),
    description: localizeWithUk(
      'The Danube below the bridges of Budapest: strong current, deep pools and a mix of zander, catfish and carp.',
      'Дунай під мостами Будапешта: сильна течія, глибокі ями та судак, сом і короп.',
    ),
  },
  {
    id: 'rhine-cologne',
    type: 'river',
    lat: 50.94,
    lng: 6.96,
    fishIds: ['zander', 'pike', 'perch', 'catfish', 'carp', 'bream', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 6, pressure: 1020, windSpeed: 10, precipitation: 0.2, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Rhine River — Cologne', 'Рейн — Кельн'),
    region: localizeWithUk('North Rhine-Westphalia, Germany', 'Північний Рейн-Вестфалія, Німеччина'),
    description: localizeWithUk(
      'A big shipping river with rock groynes and deep channels: zander, pike and perch hold tight to structure, with big catfish below the dams.',
      'Велика судноплавна річка з кам’яними бунами й глибокими каналами: судак, щука й окунь тримаються структури, а під греблями — великий сом.',
    ),
  },
  {
    id: 'seine-paris',
    type: 'river',
    lat: 48.85,
    lng: 2.35,
    fishIds: ['pike', 'zander', 'perch', 'carp', 'catfish', 'bream', 'chub'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 6, pressure: 1019, windSpeed: 8, precipitation: 0.2, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Seine River — Paris', 'Сена — Париж'),
    region: localizeWithUk('Île-de-France, France', 'Іль-де-Франс, Франція'),
    description: localizeWithUk(
      'The Seine inside Paris: an unexpected urban fishery where zander and pike patrol the quays and carp feed in the calm reaches.',
      'Сена в самому Парижі: несподіване міське рибальство, де судак і щука полюють уздовж набережних, а короп годується на спокійних плесах.',
    ),
  },
  {
    id: 'thames-london',
    type: 'river',
    lat: 51.5,
    lng: -0.1,
    fishIds: ['pike', 'perch', 'zander', 'carp', 'bream', 'chub', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 7, pressure: 1016, windSpeed: 11, precipitation: 0.3, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('River Thames — London', 'Темза — Лондон'),
    region: localizeWithUk('England, United Kingdom', 'Англія, Велика Британія'),
    description: localizeWithUk(
      'A tidal city river famous for big pike through winter, plus perch, bream and chub in the quieter backwaters.',
      'Припливна міська річка, відома великою щукою взимку, а також окунем, лящем і головнем у тихіших затоках.',
    ),
  },
  {
    id: 'lake-annecy',
    type: 'lake',
    lat: 45.85,
    lng: 6.17,
    fishIds: ['trout', 'perch', 'pike', 'carp', 'burbot'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 8, pressure: 1021, windSpeed: 5, precipitation: 0.2, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Lake Annecy', 'Озеро Ансі'),
    region: localizeWithUk('Haute-Savoie, France', 'Верхня Савойя, Франція'),
    description: localizeWithUk(
      'One of the cleanest lakes in Europe, set among the Alps: clear water for trout and perch, with pike closer to the shore.',
      'Одне з найчистіших озер Європи серед Альп: прозора вода для форелі й окуня, а ближче до берега — щука.',
    ),
  },
  {
    id: 'lake-skadar',
    type: 'lake',
    lat: 42.17,
    lng: 19.3,
    fishIds: ['carp', 'catfish', 'pike', 'perch', 'bream', 'crucian'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 12, pressure: 1018, windSpeed: 8, precipitation: 0.3, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Lake Skadar', 'Озеро Скадар'),
    region: localizeWithUk('Montenegro & Albania', 'Чорногорія та Албанія'),
    description: localizeWithUk(
      'The largest lake in the Balkans, dotted with karst islands and lotus fields: rich carp, catfish and pike water.',
      'Найбільше озеро Балкан з карстовими острівцями й полями лотоса: багата вода для коропа, сома й щуки.',
    ),
  },
  {
    id: 'lake-windermere',
    type: 'lake',
    lat: 54.36,
    lng: -2.94,
    fishIds: ['trout', 'pike', 'perch', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 8, pressure: 1013, windSpeed: 11, precipitation: 0.4, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Windermere', 'Озеро Віндермір'),
    region: localizeWithUk('Lake District, United Kingdom', 'Озерний край, Велика Британія'),
    description: localizeWithUk(
      'England’s largest natural lake with wooded shores and rocky bays: trout and perch on light tackle, pike in the weed beds.',
      'Найбільше природне озеро Англії з лісистими берегами й кам’янистими затоками: форель і окунь на легкі снасті, щука у водоростях.',
    ),
  },
  /* ---------- More popular waters: Asia ---------- */
  {
    id: 'lake-khovsgol',
    type: 'lake',
    lat: 51.0,
    lng: 100.5,
    fishIds: ['trout', 'pike', 'perch', 'burbot'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: -14, pressure: 1030, windSpeed: 5, precipitation: 0.1, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Lake Khövsgöl', 'Озеро Хубсугул'),
    region: localizeWithUk('Khövsgöl, Mongolia', 'Хувсгел, Монголія'),
    description: localizeWithUk(
      'A pristine mountain lake in northern Mongolia, often called the younger sister of Baikal: clear cold water with trout, pike and perch.',
      'Незаймане гірське озеро на півночі Монголії, яке звуть молодшою сестрою Байкалу: чиста холодна вода з фореллю, щукою й окунем.',
    ),
  },
  {
    id: 'lake-balkhash',
    type: 'lake',
    lat: 46.5,
    lng: 74.5,
    fishIds: ['zander', 'carp', 'catfish', 'bream', 'roach', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -5, pressure: 1028, windSpeed: 9, precipitation: 0.2, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Lake Balkhash', 'Озеро Балхаш'),
    region: localizeWithUk('Kazakhstan', 'Казахстан'),
    description: localizeWithUk(
      'A huge half-fresh, half-salt steppe lake: strong zander, carp and catfish fishing along the sandy shores.',
      'Величезне напівпрісне, напівсолоне степове озеро: сильний судак, короп і сом уздовж піщаних берегів.',
    ),
  },
  {
    id: 'lake-toba',
    type: 'lake',
    lat: 2.68,
    lng: 98.88,
    fishIds: ['carp', 'catfish', 'perch'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 26, pressure: 1010, windSpeed: 6, precipitation: 0.5, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Lake Toba', 'Озеро Тоба'),
    region: localizeWithUk('North Sumatra, Indonesia', 'Північна Суматра, Індонезія'),
    description: localizeWithUk(
      'The world’s largest volcanic lake, with steep green shores and a huge island in the middle: warm-water carp and catfish.',
      'Найбільше вулканічне озеро світу з крутими зеленими берегами й величезним островом посередині: тепла вода, короп і сом.',
    ),
  },
  {
    id: 'tonle-sap',
    type: 'lake',
    lat: 13.0,
    lng: 104.0,
    fishIds: ['catfish', 'carp', 'perch', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 28, pressure: 1010, windSpeed: 7, precipitation: 0.3, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Tonlé Sap', 'Тонлесап'),
    region: localizeWithUk('Cambodia', 'Камбоджа'),
    description: localizeWithUk(
      'A great seasonal lake and river system in Cambodia: flooded forests teeming with catfish and carp, best fished from a boat.',
      'Велике сезонне озеро й річкова система Камбоджі: затоплені ліси, повні сомів і коропів, найкраще ловити з човна.',
    ),
  },
  {
    id: 'ganges-varanasi',
    type: 'river',
    lat: 25.32,
    lng: 83.0,
    fishIds: ['catfish', 'carp', 'chub', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 22, pressure: 1014, windSpeed: 5, precipitation: 0.1, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Ganges River — Varanasi', 'Ганг — Варанасі'),
    region: localizeWithUk('Uttar Pradesh, India', 'Уттар-Прадеш, Індія'),
    description: localizeWithUk(
      'The sacred river at Varanasi: slow, broad and warm, with big catfish in the pools and carp along the ghats.',
      'Священна річка у Варанасі: повільна, широка й тепла, з великим сомом у ямах і коропом уздовж гхатів.',
    ),
  },
  {
    id: 'mekong-delta',
    type: 'estuary',
    lat: 10.0,
    lng: 106.0,
    fishIds: ['catfish', 'carp', 'perch', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 27, pressure: 1010, windSpeed: 9, precipitation: 0.4, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Mekong Delta', 'Дельта Меконгу'),
    region: localizeWithUk('Southern Vietnam', 'Південний В’єтнам'),
    description: localizeWithUk(
      'A maze of warm brown channels and coconut palms: giant catfish, carp and perch in the slow tidal water.',
      'Лабіринт теплих каламутних проток і кокосових пальм: гігантський сом, короп і окунь у повільній припливній воді.',
    ),
  },
  {
    id: 'red-river-hanoi',
    type: 'river',
    lat: 21.03,
    lng: 105.85,
    fishIds: ['catfish', 'carp', 'chub'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 20, pressure: 1015, windSpeed: 7, precipitation: 0.3, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Red River — Hanoi', 'Червона річка — Ханой'),
    region: localizeWithUk('Vietnam', 'В’єтнам'),
    description: localizeWithUk(
      'A wide tropical river crossed by Hanoi’s bridges: strong current, sandbanks and good catfish and carp fishing at dusk.',
      'Широка тропічна річка під мостами Ханоя: сильна течія, піщані мілини та добра ловля сома й коропа на сутінках.',
    ),
  },
  {
    id: 'irrawaddy-mandalay',
    type: 'river',
    lat: 21.9,
    lng: 96.1,
    fishIds: ['catfish', 'carp', 'perch'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 24, pressure: 1013, windSpeed: 6, precipitation: 0.2, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Irrawaddy River — Mandalay', 'Іраваді — Мандалай'),
    region: localizeWithUk('Mandalay Region, Myanmar', 'Область Мандалай, М’янма'),
    description: localizeWithUk(
      'Myanmar’s great river with wide sandy bends: slow warm water holding big catfish and carp.',
      'Велика річка М’янми з широкими піщаними вигинами: повільна тепла вода з великим сомом і коропом.',
    ),
  },
  {
    id: 'lake-inle',
    type: 'lake',
    lat: 20.55,
    lng: 96.9,
    fishIds: ['catfish', 'carp', 'perch'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 21, pressure: 1014, windSpeed: 5, precipitation: 0.2, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Lake Inle', 'Озеро Інле'),
    region: localizeWithUk('Shan State, Myanmar', 'Шан, М’янма'),
    description: localizeWithUk(
      'A shallow mountain lake famous for floating gardens and leg-rowing fishermen: carp and catfish among the reeds.',
      'Мілке гірське озеро, відоме плавучими городами й рибалками, що гребуть ногою: короп і сом серед очерету.',
    ),
  },
  {
    id: 'volga-delta',
    type: 'estuary',
    lat: 46.2,
    lng: 48.0,
    fishIds: ['catfish', 'carp', 'zander', 'perch', 'bream', 'asp', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 2, pressure: 1022, windSpeed: 12, precipitation: 0.2, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Volga Delta', 'Дельта Волги'),
    region: localizeWithUk('Astrakhan Region, Russia', 'Астраханська область, Росія'),
    description: localizeWithUk(
      'A legendary network of channels and reed islands where the Volga meets the Caspian: huge catfish, carp, zander and asp.',
      'Легендарна мережа проток і очеретяних островів, де Волга впадає в Каспій: величезний сом, короп, судак і жерех.',
    ),
  },
  {
    id: 'ob-novosibirsk',
    type: 'river',
    lat: 55.0,
    lng: 82.9,
    fishIds: ['pike', 'perch', 'zander', 'burbot', 'bream', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -12, pressure: 1028, windSpeed: 8, precipitation: 0.3, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Ob River — Novosibirsk', 'Об — Новосибірськ'),
    region: localizeWithUk('Novosibirsk Oblast, Russia', 'Новосибірська область, Росія'),
    description: localizeWithUk(
      'A mighty Siberian river with deep winter holes: pike, perch and zander, plus burbot under the ice.',
      'Могутня сибірська річка з глибокими зимовими ямами: щука, окунь і судак, а під кригою — минь.',
    ),
  },
  {
    id: 'sea-of-galilee',
    type: 'lake',
    lat: 32.8,
    lng: 35.6,
    fishIds: ['carp', 'catfish', 'perch', 'bream'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 18, pressure: 1016, windSpeed: 9, precipitation: 0.2, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Sea of Galilee', 'Озеро Кінерет'),
    region: localizeWithUk('Northern District, Israel', 'Північний округ, Ізраїль'),
    description: localizeWithUk(
      'A warm freshwater lake below the Golan Heights: famous for carp and catfish, with perch along the rocky shore.',
      'Тепле прісноводне озеро під Голанськими висотами: відоме коропом і сомом, а вздовж скелястого берега — окунь.',
    ),
  },
  {
    id: 'lake-beysehir',
    type: 'lake',
    lat: 37.75,
    lng: 31.5,
    fishIds: ['carp', 'pike', 'zander', 'perch', 'catfish'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 6, pressure: 1019, windSpeed: 7, precipitation: 0.2, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Lake Beyşehir', 'Озеро Бейшехір'),
    region: localizeWithUk('Konya Province, Turkey', 'Провінція Конья, Туреччина'),
    description: localizeWithUk(
      'The largest freshwater lake in Turkey: clear shallow bays with carp, pike and zander against a backdrop of mountains.',
      'Найбільше прісноводне озеро Туреччини: прозорі мілкі затоки з коропом, щукою й судаком на тлі гір.',
    ),
  },
  {
    id: 'ural-river',
    type: 'river',
    lat: 47.1,
    lng: 51.9,
    fishIds: ['catfish', 'zander', 'carp', 'bream', 'asp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -1, pressure: 1024, windSpeed: 10, precipitation: 0.2, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Ural River — Atyrau', 'Урал — Атирау'),
    region: localizeWithUk('Atyrau Region, Kazakhstan', 'Атирауська область, Казахстан'),
    description: localizeWithUk(
      'A long river flowing from the Urals to the Caspian: strong current, deep holes and rich catfish, zander and carp fishing.',
      'Довга річка, що тече від Уралу до Каспію: сильна течія, глибокі ями та багата ловля сома, судака й коропа.',
    ),
  },
  /* ---------- More popular waters: Africa ---------- */
  {
    id: 'lake-malawi',
    type: 'lake',
    lat: -12.0,
    lng: 34.5,
    fishIds: ['perch', 'catfish', 'carp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 26, pressure: 1012, windSpeed: 8, precipitation: 0.3, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Lake Malawi', 'Озеро Малаві'),
    region: localizeWithUk('Malawi, Mozambique & Tanzania', 'Малаві, Мозамбік і Танзанія'),
    description: localizeWithUk(
      'A vast clear Rift Valley lake famous for its cichlids and big predatory perch: rocky shores and sandy bays.',
      'Величезне прозоре озеро Рифтової долини, відоме цихлідами й великим хижим окунем: скелясті береги та піщані затоки.',
    ),
  },
  {
    id: 'lake-tanganyika',
    type: 'lake',
    lat: -6.0,
    lng: 29.5,
    fishIds: ['perch', 'catfish', 'roach'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 25, pressure: 1013, windSpeed: 8, precipitation: 0.3, cloudCover: 50, weatherCode: 2 },
    name: localizeWithUk('Lake Tanganyika', 'Озеро Танганьїка'),
    region: localizeWithUk('Tanzania, DR Congo, Burundi & Zambia', 'Танзанія, ДР Конго, Бурунді та Замбія'),
    description: localizeWithUk(
      'The longest and second-deepest lake in the world: crystal water, steep rocky shores and strong endemic fish.',
      'Найдовше й друге за глибиною озеро світу: кришталева вода, круті скелясті береги та сильна ендемічна риба.',
    ),
  },
  {
    id: 'lake-turkana',
    type: 'lake',
    lat: 3.5,
    lng: 36.0,
    fishIds: ['perch', 'catfish'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 30, pressure: 1009, windSpeed: 10, precipitation: 0.1, cloudCover: 25, weatherCode: 1 },
    name: localizeWithUk('Lake Turkana', 'Озеро Туркана'),
    region: localizeWithUk('Kenya', 'Кенія'),
    description: localizeWithUk(
      'A huge jade-green desert lake in northern Kenya: renowned for giant Nile perch and hard-fighting catfish.',
      'Величезне смарагдове пустельне озеро на півночі Кенії: відоме гігантським нільським окунем і сильним сомом.',
    ),
  },
  {
    id: 'okavango-delta',
    type: 'estuary',
    lat: -19.5,
    lng: 22.8,
    fishIds: ['catfish', 'perch', 'carp', 'pike'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 27, pressure: 1011, windSpeed: 8, precipitation: 0.3, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Okavango Delta', 'Дельта Окаванго'),
    region: localizeWithUk('Botswana', 'Ботсвана'),
    description: localizeWithUk(
      'An inland delta of clear channels and reed islands in the Kalahari: boat fishing for catfish and perch, with superb birdlife.',
      'Внутрішня дельта чистих проток і очеретяних островів у Калахарі: ловля з човна сома й окуня та неймовірне пташине багатство.',
    ),
  },
  {
    id: 'zambezi-victoria-falls',
    type: 'river',
    lat: -17.9,
    lng: 25.85,
    fishIds: ['catfish', 'perch', 'pike'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 28, pressure: 1009, windSpeed: 9, precipitation: 0.3, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('Zambezi River — Victoria Falls', 'Замбезі — Вікторія-Фоллз'),
    region: localizeWithUk('Zambia & Zimbabwe', 'Замбія та Зімбабве'),
    description: localizeWithUk(
      'The Zambezi below Victoria Falls: fast channels and deep pools with hard-fighting catfish and perch.',
      'Замбезі нижче водоспаду Вікторія: швидкі протоки й глибокі ями з сильним сомом і окунем.',
    ),
  },
  {
    id: 'congo-kinshasa',
    type: 'river',
    lat: -4.3,
    lng: 15.3,
    fishIds: ['catfish', 'perch', 'carp'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 27, pressure: 1010, windSpeed: 6, precipitation: 0.4, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Congo River — Kinshasa', 'Конго — Кіншаса'),
    region: localizeWithUk('DR Congo', 'ДР Конго'),
    description: localizeWithUk(
      'The deepest river in the world: enormous and powerful, with huge catfish in the pools and perch in the side channels.',
      'Найглибша річка світу: могутня й повновода, з величезним сомом у ямах і окунем у бічних протоках.',
    ),
  },
  {
    id: 'lake-kariba',
    type: 'lake',
    lat: -16.9,
    lng: 27.8,
    fishIds: ['catfish', 'perch', 'carp', 'bream'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 27, pressure: 1011, windSpeed: 9, precipitation: 0.2, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Lake Kariba', 'Озеро Каріба'),
    region: localizeWithUk('Zimbabwe & Zambia', 'Зімбабве та Замбія'),
    description: localizeWithUk(
      'A huge reservoir on the Zambezi with dead trees standing in the water: famous for big catfish, perch and bream.',
      'Величезне водосховище на Замбезі з деревами у воді: відоме великим сомом, окунем і лящем.',
    ),
  },
  {
    id: 'lake-chad',
    type: 'lake',
    lat: 13.0,
    lng: 14.0,
    fishIds: ['catfish', 'perch', 'carp'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 25, pressure: 1012, windSpeed: 9, precipitation: 0.1, cloudCover: 30, weatherCode: 2 },
    name: localizeWithUk('Lake Chad', 'Озеро Чад'),
    region: localizeWithUk('Chad, Nigeria, Niger & Cameroon', 'Чад, Нігерія, Нігер і Камерун'),
    description: localizeWithUk(
      'A shallow Sahelian lake with countless reed islands: warm, food-rich water full of catfish and perch.',
      'Мілке сахельське озеро з безліччю очеретяних островів: тепла, багата на корм вода, повна сома й окуня.',
    ),
  },
  {
    id: 'lake-naivasha',
    type: 'lake',
    lat: -0.77,
    lng: 36.4,
    fishIds: ['carp', 'catfish', 'perch'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 20, pressure: 1016, windSpeed: 8, precipitation: 0.3, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Lake Naivasha', 'Озеро Найваша'),
    region: localizeWithUk('Nakuru County, Kenya', 'Округ Накуру, Кенія'),
    description: localizeWithUk(
      'A freshwater lake in the Great Rift Valley with hippos and papyrus beds: carp and catfish close to the shore.',
      'Прісноводне озеро Великої рифтової долини з бегемотами й папірусом: короп і сом близько до берега.',
    ),
  },
  /* ---------- More popular waters: North America ---------- */
  {
    id: 'lake-michigan',
    type: 'lake',
    lat: 44.0,
    lng: -87.0,
    fishIds: ['trout', 'pike', 'perch', 'zander', 'catfish', 'carp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 3, pressure: 1016, windSpeed: 16, precipitation: 0.6, cloudCover: 75, weatherCode: 3 },
    name: localizeWithUk('Lake Michigan', 'Озеро Мічиган'),
    region: localizeWithUk('Michigan, Wisconsin, Illinois & Indiana, USA', 'Мічиган, Вісконсин, Іллінойс та Індіана, США'),
    description: localizeWithUk(
      'One of the Great Lakes with big lake trout and salmon, plus perch and walleye near the piers and harbours.',
      'Одне з Великих озер із великою озерною фореллю й лососем, а також окунем і судаком біля пірсів та гаваней.',
    ),
  },
  {
    id: 'lake-huron',
    type: 'lake',
    lat: 44.8,
    lng: -82.4,
    fishIds: ['trout', 'pike', 'perch', 'zander', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 2, pressure: 1016, windSpeed: 15, precipitation: 0.5, cloudCover: 75, weatherCode: 3 },
    name: localizeWithUk('Lake Huron', 'Озеро Гурон'),
    region: localizeWithUk('Ontario, Canada & Michigan, USA', 'Онтаріо, Канада та Мічиган, США'),
    description: localizeWithUk(
      'A wild Great Lake with rocky bays and countless islands: lake trout, pike and walleye in the channels.',
      'Дике Велике озеро з кам’янистими затоками й безліччю островів: озерна форель, щука та судак у протоках.',
    ),
  },
  {
    id: 'lake-erie',
    type: 'lake',
    lat: 42.2,
    lng: -81.2,
    fishIds: ['zander', 'perch', 'pike', 'catfish', 'carp', 'bream'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 4, pressure: 1017, windSpeed: 14, precipitation: 0.4, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Lake Erie', 'Озеро Ері'),
    region: localizeWithUk('Ohio, Pennsylvania, New York & Ontario', 'Огайо, Пенсільванія, Нью-Йорк та Онтаріо'),
    description: localizeWithUk(
      'The shallowest Great Lake and a world-famous walleye fishery: huge schools of perch and walleye, with pike in the bays.',
      'Наймілкіше Велике озеро й всесвітньо відоме місце ловлі судака: величезні зграї окуня й судака, а в затоках — щука.',
    ),
  },
  {
    id: 'lake-ontario',
    type: 'lake',
    lat: 43.6,
    lng: -77.8,
    fishIds: ['trout', 'pike', 'perch', 'zander', 'catfish', 'carp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 4, pressure: 1017, windSpeed: 15, precipitation: 0.5, cloudCover: 70, weatherCode: 3 },
    name: localizeWithUk('Lake Ontario', 'Озеро Онтаріо'),
    region: localizeWithUk('Ontario, Canada & New York, USA', 'Онтаріо, Канада та Нью-Йорк, США'),
    description: localizeWithUk(
      'A deep eastern Great Lake: big lake trout and salmon offshore, with pike, perch and catfish around the river mouths.',
      'Глибоке східне Велике озеро: велика озерна форель і лосось далеко від берега, а біля гирл річок — щука, окунь і сом.',
    ),
  },
  {
    id: 'lake-of-the-woods',
    type: 'lake',
    lat: 49.0,
    lng: -94.5,
    fishIds: ['zander', 'pike', 'perch', 'trout', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -12, pressure: 1026, windSpeed: 10, precipitation: 0.3, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Lake of the Woods', 'Озеро Лісове'),
    region: localizeWithUk('Ontario, Canada & Minnesota, USA', 'Онтаріо, Канада та Міннесота, США'),
    description: localizeWithUk(
      'A maze of thousands of islands and bays: legendary walleye and pike fishing, with perch and burbot as a bonus.',
      'Лабіринт тисяч островів і заток: легендарна ловля судака й щуки, а також окунь і минь.',
    ),
  },
  {
    id: 'great-slave-lake',
    type: 'lake',
    lat: 61.5,
    lng: -114.0,
    fishIds: ['pike', 'trout', 'perch', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -22, pressure: 1014, windSpeed: 12, precipitation: 0.2, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Great Slave Lake', 'Велике Невільниче озеро'),
    region: localizeWithUk('Northwest Territories, Canada', 'Північно-Західні території, Канада'),
    description: localizeWithUk(
      'One of the deepest and coldest lakes in North America: giant pike and lake trout under the northern lights.',
      'Одне з найглибших і найхолодніших озер Північної Америки: гігантська щука й озерна форель під північним сяйвом.',
    ),
  },
  {
    id: 'columbia-river-portland',
    type: 'river',
    lat: 45.6,
    lng: -122.4,
    fishIds: ['trout', 'zander', 'pike', 'catfish', 'carp'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 5, pressure: 1017, windSpeed: 12, precipitation: 0.6, cloudCover: 75, weatherCode: 3 },
    name: localizeWithUk('Columbia River — Portland', 'Колумбія — Портленд'),
    region: localizeWithUk('Oregon & Washington, USA', 'Орегон і Вашингтон, США'),
    description: localizeWithUk(
      'A powerful Pacific Northwest river with dams and deep channels: trout and walleye in the current, catfish in the backwaters.',
      'Могутня річка Тихоокеанського Північного Заходу з дамбами й глибокими каналами: форель і судак на течії, сом у затоках.',
    ),
  },
  {
    id: 'lake-powell',
    type: 'reservoir',
    lat: 37.0,
    lng: -111.5,
    fishIds: ['carp', 'catfish', 'trout', 'bream'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 6, pressure: 1018, windSpeed: 8, precipitation: 0.1, cloudCover: 25, weatherCode: 1 },
    name: localizeWithUk('Lake Powell', 'Озеро Пауелл'),
    region: localizeWithUk('Utah & Arizona, USA', 'Юта та Аризона, США'),
    description: localizeWithUk(
      'A desert reservoir of red sandstone canyons: clear warm water with carp and catfish, and trout near the dam.',
      'Пустельне водосховище серед червоних пісковикових каньйонів: тепла прозора вода з коропом і сомом, а біля греблі — форель.',
    ),
  },
  {
    id: 'missouri-kansas-city',
    type: 'river',
    lat: 39.1,
    lng: -94.6,
    fishIds: ['catfish', 'carp', 'zander', 'bream', 'roach'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 2, pressure: 1022, windSpeed: 11, precipitation: 0.2, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Missouri River — Kansas City', 'Міссурі — Канзас-Сіті'),
    region: localizeWithUk('Missouri, USA', 'Міссурі, США'),
    description: localizeWithUk(
      'A wide, silty prairie river with wing dams and deep holes: excellent catfish and carp fishing, plus walleye in spring.',
      'Широка каламутна річка прерій із бунами й глибокими ямами: чудова ловля сома й коропа, а навесні — судак.',
    ),
  },
  {
    id: 'lake-okeechobee',
    type: 'lake',
    lat: 26.95,
    lng: -80.9,
    fishIds: ['perch', 'catfish', 'carp', 'pike'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 19, pressure: 1017, windSpeed: 10, precipitation: 0.2, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Lake Okeechobee', 'Озеро Окічобі'),
    region: localizeWithUk('Florida, USA', 'Флорида, США'),
    description: localizeWithUk(
      'A huge shallow Florida lake famous for trophy bass (perch family): fish the reed beds and canals with topwater lures.',
      'Величезне мілке озеро Флориди, відоме трофейним басом (родиною окуневих): ловіть уздовж очерету й каналів поверхневими приманками.',
    ),
  },
  {
    id: 'chesapeake-bay',
    type: 'estuary',
    lat: 38.5,
    lng: -76.3,
    fishIds: ['perch', 'catfish', 'carp', 'roach'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 7, pressure: 1019, windSpeed: 12, precipitation: 0.4, cloudCover: 65, weatherCode: 3 },
    name: localizeWithUk('Chesapeake Bay', 'Чесапікська затока'),
    region: localizeWithUk('Maryland & Virginia, USA', 'Меріленд і Вірджинія, США'),
    description: localizeWithUk(
      'The largest estuary in the USA: tidal flats, bridges and marsh creeks with perch and catfish, best on moving water.',
      'Найбільший естуарій США: припливні мілини, мости й болотяні протоки з окунем і сомом, найкраще на течії.',
    ),
  },
  {
    id: 'yukon-fairbanks',
    type: 'river',
    lat: 64.8,
    lng: -147.7,
    fishIds: ['pike', 'trout', 'perch', 'burbot'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: -18, pressure: 1010, windSpeed: 8, precipitation: 0.3, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Yukon River — Fairbanks', 'Юкон — Фербенкс'),
    region: localizeWithUk('Alaska, USA', 'Аляска, США'),
    description: localizeWithUk(
      'A wild subarctic river where pike and trout wait in the sloughs and burbot feed under the ice.',
      'Дика субарктична річка, де щука й форель чатують у затоках, а минь годується під кригою.',
    ),
  },
  /* ---------- More popular waters: South America ---------- */
  {
    id: 'orinoco-guayana',
    type: 'river',
    lat: 8.0,
    lng: -63.5,
    fishIds: ['catfish', 'perch', 'carp'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 28, pressure: 1010, windSpeed: 7, precipitation: 0.4, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Orinoco River — Ciudad Guayana', 'Оріноко — Сьюдад-Гуаяна'),
    region: localizeWithUk('Venezuela', 'Венесуела'),
    description: localizeWithUk(
      'One of South America’s greatest rivers: huge catfish in the main channel and peacock bass in the flooded backwaters.',
      'Одна з найбільших річок Південної Америки: величезний сом у головному руслі й павичевий окунь у затоплених затоках.',
    ),
  },
  {
    id: 'pantanal',
    type: 'estuary',
    lat: -17.0,
    lng: -57.0,
    fishIds: ['catfish', 'perch', 'pike', 'carp'],
    kitId: 'pike-start',
    fallbackWeather: { temperature: 28, pressure: 1010, windSpeed: 7, precipitation: 0.5, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Pantanal Wetlands', 'Пантанал'),
    region: localizeWithUk('Mato Grosso, Brazil & Bolivia', 'Мату-Гросу, Бразилія та Болівія'),
    description: localizeWithUk(
      'The world’s largest tropical wetland: thousands of lakes and channels packed with catfish, perch and piranhas.',
      'Найбільше тропічне болото світу: тисячі озер і проток, повних сомів, окунів і піраній.',
    ),
  },
  {
    id: 'lake-maracaibo',
    type: 'estuary',
    lat: 9.8,
    lng: -71.5,
    fishIds: ['catfish', 'perch', 'carp'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 29, pressure: 1010, windSpeed: 8, precipitation: 0.4, cloudCover: 60, weatherCode: 3 },
    name: localizeWithUk('Lake Maracaibo', 'Озеро Маракайбо'),
    region: localizeWithUk('Zulia, Venezuela', 'Сулія, Венесуела'),
    description: localizeWithUk(
      'A vast tidal lake connected to the Caribbean: warm brackish water with catfish and perch around the palms.',
      'Величезне припливне озеро, з’єднане з Карибським морем: тепла солонувата вода з сомом і окунем біля пальм.',
    ),
  },
  {
    id: 'rio-de-la-plata',
    type: 'estuary',
    lat: -35.0,
    lng: -56.5,
    fishIds: ['catfish', 'carp', 'bream', 'perch'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 23, pressure: 1014, windSpeed: 11, precipitation: 0.2, cloudCover: 45, weatherCode: 2 },
    name: localizeWithUk('Río de la Plata', 'Ла-Плата'),
    region: localizeWithUk('Buenos Aires, Argentina & Montevideo, Uruguay', 'Буенос-Айрес, Аргентина та Монтевідео, Уругвай'),
    description: localizeWithUk(
      'A giant brown estuary between Argentina and Uruguay: boat fishing for big catfish and carp on the sandbars.',
      'Величезний каламутний естуарій між Аргентиною й Уругваєм: ловля з човна великого сома й коропа на піщаних мілинах.',
    ),
  },
  {
    id: 'nahuel-huapi',
    type: 'lake',
    lat: -41.1,
    lng: -71.3,
    fishIds: ['trout', 'perch', 'pike'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 12, pressure: 1015, windSpeed: 12, precipitation: 0.3, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Lake Nahuel Huapi', 'Озеро Науель-Уапі'),
    region: localizeWithUk('Patagonia, Argentina', 'Патагонія, Аргентина'),
    description: localizeWithUk(
      'A deep glacial lake in the Andes surrounded by forests: wild brown and rainbow trout for light spinning and fly.',
      'Глибоке льодовикове озеро в Андах серед лісів: дика струмкова й райдужна форель для легкого спінінга й нахлисту.',
    ),
  },
  {
    id: 'lake-buenos-aires',
    type: 'lake',
    lat: -46.5,
    lng: -72.0,
    fishIds: ['trout', 'perch'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 11, pressure: 1014, windSpeed: 14, precipitation: 0.3, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Lake Buenos Aires (General Carrera)', 'Озеро Буенос-Айрес (Хенераль-Каррера)'),
    region: localizeWithUk('Patagonia, Chile & Argentina', 'Патагонія, Чилі та Аргентина'),
    description: localizeWithUk(
      'A huge turquoise Patagonian lake shared by Chile and Argentina: trophy trout in wind-rippled clear water.',
      'Величезне бірюзове патагонське озеро на кордоні Чилі й Аргентини: трофейна форель у прозорій воді, рябій від вітру.',
    ),
  },
  {
    id: 'sao-francisco',
    type: 'river',
    lat: -12.0,
    lng: -43.0,
    fishIds: ['catfish', 'carp', 'perch', 'pike'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 27, pressure: 1012, windSpeed: 9, precipitation: 0.2, cloudCover: 40, weatherCode: 2 },
    name: localizeWithUk('São Francisco River', 'Сан-Франсіску'),
    region: localizeWithUk('Bahia & Minas Gerais, Brazil', 'Баїя та Мінас-Жерайс, Бразилія'),
    description: localizeWithUk(
      'A long river through the dry sertão: warm water, deep pools and strong catfish and carp.',
      'Довга річка крізь посушливий сертан: тепла вода, глибокі ями та сильний сом і короп.',
    ),
  },
  {
    id: 'patos-lagoon',
    type: 'estuary',
    lat: -31.0,
    lng: -51.5,
    fishIds: ['catfish', 'carp', 'bream', 'perch'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 22, pressure: 1016, windSpeed: 14, precipitation: 0.3, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Lagoa dos Patos', 'Лагоа-дус-Патус'),
    region: localizeWithUk('Rio Grande do Sul, Brazil', 'Ріу-Гранді-ду-Сул, Бразилія'),
    description: localizeWithUk(
      'A huge coastal lagoon in southern Brazil: wind-swept water with catfish, carp and bream along the sandy shore.',
      'Величезна прибережна лагуна на півдні Бразилії: вітряна вода з сомом, коропом і лящем уздовж піщаного берега.',
    ),
  },
  /* ---------- More popular waters: Oceania ---------- */
  {
    id: 'lake-wakatipu',
    type: 'lake',
    lat: -45.1,
    lng: 168.7,
    fishIds: ['trout', 'perch'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 10, pressure: 1012, windSpeed: 11, precipitation: 0.4, cloudCover: 55, weatherCode: 3 },
    name: localizeWithUk('Lake Wakatipu', 'Озеро Вакатіпу'),
    region: localizeWithUk('Otago, New Zealand', 'Отаго, Нова Зеландія'),
    description: localizeWithUk(
      'A dramatic S-shaped glacial lake among the Southern Alps: wild trout and salmon right below Queenstown.',
      'Живописне S-подібне льодовикове озеро серед Південних Альп: дика форель і лосось просто під Квінстауном.',
    ),
  },
  {
    id: 'lake-rotorua',
    type: 'lake',
    lat: -38.1,
    lng: 176.3,
    fishIds: ['trout', 'perch', 'catfish'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 14, pressure: 1013, windSpeed: 9, precipitation: 0.3, cloudCover: 50, weatherCode: 3 },
    name: localizeWithUk('Lake Rotorua', 'Озеро Роторуа'),
    region: localizeWithUk('Bay of Plenty, New Zealand', 'Бей-оф-Пленті, Нова Зеландія'),
    description: localizeWithUk(
      'A volcanic lake in the North Island with geothermal shores: wild rainbow trout and big perch.',
      'Вулканічне озеро на Північному острові з геотермальними берегами: дика райдужна форель і великий окунь.',
    ),
  },
  {
    id: 'lake-eildon',
    type: 'reservoir',
    lat: -37.2,
    lng: 145.9,
    fishIds: ['trout', 'carp', 'perch', 'catfish'],
    kitId: 'perch-light',
    fallbackWeather: { temperature: 18, pressure: 1015, windSpeed: 10, precipitation: 0.1, cloudCover: 35, weatherCode: 2 },
    name: localizeWithUk('Lake Eildon', 'Озеро Ейлдон'),
    region: localizeWithUk('Victoria, Australia', 'Вікторія, Австралія'),
    description: localizeWithUk(
      'A large reservoir in the Victorian high country: flooded timber holds trout, golden perch and big carp.',
      'Велике водосховище у вікторіанських височинах: затоплені дерева тримають форель, золотого окуня й великого коропа.',
    ),
  },
  {
    id: 'darling-river',
    type: 'river',
    lat: -30.0,
    lng: 146.0,
    fishIds: ['carp', 'perch', 'catfish'],
    kitId: 'carp-calm',
    fallbackWeather: { temperature: 24, pressure: 1014, windSpeed: 11, precipitation: 0.1, cloudCover: 30, weatherCode: 2 },
    name: localizeWithUk('Darling River — Bourke', 'Дарлінг — Борк'),
    region: localizeWithUk('New South Wales, Australia', 'Новий Південний Уельс, Австралія'),
    description: localizeWithUk(
      'A long inland river winding through the outback: golden perch and catfish in the snags, with plenty of carp.',
      'Довга внутрішня річка крізь аутбек: золотий окунь і сом біля корчів, а також безліч коропа.',
    ),
  },
];

const ukrainianWaterIds = [
  'kyiv-reservoir',
  'kaniv-reservoir',
  'dnipro-rzhyshchiv',
  'dnister-zalishchyky',
  'lake-svityaz',
  'southern-bug',
  'siverskyi-donets',
  'dnipro-buh-estuary',
  'kremenchuk-reservoir',
  'dnipro-khortytsia',
  'dnipro-kherson',
  'lake-yalpuh',
  'lake-synevyr',
  'ternopil-pond',
  'prut-chernivtsi',
  'desna-chernihiv',
  'vorskla-poltava',
  'seim-baturyn',
  'ros-korsun',
  'sasyk-lagoon',
  'dnister-khotyn',
  'molochnyi-estuary',
  'siverskyi-donets-chuhuiv',
  'stryi-river',
  'teteriv-zhytomyr',
];

const continentGroups: Record<ContinentId, string[]> = {
  europe: [
    'lake-mjosa',
    'lake-saimaa',
    'lake-vanern',
    'loch-ness',
    'lough-corrib',
    'ijsselmeer',
    'lake-balaton',
    'lake-geneva',
    'danube-delta',
    'lake-onega',
    'ebro-mequinenza',
    'lake-como',
    'loire-tours',
    'lake-bled',
    'lake-ohrid',
    'lake-garda',
    'lake-constance',
    'lake-neusiedl',
    'lake-vattern',
    'lake-peipus',
    'lake-ladoga',
    'vltava-prague',
    'danube-budapest',
    'rhine-cologne',
    'seine-paris',
    'thames-london',
    'lake-annecy',
    'lake-skadar',
    'lake-windermere',
  ],
  asia: [
    'lake-baikal',
    'lake-khanka',
    'amur-khabarovsk',
    'lake-biwa',
    'yangtze-wuhan',
    'lake-issyk-kul',
    'lake-sevan',
    'mekong-luang-prabang',
    'dal-lake',
    'lake-khovsgol',
    'lake-balkhash',
    'lake-toba',
    'tonle-sap',
    'ganges-varanasi',
    'mekong-delta',
    'red-river-hanoi',
    'irrawaddy-mandalay',
    'lake-inle',
    'volga-delta',
    'ob-novosibirsk',
    'sea-of-galilee',
    'lake-beysehir',
    'ural-river',
  ],
  africa: [
    'nile-aswan',
    'lake-victoria',
    'vaal-parys',
    'lake-malawi',
    'lake-tanganyika',
    'lake-turkana',
    'okavango-delta',
    'zambezi-victoria-falls',
    'congo-kinshasa',
    'lake-kariba',
    'lake-chad',
    'lake-naivasha',
  ],
  'north-america': [
    'lake-superior',
    'st-lawrence-quebec',
    'lake-winnipeg',
    'mississippi-st-louis',
    'yellowstone-river',
    'lake-mead',
    'lake-michigan',
    'lake-huron',
    'lake-erie',
    'lake-ontario',
    'lake-of-the-woods',
    'great-slave-lake',
    'columbia-river-portland',
    'lake-powell',
    'missouri-kansas-city',
    'lake-okeechobee',
    'chesapeake-bay',
    'yukon-fairbanks',
  ],
  'south-america': [
    'lake-titicaca',
    'limay-neuquen',
    'parana-santa-fe',
    'amazon-manaus',
    'orinoco-guayana',
    'pantanal',
    'lake-maracaibo',
    'rio-de-la-plata',
    'nahuel-huapi',
    'lake-buenos-aires',
    'sao-francisco',
    'patos-lagoon',
  ],
  oceania: [
    'murray-renmark',
    'lake-taupo',
    'lake-wakatipu',
    'lake-rotorua',
    'lake-eildon',
    'darling-river',
  ],
};

const continentByWaterId = new Map<string, ContinentId>();
for (const [continent, ids] of Object.entries(continentGroups) as Array<[ContinentId, string[]]>) {
  for (const id of ids) continentByWaterId.set(id, continent);
}
for (const id of ukrainianWaterIds) continentByWaterId.set(id, 'europe');
const ukrainianWaterIdSet = new Set(ukrainianWaterIds);

const continentOrder = new Map<ContinentId, number>(
  continentIds.map((id, index) => [id, index]),
);

export function getWaterbodies(language: LanguageCode): Waterbody[] {
  return waterbodyBases
    .map((base) => ({
      id: base.id,
      name: pickLocalized(base.name, language),
      region: pickLocalized(base.region, language),
      type: base.type,
      continent: continentByWaterId.get(base.id) ?? 'europe',
      ukrainian: ukrainianWaterIdSet.has(base.id),
      lat: base.lat,
      lng: base.lng,
      description: pickLocalized(base.description, language),
      fishIds: base.fishIds,
      kitId: base.kitId,
      fallbackWeather: base.fallbackWeather,
    }))
    .sort((a, b) => {
      // Ukrainian waters first, then group the rest by continent for the map list.
      if (a.ukrainian !== b.ukrainian) return a.ukrainian ? -1 : 1;
      return (continentOrder.get(a.continent) ?? 0) - (continentOrder.get(b.continent) ?? 0);
    });
}

export const googleMapsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
