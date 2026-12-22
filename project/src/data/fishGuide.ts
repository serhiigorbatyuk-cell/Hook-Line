import { fishIds, getFishHint, getFishName } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { localizeWithUk, pickLocalized } from '@/data/localize';
import type { Localized } from '@/data/localize';
import type { LanguageCode } from '@/data/translations';

export type FishGuideEntry = {
  id: FishId;
  name: string;
  latin: string;
  photo: string;
  features: string;
  size: string;
  habitat: string;
  rules: string;
  tip: string;
  /** Localized search text so filtering works in the active language. */
  searchText: string;
};

type FishGuideContent = {
  latin: string;
  features: Localized;
  size: Localized;
  habitat: Localized;
  rules: Localized;
};

/** Local photos are illustrated records stored in public/fish. */
export const fishPhoto = (id: FishId) => `/fish/${id}.jpg`;

const guideContent: Record<FishId, FishGuideContent> = {
  pike: {
    latin: 'Esox lucius',
    features: localizeWithUk(
      'Ambush predator with an elongated torpedo body, duckbill jaws and spotted green camouflage. It rarely chases prey for long — it waits near reeds, snags and drop-offs, then strikes with explosive speed.',
      'Хижак-засідка з видовженим торпедоподібним тілом, качиним дзьобом і плямистим зеленим камуфляжем. Рідко довго переслідує здобич — чатує біля очерету, корчів і бровок, а потім атакує з вибуховою швидкістю.',
    ),
    size: localizeWithUk(
      'Usually 40–80 cm and 1–4 kg; specimens over 100 cm and 8–10 kg are a real trophy. Females grow larger than males.',
      'Зазвичай 40–80 см і 1–4 кг; екземпляри понад 100 см та 8–10 кг — справжній трофей. Самиці виростають більшими за самців.',
    ),
    habitat: localizeWithUk(
      'Lakes, reservoirs, slow rivers and backwaters across Europe, northern Asia and North America. Holds to reeds, flooded timber, weed beds and sharp depth edges; active in cool water at dawn and dusk.',
      'Озера, водосховища, повільні річки й затоки по всій Європі, півночі Азії та Північній Америці. Тримається очерету, затоплених дерев, водоростей і різких бровок; активна в прохолодній воді на світанку й сутінках.',
    ),
    rules: localizeWithUk(
      'Reference minimum in Ukraine is about 35 cm; spawning ban in spring (usually March–April). Keep only what you will eat, respect daily limits and release large females. Check current regional rules before fishing.',
      'Орієнтовний мінімум в Україні — близько 35 см; навесні діє нерестова заборона (зазвичай березень–квітень). Беріть лише стільки, скільки з’їсте, дотримуйтеся добових норм і відпускайте великих самиць. Перед риболовлею перевіряйте чинні правила регіону.',
    ),
  },
  perch: {
    latin: 'Perca fluviatilis',
    features: localizeWithUk(
      'Compact, spiny-rayed fish with dark vertical bars, a green back and bright red-orange lower fins. Curious and aggressive: follows spinners and small wobblers in packs, often chasing lures right up to the bank.',
      'Компактна риба з колючими променями, темними вертикальними смугами, зеленою спиною й яскравими червоно-оранжевими нижніми плавцями. Цікава й агресивна: зграями йде за блешнями та дрібними воблерами, часто женучи приманку аж до берега.',
    ),
    size: localizeWithUk(
      'Mostly 12–25 cm and 100–300 g; fish over 30 cm and 500 g are already a good catch, and 40 cm giants are rare.',
      'Зазвичай 12–25 см і 100–300 г; риби понад 30 см і 500 г — уже добрий улов, а 40-сантиметрові велетні трапляються рідко.',
    ),
    habitat: localizeWithUk(
      'Lakes, rivers, reservoirs and canals throughout Europe and northern Asia. Young fish stay in shallow water near reeds; large perch gather around deep snags, bridge piles and current breaks.',
      'Озера, річки, водосховища й канали по всій Європі та півночі Азії. Молодь тримається мілини біля очерету; великий окунь збирається біля глибоких корчів, опор мостів і перепадів течії.',
    ),
    rules: localizeWithUk(
      'No fixed minimum size in many regions, but do not take small fish. Observe daily bag limits, release perch during spawning and never leave tackle or line on the shore.',
      'У багатьох регіонах фіксованого мінімуму немає, але дрібну рибу не беріть. Дотримуйтеся добових норм, відпускайте окуня під час нересту й ніколи не залишайте снасті чи ліску на березі.',
    ),
  },
  zander: {
    latin: 'Sander lucioperca',
    features: localizeWithUk(
      'Sleek silver-green predator with faint dark bars, a tall spiny dorsal fin and large glassy eyes adapted to low light. Hunts in packs at dusk, dawn and on cloudy days, pushing baitfish against deep edges and current.',
      'Стрункий сріблясто-зелений хижак із ледь помітними темними смугами, високим колючим спинним плавцем і великими скляними очима, пристосованими до сутінків. Полює зграями на світанку, сутінках і в похмурі дні, притискаючи дрібну рибу до глибоких бровок і течії.',
    ),
    size: localizeWithUk(
      'Usually 40–70 cm and 1–3 kg; fish over 80 cm and 5 kg are trophy class.',
      'Зазвичай 40–70 см і 1–3 кг; риби понад 80 см і 5 кг — трофейного класу.',
    ),
    habitat: localizeWithUk(
      'Deep rivers, reservoirs and large lakes with current, hard bottoms and sharp drop-offs. Likes bridge supports, channel edges, dams and deep holes; avoids bright sun.',
      'Глибокі річки, водосховища й великі озера з течією, твердим дном і різкими перепадами глибин. Любить опори мостів, бровки каналів, греблі та глибокі ями; уникає яскравого сонця.',
    ),
    rules: localizeWithUk(
      'Reference minimum is about 35 cm (some basins require 42 cm); spring spawning ban applies. Release fish under the limit and big spawners; check current regional rules.',
      'Орієнтовний мінімум — близько 35 см (у деяких басейнах — 42 см); навесні діє нерестова заборона. Відпускайте рибу, меншу за норму, і великих плідників; перевіряйте чинні правила регіону.',
    ),
  },
  carp: {
    latin: 'Cyprinus carpio',
    features: localizeWithUk(
      'Heavy, golden-scaled fish with a high back, long dorsal fin and sensitive barbels around the mouth. Cautious and strong — tests bait thoroughly, then makes powerful runs when hooked.',
      'Масивна золотиста риба з високою спиною, довгим спинним плавцем і чутливими вусиками біля рота. Обережна й дужа — ретельно пробує наживку, а після підсікання робить потужні ривки.',
    ),
    size: localizeWithUk(
      'Usually 40–80 cm and 2–8 kg; fish over 15 kg are possible in large rivers and reservoirs.',
      'Зазвичай 40–80 см і 2–8 кг; у великих річках і водосховищах трапляються екземпляри понад 15 кг.',
    ),
    habitat: localizeWithUk(
      'Warm, calm waters with silt, clay or mud bottoms: lowland rivers, ponds, reservoirs and lakes. Looks for food on the bottom near reeds, islands and baited spots; active in warm weather.',
      'Теплі спокійні водойми з мулистим, глинистим або замуленим дном: низинні річки, ставки, водосховища й озера. Шукає корм на дні біля очерету, островів і прикормлених плям; активний у теплу погоду.',
    ),
    rules: localizeWithUk(
      'Reference minimum about 25 cm; spawning ban in late spring and early summer. Keep fish on a soft mat, return big carp, respect daily limits and check local rules.',
      'Орієнтовний мінімум — близько 25 см; нерестова заборона наприкінці весни та на початку літа. Тримайте рибу на м’якому маті, відпускайте великих коропів, дотримуйтеся добових норм і перевіряйте місцеві правила.',
    ),
  },
  trout: {
    latin: 'Salmo trutta',
    features: localizeWithUk(
      'Streamlined fish with a brown-gold body covered in dark and red spots, a small adipose fin and a powerful tail. Needs cool, clean, oxygen-rich water and reacts to the slightest movement on the bank.',
      'Струнка риба з коричнево-золотистим тілом, вкритим темними й червоними плямами, маленьким жировим плавцем і потужним хвостом. Потребує холодної, чистої, багатої на кисень води й реагує на найменший рух на березі.',
    ),
    size: localizeWithUk(
      'Usually 25–45 cm and 200–800 g in streams; in large lakes and mountain rivers grows to 60–80 cm.',
      'Зазвичай 25–45 см і 200–800 г у потоках; у великих озерах і гірських річках виростає до 60–80 см.',
    ),
    habitat: localizeWithUk(
      'Cold mountain and foothill rivers with fast current, pools behind rocks and clear water; also deep cold lakes and reservoirs. In warm weather stays near springs and shaded stretches.',
      'Холодні гірські й передгірські річки зі швидкою течією, ямами за камінням і прозорою водою; також глибокі холодні озера та водосховища. У теплу погоду тримається джерел і затінених ділянок.',
    ),
    rules: localizeWithUk(
      'Reference minimum about 20 cm; spawning ban in autumn–winter (varies by region). Use barbless or single hooks where possible, keep fish wet and release quickly — trout are very sensitive to handling. Check local rules.',
      'Орієнтовний мінімум — близько 20 см; нерестова заборона восени–взимку (залежить від регіону). За можливості використовуйте безбороді або одинарні гаки, тримайте рибу мокрою й швидко відпускайте — форель дуже чутлива до поводження. Перевіряйте місцеві правила.',
    ),
  },
  catfish: {
    latin: 'Silurus glanis',
    features: localizeWithUk(
      'Europe’s largest freshwater predator with a broad flattened head, tiny eyes, three pairs of barbels and a long slippery body. Hunts mostly at night by smell and vibration, lying in deep pools.',
      'Найбільший прісноводний хижак Європи з широкою пласкою головою, крихітними очима, трьома парами вусиків і довгим слизьким тілом. Полює переважно вночі за запахом і вібрацією, лежачи в глибоких ямах.',
    ),
    size: localizeWithUk(
      'Usually 80–150 cm and 5–20 kg; fish over 2 m and 50–100 kg are recorded in large southern rivers.',
      'Зазвичай 80–150 см і 5–20 кг; у великих південних річках зафіксовано екземпляри понад 2 м і 50–100 кг.',
    ),
    habitat: localizeWithUk(
      'Deep warm rivers, reservoirs and estuaries with muddy bottoms, washed-out pits and snags. Lives in a home pool, becomes active at dusk and after storms; juveniles hide in reeds and under banks.',
      'Глибокі теплі річки, водосховища й естуарії з мулистим дном, вимитими ямами та корчами. Живе у своїй ямі, активізується на сутінках і після грози; молодь ховається в очереті та під берегами.',
    ),
    rules: localizeWithUk(
      'Reference minimum about 70 cm; fishing is restricted during spawning and night fishing from boats may be banned. Use strong gear so you can land and release fish quickly; release large breeders.',
      'Орієнтовний мінімум — близько 70 см; під час нересту вилов обмежено, а нічна риболовля з човна може бути заборонена. Використовуйте міцні снасті, щоб швидко вивести й відпустити рибу; великих плідників відпускайте.',
    ),
  },
  bream: {
    latin: 'Abramis brama',
    features: localizeWithUk(
      'Deep, laterally compressed fish with a bronze-silver body, dark fins and a small downward-pointing mouth. Feeds in shoals on the bottom, sucking up insects, worms and plant matter.',
      'Висока, стиснута з боків риба з бронзово-сріблястим тілом, темними плавцями й маленьким опущеним ротом. Годується зграями на дні, всмоктуючи комах, черв’яків і рослинність.',
    ),
    size: localizeWithUk(
      'Usually 25–45 cm and 500 g–1.5 kg; fish over 50 cm and 3 kg are trophy bream.',
      'Зазвичай 25–45 см і 500 г–1,5 кг; риби понад 50 см і 3 кг — трофейні лящі.',
    ),
    habitat: localizeWithUk(
      'Slow rivers, lakes and reservoirs with calm water and soft bottom. Likes deep edges, old riverbeds, worm beds and pre-baited spots; in summer often rises near lily pads at dawn.',
      'Повільні річки, озера й водосховища зі спокійною водою та м’яким дном. Любить глибокі бровки, старі русла, черв’ячні поля й прикормлені місця; улітку часто підходить до латаття на світанку.',
    ),
    rules: localizeWithUk(
      'Reference minimum about 25 cm; spawning ban in spring. Release fish under the limit, respect daily limits and check regional rules.',
      'Орієнтовний мінімум — близько 25 см; навесні діє нерестова заборона. Відпускайте рибу, меншу за норму, дотримуйтеся добових норм і перевіряйте правила регіону.',
    ),
  },
  crucian: {
    latin: 'Carassius carassius',
    features: localizeWithUk(
      'Stocky golden-bronze fish with large scales, rounded fins and no barbels. Extremely hardy — survives in small, warm, overgrown ponds with low oxygen.',
      'Кремезна золотисто-бронзова риба з великою лускою, округлими плавцями й без вусиків. Надзвичайно витривала — виживає в маленьких теплих зарослих ставках із низьким вмістом кисню.',
    ),
    size: localizeWithUk(
      'Usually 15–25 cm and 150–500 g; in large wild ponds grows to 35–40 cm and over 1 kg.',
      'Зазвичай 15–25 см і 150–500 г; у великих диких ставках виростає до 35–40 см і понад 1 кг.',
    ),
    habitat: localizeWithUk(
      'Warm ponds, quiet bays, overgrown lakes and marshes with muddy bottoms. Stays near lily pads and reeds, bites best in summer at dawn, especially on bait with garlic or sweet aromas.',
      'Теплі ставки, тихі затоки, зарослі озера й болота з мулистим дном. Тримається біля латаття й очерету, найкраще клює влітку на світанку, особливо на наживку з часником чи солодкими ароматами.',
    ),
    rules: localizeWithUk(
      'No fixed minimum size, but take only large fish. Daily bag limits apply; never drain or pollute small ponds, and release small fish carefully.',
      'Фіксованого мінімуму немає, але беріть лише велику рибу. Діють добові норми; ніколи не спускайте й не забруднюйте малі ставки, а дрібну рибу відпускайте обережно.',
    ),
  },
  roach: {
    latin: 'Rutilus rutilus',
    features: localizeWithUk(
      'Lively silver fish with reddish fins, orange-red eyes and fine scales. Often the first fish for a beginner and a barometer of clear, healthy water.',
      'Жвава срібляста риба з червонуватими плавцями, оранжево-червоними очима й дрібною лускою. Часто перша риба новачка й індикатор чистої, здорової води.',
    ),
    size: localizeWithUk(
      'Usually 12–25 cm and 50–200 g; 30+ cm fish are rare and considered a good catch.',
      'Зазвичай 12–25 см і 50–200 г; риби понад 30 см трапляються рідко й вважаються добрим уловом.',
    ),
    habitat: localizeWithUk(
      'Rivers, lakes, reservoirs and canals with clear water and aquatic plants. Shoals stay near the bank, in calm currents and at the edge of reeds; active almost all year.',
      'Річки, озера, водосховища й канали з прозорою водою та водяними рослинами. Зграї тримаються біля берега, на спокійній течії й уздовж очерету; активна майже цілий рік.',
    ),
    rules: localizeWithUk(
      'No special minimum size in most waters; respect daily limits and release small fish. In some regions there are temporary bans during spawning — check local rules.',
      'У більшості водойм особливого мінімуму немає; дотримуйтеся добових норм і відпускайте дрібну рибу. У деяких регіонах діють тимчасові заборони під час нересту — перевіряйте місцеві правила.',
    ),
  },
  tench: {
    latin: 'Tinca tinca',
    features: localizeWithUk(
      'Solid olive-green fish with tiny red eyes, rounded fins and a thick layer of slime. Secretive and strong: stays in dense weed, takes bait carefully and makes powerful short runs.',
      'Щільна оливково-зелена риба з крихітними червоними очима, округлими плавцями й товстим шаром слизу. Таємнича й сильна: тримається в густих водоростях, обережно бере наживку й робить потужні короткі ривки.',
    ),
    size: localizeWithUk(
      'Usually 25–45 cm and 500 g–2 kg; fish over 50 cm and 3 kg are rare trophies.',
      'Зазвичай 25–45 см і 500 г–2 кг; риби понад 50 см і 3 кг — рідкісні трофеї.',
    ),
    habitat: localizeWithUk(
      'Overgrown lakes, quiet backwaters and ponds with a muddy bottom and lily pads. Prefers warm water; best fished at dawn or after rain near weed edges and clearings.',
      'Зарослі озера, тихі затоки й ставки з мулистим дном і лататтям. Надає перевагу теплій воді; найкраще ловити на світанку або після дощу біля краю водоростей і вікон.',
    ),
    rules: localizeWithUk(
      'Minimum size is usually not set, but release fish under 20 cm. Spawning ban applies in late spring and early summer in many regions; keep the fish calm and check local rules.',
      'Мінімальний розмір зазвичай не встановлено, але рибу до 20 см відпускайте. У багатьох регіонах наприкінці весни й на початку літа діє нерестова заборона; тримайте рибу спокійно й перевіряйте місцеві правила.',
    ),
  },
  chub: {
    latin: 'Squalius cephalus',
    features: localizeWithUk(
      'Broad-headed, silver-grey fish with large dark-edged scales and an upturned mouth. Cautious and energetic, grabs fallen insects from the surface and patrols shaded stretches under trees.',
      'Широкоголова сріблясто-сіра риба з великою лускою з темною облямівкою й загнутим догори ротом. Обережний та енергійний: хапає комах із поверхні й патрулює затінені ділянки під деревами.',
    ),
    size: localizeWithUk(
      'Usually 20–40 cm and 300 g–1.5 kg; fish over 50 cm are trophy class.',
      'Зазвичай 20–40 см і 300 г–1,5 кг; риби понад 50 см — трофейного класу.',
    ),
    habitat: localizeWithUk(
      'Clear rivers and streams with current, overhanging trees, bridges and sandy or gravelly runs. Also enters reservoirs; stays in the fastest water near shaded cover.',
      'Чисті річки й потоки з течією, навислими деревами, мостами та піщано-гальковими перекатами. Заходить і у водосховища; тримається найшвидшої води біля затінених укриттів.',
    ),
    rules: localizeWithUk(
      'Reference minimum about 20 cm; spring spawning ban and daily limits apply. Release fish under the limit; handle carefully and check current local rules.',
      'Орієнтовний мінімум — близько 20 см; навесні діють нерестова заборона й добові норми. Відпускайте рибу, меншу за норму; поводьтеся обережно й перевіряйте чинні місцеві правила.',
    ),
  },
  asp: {
    latin: 'Leuciscus aspius',
    features: localizeWithUk(
      'Long silver predator of open water with a large upturned mouth and narrow head. Hunts in packs in the upper water layer, chasing baitfish with splashy attacks and cutting currents.',
      'Довгий сріблястий хижак відкритої води з великим загнутим догори ротом і вузькою головою. Полює зграями у верхньому шарі води, женучи дрібну рибу з гучними сплесками й розрізаючи течію.',
    ),
    size: localizeWithUk(
      'Usually 35–60 cm and 1–3 kg; fish over 70 cm and 5 kg are real trophies.',
      'Зазвичай 35–60 см і 1–3 кг; риби понад 70 см і 5 кг — справжні трофеї.',
    ),
    habitat: localizeWithUk(
      'Large lowland rivers, reservoirs and wide channels with strong current and open water. Often patrols bridge piers, channel edges and mouths of tributaries; most active at dawn and dusk.',
      'Великі низинні річки, водосховища й широкі протоки з сильною течією та відкритою водою. Часто патрулює опори мостів, бровки каналів і гирла приток; найактивніший на світанку й сутінках.',
    ),
    rules: localizeWithUk(
      'Reference minimum about 35 cm; spawning ban in spring. Release large fish, follow daily limits and check local rules.',
      'Орієнтовний мінімум — близько 35 см; навесні діє нерестова заборона. Відпускайте велику рибу, дотримуйтеся добових норм і перевіряйте місцеві правила.',
    ),
  },
  burbot: {
    latin: 'Lota lota',
    features: localizeWithUk(
      'The only freshwater cod: elongated mottled brown body, single chin barbel, small eyes and two dorsal fins. Nocturnal and cold-loving, most active in late autumn and winter under the ice.',
      'Єдина прісноводна тріска: видовжене плямисто-коричневе тіло, один вусик на підборідді, маленькі очі й два спинні плавці. Нічний і холодолюбний, найактивніший пізньої осені та взимку під кригою.',
    ),
    size: localizeWithUk(
      'Usually 40–70 cm and 1–3 kg; fish over 90 cm and 6 kg are rare.',
      'Зазвичай 40–70 см і 1–3 кг; риби понад 90 см і 6 кг трапляються рідко.',
    ),
    habitat: localizeWithUk(
      'Cold clear rivers and deep lakes with stony or sandy bottoms. Hidden by day in deep holes, snags and under bridges; comes to shallow edges at night. Spawns in winter.',
      'Холодні чисті річки й глибокі озера з кам’янистим або піщаним дном. Вдень ховається в глибоких ямах, корчах і під мостами; уночі виходить на мілкі бровки. Нереститься взимку.',
    ),
    rules: localizeWithUk(
      'Minimum size is usually around 30 cm; winter spawning ban in January–February in many regions. Use night tackle carefully, release fish under the limit and check local rules.',
      'Мінімальний розмір зазвичай близько 30 см; у багатьох регіонах у січні–лютому діє зимова нерестова заборона. Обережно поводьтеся з нічними снастями, відпускайте рибу, меншу за норму, і перевіряйте місцеві правила.',
    ),
  },
};

export function getFishGuide(language: LanguageCode): FishGuideEntry[] {
  return fishIds.map((id) => {
    const content = guideContent[id];
    const features = pickLocalized(content.features, language);
    const size = pickLocalized(content.size, language);
    const habitat = pickLocalized(content.habitat, language);
    const rules = pickLocalized(content.rules, language);
    const name = getFishName(id, language);
    const tip = getFishHint(id, language);
    return {
      id,
      name,
      latin: content.latin,
      photo: fishPhoto(id),
      features,
      size,
      habitat,
      rules,
      tip,
      searchText: `${name} ${content.latin} ${features} ${habitat}`.toLowerCase(),
    };
  });
}

export function getFishGuideEntry(id: FishId, language: LanguageCode): FishGuideEntry | undefined {
  return getFishGuide(language).find((entry) => entry.id === id);
}
