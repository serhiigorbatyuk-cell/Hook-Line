import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { localizeWithUk, pickLocalized } from '@/data/localize';
import type { Localized } from '@/data/localize';
import type { LanguageCode } from '@/data/translations';

export type AcademyCategory = 'knots' | 'rigs' | 'techniques' | 'tutorials';
export type AcademyDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type AcademyStep = {
  title: Localized;
  text: Localized;
};

export type AcademyEntry = {
  id: string;
  category: AcademyCategory;
  title: Localized;
  summary: Localized;
  difficulty: AcademyDifficulty;
  durationMinutes: number;
  fishIds: FishId[];
  materials: Localized[];
  steps: AcademyStep[];
  tips: Localized[];
};

export const academyCategoryOrder: AcademyCategory[] = ['knots', 'rigs', 'techniques', 'tutorials'];
export const academyDifficultyOrder: AcademyDifficulty[] = ['beginner', 'intermediate', 'advanced'];

const l = localizeWithUk;
const step = (titleEn: string, titleUk: string, textEn: string, textUk: string): AcademyStep => ({
  title: l(titleEn, titleUk),
  text: l(textEn, textUk),
});

export const academyEntries: AcademyEntry[] = [
  /* ───────────────────────────── Knots ───────────────────────────── */
  {
    id: 'palomar',
    category: 'knots',
    title: l('Palomar Knot', 'Вузол Паломар'),
    summary: l(
      'One of the strongest and simplest knots for attaching a hook, swivel or jig head. Works great with braid and monofilament.',
      'Один із найміцніших і найпростіших вузлів для кріплення гачка, вертлюга або джиг-голови. Добре працює з плетінкою та монофілом.',
    ),
    difficulty: 'beginner',
    durationMinutes: 3,
    fishIds: ['perch', 'pike', 'zander', 'trout'],
    materials: [
      l('Hook, swivel or jig head with an eye', 'Гачок, вертлюг або джиг-голова з вушком'),
      l('40–50 cm of line', '40–50 см волосінні'),
      l('Scissors or line cutter', 'Ножиці або різак для волосінні'),
    ],
    steps: [
      step(
        'Double the line',
        'Складіть волосінь удвоє',
        'Fold the last 40–50 cm of line into a loop so two strands run together.',
        'Складіть останні 40–50 см волосінні в петлю, щоб дві гілки йшли разом.',
      ),
      step(
        'Pass through the eye',
        'Просуньте крізь вушко',
        'Pass the loop through the hook eye, then bring it back up and over the hook.',
        'Просуньте петлю крізь вушко гачка, а потім перекиньте її через гачок.',
      ),
      step(
        'Tie a loose overhand knot',
        'Зав’яжіть ненатягнутий вузол',
        'Tie a loose overhand knot with the doubled line, keeping the hook hanging free.',
        'Зав’яжіть ненатягнутий простий вузол здвоєною волосінню, залишивши гачок вільним.',
      ),
      step(
        'Moisten and tighten',
        'Змочіть і затягніть',
        'Moisten the line, pull the standing line and the tag end evenly so the knot seats above the eye.',
        'Змочіть волосінь і рівномірно потягніть основну волосінь та кінець, щоб вузол сів над вушком.',
      ),
    ],
    tips: [
      l('Moisten the knot before tightening — friction weakens dry line.', 'Змочуйте вузол перед затягуванням — тертя послаблює суху волосінь.'),
      l('Pull the hook and the line in opposite directions to test the knot.', 'Потягніть гачок і волосінь у протилежні боки, щоб перевірити вузол.'),
    ],
  },
  {
    id: 'uni',
    category: 'knots',
    title: l('Uni Knot', 'Вузол Уні'),
    summary: l(
      'A versatile knot for hooks, swivels, loops and even tying line to a reel spool. Holds reliably on both mono and braid.',
      'Універсальний вузол для гачків, вертлюгів, петель і навіть намотування волосінні на шпулю. Надійно тримається на монофілі та плетінці.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 4,
    fishIds: ['carp', 'bream', 'crucian', 'roach', 'tench'],
    materials: [
      l('Hook or swivel', 'Гачок або вертлюг'),
      l('Line or leader', 'Волосінь або повідець'),
      l('Scissors', 'Ножиці'),
    ],
    steps: [
      step(
        'Form a loop',
        'Утворіть петлю',
        'Pass the tag end through the eye and form a loop alongside the standing line.',
        'Просуньте кінець крізь вушко й утворіть петлю поруч з основною волосінню.',
      ),
      step(
        'Wrap six times',
        'Зробіть шість обертів',
        'Wrap the tag end around both lines and through the loop five to six times.',
        'Оберніть кінець навколо обох гілок і крізь петлю п’ять-шість разів.',
      ),
      step(
        'Moisten and snug',
        'Змочіть і підтягніть',
        'Moisten the wraps and pull the tag end to snug the coils into a barrel.',
        'Змочіть оберти й потягніть кінець, щоб витки зібралися в щільний циліндр.',
      ),
      step(
        'Slide to the eye',
        'Підсуньте до вушка',
        'Pull the standing line until the knot slides down to the hook eye.',
        'Потягніть основну волосінь, щоб вузол зсунувся до вушка гачка.',
      ),
    ],
    tips: [
      l('Use 4 wraps on thick line and 6–7 wraps on thin braid.', 'На товстій волосінні робіть 4 оберти, на тонкій плетінці — 6–7.'),
      l('Add a drop of water before the final pull for a stronger seat.', 'Додайте краплю води перед фінальним затягуванням — вузол сяде міцніше.'),
    ],
  },
  {
    id: 'improved-clinch',
    category: 'knots',
    title: l('Improved Clinch Knot', 'Покращений вузол клінч'),
    summary: l(
      'The classic quick knot for small hooks and light tackle. Simple to tie in low light and on cold fingers.',
      'Класичний швидкий вузол для дрібних гачків і легких снастей. Легко в’язати навіть у сутінках і холодними пальцями.',
    ),
    difficulty: 'beginner',
    durationMinutes: 2,
    fishIds: ['trout', 'perch', 'chub', 'roach'],
    materials: [
      l('Hook with an eye', 'Гачок із вушком'),
      l('Line or leader', 'Волосінь або повідець'),
    ],
    steps: [
      step(
        'Thread the eye',
        'Просуньте крізь вушко',
        'Pass the tag end through the hook eye and leave about 15 cm of line free.',
        'Просуньте кінець крізь вушко гачка й залиште близько 15 см вільної волосінні.',
      ),
      step(
        'Wrap five to six turns',
        'Зробіть п’ять-шість обертів',
        'Wrap the tag end around the standing line five to six times.',
        'Оберніть кінець навколо основної волосінні п’ять-шість разів.',
      ),
      step(
        'Lock the knot',
        'Замкніть вузол',
        'Pass the tag end back through the small loop beside the eye, then through the large loop.',
        'Просуньте кінець назад крізь малу петлю біля вушка, а потім крізь велику петлю.',
      ),
      step(
        'Tighten',
        'Затягніть',
        'Moisten the knot, pull the standing line and trim the tag end close.',
        'Змочіть вузол, потягніть основну волосінь і підріжте кінець.',
      ),
    ],
    tips: [
      l('Avoid this knot on braid — use Palomar or Uni instead.', 'Не використовуйте цей вузол на плетінці — краще Паломар або Уні.'),
      l('Retie after every snag or strong bite.', 'Перев’язуйте після кожного зачепа або потужного укусу.'),
    ],
  },
  {
    id: 'double-uni',
    category: 'knots',
    title: l('Double Uni Knot', 'Подвійний вузол Уні'),
    summary: l(
      'The go-to knot for joining braid to a fluorocarbon or monofilament leader. Slim, strong and easy to tie on the bank.',
      'Основний вузол для з’єднання плетінки з флюорокарбоновим або монофільним повідцем. Компактний, міцний і простий у в’язанні на березі.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 5,
    fishIds: ['pike', 'zander', 'catfish', 'asp'],
    materials: [
      l('Braid and leader', 'Плетінка та повідець'),
      l('Scissors', 'Ножиці'),
    ],
    steps: [
      step(
        'Overlap the lines',
        'Накладіть волосіні',
        'Overlap 20–25 cm of braid and leader so they run in opposite directions.',
        'Накладіть 20–25 см плетінки та повідця в протилежних напрямках.',
      ),
      step(
        'Tie Uni on the braid',
        'Зав’яжіть Уні на плетінці',
        'Make a Uni knot with the braid around the leader — 6 to 8 wraps.',
        'Зробіть вузол Уні плетінкою навколо повідця — 6–8 обертів.',
      ),
      step(
        'Tie Uni on the leader',
        'Зав’яжіть Уні на повідці',
        'Make a second Uni knot with the leader around the braid — 5 to 6 wraps.',
        'Зробіть другий вузол Уні повідцем навколо плетінки — 5–6 обертів.',
      ),
      step(
        'Join the knots',
        'З’єднайте вузли',
        'Moisten both knots and pull the main lines until the two knots slide together.',
        'Змочіть обидва вузли й потягніть основні волосіні, доки вузли не зійдуться.',
      ),
    ],
    tips: [
      l('Trim the tags short so they slip through rod guides without noise.', 'Підріжте кінці коротко, щоб вони тихо проходили крізь кільця вудилища.'),
      l('Keep the wraps neat — crossed coils reduce knot strength.', 'Робіть оберти рівно — перехрещені витки зменшують міцність вузла.'),
    ],
  },
  {
    id: 'rapala-loop',
    category: 'knots',
    title: l('Rapala Loop Knot', 'Петльовий вузол Рапала'),
    summary: l(
      'Leaves a small open loop so wobblers, poppers and jigs move freely and show their best action.',
      'Залишає невелику відкриту петлю, щоб воблери, попери й джиги вільно рухалися та показували найкращу гру.',
    ),
    difficulty: 'advanced',
    durationMinutes: 4,
    fishIds: ['pike', 'asp', 'chub', 'zander'],
    materials: [
      l('Lure with a split ring or eye', 'Приманка з заводним кільцем або вушком'),
      l('Leader or line 0.25–0.40 mm', 'Повідець або волосінь 0.25–0.40 мм'),
    ],
    steps: [
      step(
        'Make a loose knot',
        'Зробіть ненатягнутий вузол',
        'Tie a loose overhand knot about 15 cm from the tag end, leaving the loop open.',
        'Зав’яжіть ненатягнутий простий вузол приблизно за 15 см від кінця, залишивши петлю відкритою.',
      ),
      step(
        'Pass through the lure eye',
        'Просуньте крізь вушко приманки',
        'Pass the tag end through the lure eye and then back through the overhand knot.',
        'Просуньте кінець крізь вушко приманки, а потім назад крізь простий вузол.',
      ),
      step(
        'Wrap the loop',
        'Оберніть петлю',
        'Wrap the tag end around the standing line four times and pass it back through the knot.',
        'Оберніть кінець навколо основної волосінні чотири рази й просуньте назад крізь вузол.',
      ),
      step(
        'Moisten and tighten',
        'Змочіть і затягніть',
        'Moisten and pull the standing line gently so the loop stays a few millimetres open.',
        'Змочіть і обережно потягніть основну волосінь, щоб петля залишилася відкритою на кілька міліметрів.',
      ),
    ],
    tips: [
      l('Retie after pike bites — teeth scratch the line near the loop.', 'Перев’язуйте після хватки щуки — зуби дряпають волосінь біля петлі.'),
      l('For small wobblers use a shorter loop; for big lures a longer one.', 'Для дрібних воблерів робіть коротшу петлю, для великих — довшу.'),
    ],
  },

  /* ───────────────────────────── Rigs ───────────────────────────── */
  {
    id: 'float-rig',
    category: 'rigs',
    title: l('Float Rig', 'Поплавкова оснастка'),
    summary: l(
      'A simple and sensitive rig for crucian, roach, carp and bream in still water or slow pools.',
      'Проста й чутлива оснастка для карася, плітки, коропа та ляща в стоячій воді або тихих вирах.',
    ),
    difficulty: 'beginner',
    durationMinutes: 5,
    fishIds: ['crucian', 'roach', 'carp', 'bream', 'tench'],
    materials: [
      l('Float rod or match rod', 'Поплавкове або махове вудилище'),
      l('Float with an antenna and a silicone stopper', 'Поплавок із антеною та силіконовим стопором'),
      l('Olive sinker 1–3 g and a bead', 'Оливка 1–3 г і намистина'),
      l('Hook #10–14', 'Гачок №10–14'),
    ],
    steps: [
      step(
        'Set the working depth',
        'Виставте робочу глибину',
        'Slide the silicone stopper along the main line to set the depth so the bait is 20–40 cm above the bottom.',
        'Пересуньте силіконовий стопор по основній волосінні, щоб наживка була за 20–40 см від дна.',
      ),
      step(
        'Mount the float',
        'Змонтуйте поплавок',
        'Thread the stopper, bead and float onto the line in that order.',
        'Надягніть на волосінь стопор, намистину й поплавок саме в такій послідовності.',
      ),
      step(
        'Add the sinker',
        'Додайте грузило',
        'Pinch an olive or a few small shots on the line below the float to balance it.',
        'Закріпіть оливку або кілька дробинок під поплавком, щоб збалансувати його.',
      ),
      step(
        'Tie the hook',
        'Прив’яжіть гачок',
        'Tie the hook to the end with a Palomar or Uni knot, then adjust the depth after the first cast.',
        'Прив’яжіть гачок до кінця вузлом Паломар або Уні, а потім відрегулюйте глибину після першого закидання.',
      ),
    ],
    tips: [
      l('Spread small shots 20–30 cm apart so the bait sinks naturally.', 'Розподіліть дробинки на 20–30 см, щоб наживка занурювалася природно.'),
      l('Sink the line slightly so the wind does not drag the float.', 'Трохи занурте волосінь, щоб вітер не тягнув поплавок.'),
    ],
  },
  {
    id: 'feeder-rig',
    category: 'rigs',
    title: l('Feeder Rig', 'Фідерна оснастка'),
    summary: l(
      'A bottom rig with a feeder that delivers groundbait right to the hook bait. Ideal for bream, carp and crucian.',
      'Донна оснастка з годівницею, що доставляє прикормку просто до наживки. Ідеальна для ляща, коропа й карася.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 8,
    fishIds: ['bream', 'carp', 'crucian', 'tench', 'roach'],
    materials: [
      l('Feeder rod and reel', 'Фідерне вудилище й котушка'),
      l('Monofilament 0.22–0.28 mm', 'Монофільна волосінь 0.22–0.28 мм'),
      l('Feeder 30–60 g and a swivel', 'Годівниця 30–60 г і вертлюг'),
      l('Hook #8–12 with a hair or bait band', 'Гачок №8–12 із волосяною оснасткою або гумкою'),
      l('Groundbait mix', 'Прикормка'),
    ],
    steps: [
      step(
        'Attach the feeder',
        'Закріпіть годівницю',
        'Connect the feeder to the main line with a swivel or run it inline above the leader.',
        'З’єднайте годівницю з основною волосінню через вертлюг або розташуйте її ковзно вище повідця.',
      ),
      step(
        'Tie the hooklink',
        'Прив’яжіть повідець із гачком',
        'Tie a 40–60 cm hooklink to the swivel and mount the bait on the hair or band.',
        'Прив’яжіть 40–60 см повідця з гачком до вертлюга й закріпіть наживку на волоску чи гумці.',
      ),
      step(
        'Fill the feeder',
        'Наповніть годівницю',
        'Press moist groundbait into the feeder with the bait on top — the classic method mix.',
        'Щільно набийте вологу прикормку в годівницю, розмістивши наживку зверху — класичний метод.',
      ),
      step(
        'Cast and tighten',
        'Закиньте й натягніть',
        'Cast to the chosen spot, let the feeder sink and tighten the line until the quiver tip bends slightly.',
        'Закиньте в обрану точку, дайте годівниці зануритися й натягніть волосінь, доки кінчик не зігнеться трохи.',
      ),
    ],
    tips: [
      l('Watch the quiver tip, not the rod tip — bites can be very light.', 'Стежте за квівертипом, а не за верхівкою вудилища — поклівки бувають дуже легкими.'),
      l('Clip the line to the same distance marker on every cast.', 'Фіксуйте волосінь на одному маркері дистанції під час кожного закидання.'),
    ],
  },
  {
    id: 'drop-shot',
    category: 'rigs',
    title: l('Drop-Shot Rig', 'Дроп-шот'),
    summary: l(
      'The sinker sits on the bottom while the soft bait dances above it. A precise way to fish perch and zander in one spot.',
      'Грузило лежить на дні, а м’яка приманка танцює над ним. Точний спосіб ловити окуня й судака на одному місці.',
    ),
    difficulty: 'beginner',
    durationMinutes: 4,
    fishIds: ['perch', 'zander', 'pike'],
    materials: [
      l('Braid 0.10–0.14 mm', 'Плетінка 0.10–0.14 мм'),
      l('Drop-shot hook #6–10', 'Дроп-шот гачок №6–10'),
      l('Drop-shot sinker 7–15 g', 'Дроп-шот грузило 7–15 г'),
      l('Small soft plastic lure', 'Невелика силіконова приманка'),
    ],
    steps: [
      step(
        'Tie the hook above the end',
        'Прив’яжіть гачок вище кінця',
        'Tie the hook 20–40 cm above the end of the line with a Palomar knot, leaving the hook pointing up.',
        'Прив’яжіть гачок за 20–40 см від кінця волосінні вузлом Паломар так, щоб гачок дивився вгору.',
      ),
      step(
        'Attach the sinker',
        'Закріпіть грузило',
        'Tie the sinker to the line end with a clinch knot or use a clip-on drop-shot weight.',
        'Прив’яжіть грузило до кінця волосінні вузлом клінч або використайте затискне дроп-шот грузило.',
      ),
      step(
        'Rig the bait',
        'Насадіть приманку',
        'Hook the soft plastic through the nose so it stays horizontal in the water.',
        'Насадіть силікон через ніс, щоб приманка трималася горизонтально у воді.',
      ),
      step(
        'Work the bait',
        'Анімуйте приманку',
        'Keep the line taut, shake the rod tip gently and pause; the sinker stays on the bottom.',
        'Тримайте волосінь натягнутою, легко потрясіть кінчиком вудилища й робіть паузу; грузило залишається на дні.',
      ),
    ],
    tips: [
      l('Keep the rod tip low and twitch the bait in place.', 'Тримайте кінчик вудилища низько й смикайте приманку на місці.'),
      l('Start with a short 20 cm leash and lengthen it if fish are passive.', 'Почніть із короткого повідця 20 см і подовжте його, якщо риба пасивна.'),
    ],
  },
  {
    id: 'pike-leader',
    category: 'rigs',
    title: l('Steel Leader for Pike', 'Щучий сталевий повідець'),
    summary: l(
      'A steel leader protects your main line from pike teeth. Simple to assemble and essential for every pike trip.',
      'Сталевий повідець захищає основну волосінь від зубів щуки. Простий у складанні й обов’язковий на кожній щучій риболовлі.',
    ),
    difficulty: 'beginner',
    durationMinutes: 3,
    fishIds: ['pike', 'zander'],
    materials: [
      l('Braid 0.14–0.18 mm', 'Плетінка 0.14–0.18 мм'),
      l('Steel leader 15–25 cm with a snap', 'Сталевий повідець 15–25 см із застібкою'),
      l('Swivel and lure', 'Вертлюг і приманка'),
    ],
    steps: [
      step(
        'Join braid and leader',
        'З’єднайте плетінку й повідець',
        'Tie the braid to the leader swivel with a Palomar or double Uni knot.',
        'Прив’яжіть плетінку до вертлюга повідця вузлом Паломар або подвійним Уні.',
      ),
      step(
        'Attach the lure',
        'Прикріпіть приманку',
        'Open the snap, attach the lure or wobbler and close it securely.',
        'Відкрийте застібку, приєднайте приманку чи воблер і надійно закрийте її.',
      ),
      step(
        'Check the leader',
        'Перевірте повідець',
        'Run your fingers along the steel and crimps — replace the leader if it is kinked.',
        'Проведіть пальцями по сталі й обтисканнях — замініть повідець, якщо він перекручений.',
      ),
    ],
    tips: [
      l('Use a short 15 cm leader for jigs, a longer one for wobblers.', 'Для джигів беріть короткий повідець 15 см, для воблерів — довший.'),
      l('Check the snap after every pike — it can be bent open.', 'Перевіряйте застібку після кожної щуки — її може розігнути.'),
    ],
  },
  {
    id: 'jig-rig',
    category: 'rigs',
    title: l('Jig Rig with Offset Hook', 'Джиговий монтаж з офсетним гачком'),
    summary: l(
      'A weedless soft-plastic rig for pike, zander and perch. The offset hook hides the point in grass and snags.',
      'Незачіпний монтаж на силікон для щуки, судака й окуня. Офсетний гачок ховає жало в траві та корчах.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 5,
    fishIds: ['pike', 'zander', 'perch'],
    materials: [
      l('Braid and fluorocarbon leader 0.30–0.40 mm', 'Плетінка та флюорокарбоновий повідець 0.30–0.40 мм'),
      l('Offset hook or jig head', 'Офсетний гачок або джиг-голова'),
      l('Sinker 6–20 g', 'Грузило 6–20 г'),
      l('Soft plastic lure', 'Силіконова приманка'),
    ],
    steps: [
      step(
        'Connect the leader',
        'З’єднайте повідець',
        'Join the braid and fluorocarbon leader with a double Uni knot and trim the tags.',
        'З’єднайте плетінку й флюорокарбоновий повідець подвійним вузлом Уні та підріжте кінці.',
      ),
      step(
        'Attach the weight',
        'Закріпіть грузило',
        'Tie on a jig head, or add a bullet sinker and a bead above an offset hook.',
        'Прив’яжіть джиг-голову або додайте кулеподібне грузило й намистину вище офсетного гачка.',
      ),
      step(
        'Rig the plastic',
        'Насадіть силікон',
        'Insert the hook point into the nose, bring it out of the back and hide the tip in the plastic.',
        'Введіть жало в ніс приманки, виведіть із задньої частини й сховайте кінчик у силіконі.',
      ),
      step(
        'Check the action',
        'Перевірте гру',
        'Dip the lure in water beside the bank to make sure the plastic swims straight.',
        'Опустіть приманку у воду біля берега, щоб переконатися, що силікон пливе рівно.',
      ),
    ],
    tips: [
      l('Match the hook size to the lure length so the plastic stays straight.', 'Підбирайте розмір гачка під довжину приманки, щоб силікон не викривлявся.'),
      l('Keep the sinker light in shallow water and heavier in current.', 'На мілині беріть легше грузило, на течії — важче.'),
    ],
  },

  /* ───────────────────────── Techniques ───────────────────────── */
  {
    id: 'spinning-jig',
    category: 'techniques',
    title: l('Spinning Jigging', 'Спінінгова джигова ловля'),
    summary: l(
      'Step-by-step jigging with soft plastics and jig heads. The core technique for pike, zander and perch.',
      'Покрокова джигова проводка з силіконом і джиг-головами. Базова техніка для щуки, судака й окуня.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 45,
    fishIds: ['pike', 'zander', 'perch'],
    materials: [
      l('Spinning rod 2.1–2.7 m', 'Спінінгове вудилище 2.1–2.7 м'),
      l('Reel 2500–4000', 'Котушка 2500–4000'),
      l('Braid 0.12–0.18 mm and leader', 'Плетінка 0.12–0.18 мм і повідець'),
      l('Jig heads 6–20 g and soft lures', 'Джиг-голови 6–20 г і силіконові приманки'),
    ],
    steps: [
      step(
        'Cast and let it sink',
        'Закиньте й дайте зануритися',
        'Cast past the promising edge and count seconds until the jig touches the bottom.',
        'Закиньте за перспективну бровку й рахуйте секунди, доки джиг не торкнеться дна.',
      ),
      step(
        'Jig the lure',
        'Анімуйте приманку',
        'Make two or three sharp strokes with the rod tip, lifting the jig 20–40 cm off the bottom.',
        'Зробіть два-три різкі помахи кінчиком вудилища, піднімаючи джиг на 20–40 см від дна.',
      ),
      step(
        'Pause and control the fall',
        'Пауза й контроль падіння',
        'Lower the rod, keep the line slightly taut and let the lure fall freely for 1–4 seconds.',
        'Опустіть вудилище, тримайте волосінь трохи натягнутою й дайте приманці вільно впасти 1–4 секунди.',
      ),
      step(
        'Set the hook',
        'Зробіть підсічку',
        'When you feel a tap or see the line twitch, sweep the rod firmly in a single motion.',
        'Коли відчуєте стук або побачите ривок волосінні, зробіть впевнену підсічку одним рухом.',
      ),
    ],
    tips: [
      l('In cold water lengthen pauses and use smaller lures.', 'У холодній воді подовжуйте паузи й використовуйте менші приманки.'),
      l('Cast upwind so the boat or bank does not pull the line.', 'Закидайте проти вітру, щоб вітер не витягував волосінь.'),
    ],
  },
  {
    id: 'float-fishing',
    category: 'techniques',
    title: l('Float Fishing', 'Поплавкова ловля'),
    summary: l(
      'A calm, precise technique for crucian, roach, carp and bream. Learn to feed the spot and read the float.',
      'Спокійна й точна техніка для карася, плітки, коропа та ляща. Навчіться пригодовувати точку й читати поплавок.',
    ),
    difficulty: 'beginner',
    durationMinutes: 40,
    fishIds: ['crucian', 'roach', 'carp', 'bream', 'tench'],
    materials: [
      l('Float rod 4–6 m', 'Поплавкове вудилище 4–6 м'),
      l('Float 1–3 g and line 0.14–0.22 mm', 'Поплавок 1–3 г і волосінь 0.14–0.22 мм'),
      l('Hooks #8–14, bait and groundbait', 'Гачки №8–14, наживка й прикормка'),
    ],
    steps: [
      step(
        'Choose the spot',
        'Оберіть місце',
        'Find moderate depth with a calm surface, away from strong current and noisy banks.',
        'Знайдіть помірну глибину зі спокійною поверхнею, подалі від сильної течії та гамірних берегів.',
      ),
      step(
        'Feed the spot',
        'Пригодовуйте точку',
        'Throw two or three small balls of groundbait and wait a few minutes for the fish to gather.',
        'Киньте два-три невеликі клубки прикормки й зачекайте кілька хвилин, доки риба збереться.',
      ),
      step(
        'Cast and sink the line',
        'Закиньте й занурте волосінь',
        'Cast gently, place the bait near the feed and sink the line by dipping the rod tip.',
        'Закиньте делікатно, покладіть наживку біля прикормки й занурте волосінь, опустивши кінчик вудилища.',
      ),
      step(
        'Strike and re-bait',
        'Підсікайте й пересаджуйте',
        'Strike when the float goes fully under or moves sideways, then re-bait regularly.',
        'Підсікайте, коли поплавок повністю йде під воду або рухається вбік, і регулярно пересаджуйте наживку.',
      ),
    ],
    tips: [
      l('Keep the bait moving naturally — twitch the float slightly from time to time.', 'Не залишайте наживку нерухомою — час від часу злегка ворушіть поплавок.'),
      l('Early morning and evening are usually the most productive.', 'Ранок і вечір зазвичай найпродуктивніші.'),
    ],
  },
  {
    id: 'feeder-fishing',
    category: 'techniques',
    title: l('Feeder Fishing', 'Фідерна ловля'),
    summary: l(
      'Bottom fishing with groundbait and a quiver tip. The most reliable way to catch bream, carp and roach on big water.',
      'Донна ловля з прикормкою та квівертипом. Найнадійніший спосіб ловити ляща, коропа й плітку на великій воді.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 50,
    fishIds: ['bream', 'carp', 'crucian', 'roach', 'tench'],
    materials: [
      l('Feeder rod 3.0–3.9 m and reel 3000–4000', 'Фідерне вудилище 3.0–3.9 м і котушка 3000–4000'),
      l('Line 0.22–0.28 mm', 'Волосінь 0.22–0.28 мм'),
      l('Feeders 30–60 g, hooks and groundbait', 'Годівниці 30–60 г, гачки та прикормка'),
    ],
    steps: [
      step(
        'Pick a flat bottom',
        'Знайдіть рівне дно',
        'Probe the bottom with a sinker or marker rod and choose a flat area with a gentle drop-off.',
        'Промацайте дно грузилом або маркерним вудилищем і оберіть рівну ділянку з плавним перепадом.',
      ),
      step(
        'Mix the groundbait',
        'Приготуйте прикормку',
        'Mix groundbait to the right moisture: it should hold in the feeder and break up slowly on the bottom.',
        'Змішайте прикормку до потрібної вологості: вона має триматися в годівниці й повільно розпадатися на дні.',
      ),
      step(
        'Cast to the same point',
        'Закидайте в одну точку',
        'Clip the line and cast to the chosen distance every time to build a tight feeding spot.',
        'Зафіксуйте волосінь і закидайте на обрану дистанцію щоразу, щоб створити щільну кормову пляму.',
      ),
      step(
        'Read the quiver tip',
        'Читайте квівертип',
        'Tighten the line at 45° and strike on a steady pull, strong bounce or slack line.',
        'Натягніть волосінь під 45° і підсікайте на впевнене потягування, різкий стрибок або провисання.',
      ),
    ],
    tips: [
      l('Start with frequent casts every 2–3 minutes, then stretch the intervals.', 'Почніть із частих закидань кожні 2–3 хвилини, потім збільшуйте інтервали.'),
      l('Change bait often: corn, maggot and worm can be alternated.', 'Частіше змінюйте наживку: кукурудзу, опариша й черв’яка можна чергувати.'),
    ],
  },
  {
    id: 'winter-ice',
    category: 'techniques',
    title: l('Winter Ice Fishing', 'Зимова ловля зі льоду'),
    summary: l(
      'How to fish safely from the ice: find depth, work a winter jig and watch for bites in the cold season.',
      'Як безпечно ловити зі льоду: знайти глибину, анімувати зимову мормишку й не пропустити поклівку в холодну пору.',
    ),
    difficulty: 'advanced',
    durationMinutes: 55,
    fishIds: ['perch', 'roach', 'bream', 'pike'],
    materials: [
      l('Ice auger and ice safety picks', 'Кригоруб і льодові саморятувальні шила'),
      l('Winter rod with a sensitive tip', 'Зимове вудилище з чутливим кінчиком'),
      l('Winter jig or balance lure and bait', 'Зимова мормишка або балансир і наживка'),
      l('Warm clothes and a depth finder', 'Теплий одяг і глибиномір'),
    ],
    steps: [
      step(
        'Check the ice',
        'Перевірте лід',
        'Only step on ice at least 7–10 cm thick, avoid cracks near the current and never go alone.',
        'Виходьте лише на лід товщиною щонайменше 7–10 см, уникайте тріщин біля течії й ніколи не ходьте самі.',
      ),
      step(
        'Drill and measure',
        'Пробуріть і виміряйте',
        'Drill two or three holes 3–5 m apart and measure the depth in each one.',
        'Пробуріть дві-три лунки за 3–5 м одна від одної й виміряйте глибину в кожній.',
      ),
      step(
        'Work the lure',
        'Анімуйте приманку',
        'Lower the jig to the bottom, lift it slightly and make short rhythmic shakes with pauses.',
        'Опустіть мормишку до дна, трохи підніміть і робіть короткі ритмічні струси з паузами.',
      ),
      step(
        'Hook and land',
        'Підсікайте й витягуйте',
        'On a light tap lift the rod smoothly, then pull the fish out without jerking the line.',
        'На легкий стук плавно підніміть вудилище, а потім витягніть рибу без різких ривків.',
      ),
    ],
    tips: [
      l('Carry ice picks and a rope — safety comes before any catch.', 'Візьміть льодові шила й мотузку — безпека важливіша за будь-який улов.'),
      l('Change holes every 15–20 minutes if there are no bites.', 'Якщо поклівок немає, змінюйте лунки кожні 15–20 хвилин.'),
    ],
  },
  {
    id: 'trolling',
    category: 'techniques',
    title: l('Trolling', 'Тролінг'),
    summary: l(
      'Fishing from a moving boat along depth edges. Covers lots of water in search of pike, zander and trout.',
      'Ловля з човна на ходу вздовж перепадів глибин. Дозволяє обловити багато води в пошуках щуки, судака й форелі.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 40,
    fishIds: ['pike', 'zander', 'trout', 'asp'],
    materials: [
      l('Boat and trolling rod 2.1–2.4 m', 'Човен і тролінгове вудилище 2.1–2.4 м'),
      l('Reel 3000–4000 and braid', 'Котушка 3000–4000 і плетінка'),
      l('Wobblers 7–12 cm and an echo sounder', 'Воблери 7–12 см і ехолот'),
    ],
    steps: [
      step(
        'Find the edge',
        'Знайдіть бровку',
        'Use the echo sounder and map to locate drop-offs, channels and depth changes.',
        'За допомогою ехолота й карти знайдіть бровки, русла та перепади глибин.',
      ),
      step(
        'Let the lure out',
        'Відпустіть приманку',
        'Release 30–50 m of line and keep the lure above the edge, not on the bottom.',
        'Відпустіть 30–50 м волосінні й ведіть приманку над бровкою, а не по дну.',
      ),
      step(
        'Steer along the drop-off',
        'Ведіть човен уздовж бровки',
        'Keep the speed at 3–5 km/h, moving parallel to the depth edge and turning gently.',
        'Тримайте швидкість 3–5 км/год, рухаючись паралельно бровці й плавно повертаючи.',
      ),
      step(
        'Vary the speed',
        'Змінюйте швидкість',
        'Speed up briefly to trigger predators, then slow down and listen for the reel to sing.',
        'Коротко пришвидшіться, щоб спровокувати хижака, потім сповільніться й слухайте, чи не заспівала котушка.',
      ),
    ],
    tips: [
      l('Mark hooked spots on the echo sounder or in the trip notes.', 'Позначайте перспективні точки на ехолоті або в нотатках до виїзду.'),
      l('Watch the weather and never troll near swimmers or narrow channels.', 'Стежте за погодою й ніколи не тролінгуйте біля купальників чи у вузьких протоках.'),
    ],
  },

  /* ───────────────────────── Tutorials ───────────────────────── */
  {
    id: 'first-spinning',
    category: 'tutorials',
    title: l('Your First Spinning Setup', 'Перша спінінгова снасть'),
    summary: l(
      'What to buy and how to assemble a balanced spinning rod, reel, line and lure for your first trips.',
      'Що купити й як зібрати збалансоване спінінгове вудилище, котушку, волосінь і приманку для перших виїздів.',
    ),
    difficulty: 'beginner',
    durationMinutes: 10,
    fishIds: ['pike', 'perch', 'zander'],
    materials: [
      l('Spinning rod 2.1–2.4 m, medium action', 'Спінінгове вудилище 2.1–2.4 м, середній стрій'),
      l('Reel 2500–3000', 'Котушка 2500–3000'),
      l('Braid 0.12–0.14 mm and a leader', 'Плетінка 0.12–0.14 мм і повідець'),
      l('Three or four lures for different depths', 'Три-чотири приманки для різних глибин'),
    ],
    steps: [
      step(
        'Match rod and reel',
        'Підберіть вудилище й котушку',
        'Choose a rod and reel from the same weight class so the setup feels balanced in your hand.',
        'Оберіть вудилище й котушку одного класу ваги, щоб снасть відчувалася збалансованою в руці.',
      ),
      step(
        'Spool the line',
        'Намотуйте волосінь',
        'Spool the line as described in the reel manual, leaving 1–2 mm of free spool edge.',
        'Намотуйте волосінь згідно з інструкцією до котушки, залишивши 1–2 мм вільного бортика шпулі.',
      ),
      step(
        'Attach the leader and lure',
        'Приєднайте повідець і приманку',
        'Join braid and leader with double Uni and tie the lure with a Rapala loop or Palomar knot.',
        'З’єднайте плетінку й повідець подвійним Уні та прив’яжіть приманку петлею Рапала або Паломаром.',
      ),
      step(
        'Make first casts',
        'Зробіть перші закидання',
        'Practise ten control casts in an open area, checking for line twist and loose coils.',
        'Потренуйте десять контрольних закидань на відкритому місці, стежачи за перекручуванням і петлями волосінні.',
      ),
    ],
    tips: [
      l('Do not overfill the spool — loose line causes tangles.', 'Не переповнюйте шпулю — вільна волосінь утворює бороди.'),
      l('Carry line cutters and pliers in a pocket or vest.', 'Носіть різак і плоскогубці в кишені або жилеті.'),
    ],
  },
  {
    id: 'reading-water',
    category: 'tutorials',
    title: l('How to Read a Waterbody', 'Як читати водойму'),
    summary: l(
      'Where fish stand and how to find promising spots on an unfamiliar river, lake or reservoir.',
      'Де стоїть риба й як знайти перспективні точки на незнайомій річці, озері чи водосховищі.',
    ),
    difficulty: 'intermediate',
    durationMinutes: 10,
    fishIds: ['pike', 'zander', 'perch', 'bream', 'carp'],
    materials: [
      l('Polarised sunglasses', 'Поляризаційні окуляри'),
      l('Depth sounder or marker sinker', 'Ехолот або маркерне грузило'),
      l('Notebook or trip notes', 'Блокнот або нотатки до виїзду'),
    ],
    steps: [
      step(
        'Look for changes',
        'Шукайте перепади',
        'Fish gather where depth, current, light or bottom changes — edges, channel bends and snags.',
        'Риба збирається там, де змінюється глибина, течія, світло чи дно — на бровках, поворотах русла та в корчах.',
      ),
      step(
        'Use cover',
        'Використовуйте укриття',
        'Check reeds, fallen trees, bridge piles and shaded banks first — predators ambush from cover.',
        'Спочатку перевіряйте очерет, затоплені дерева, опори мостів і затінені береги — хижаки полюють із засідки.',
      ),
      step(
        'Watch the surface',
        'Спостерігайте за поверхнею',
        'Ripples, fleeing fry and birds diving show where active fish are feeding right now.',
        'Хвильки, втеча малька й пірнання птахів показують, де риба годується просто зараз.',
      ),
      step(
        'Move with a plan',
        'Рухайтеся за планом',
        'Spend 20–30 minutes on a spot without bites, then move to the next point or change the depth.',
        'Проведіть на точці 20–30 хвилин без поклівок, потім переходьте далі або змінюйте глибину.',
      ),
    ],
    tips: [
      l('Fish follow structure, not empty open water.', 'Риба тримається структури, а не порожньої відкритої води.'),
      l('Write down promising spots and water level so you can return later.', 'Записуйте перспективні точки й рівень води, щоб повернутися туди пізніше.'),
    ],
  },
  {
    id: 'seasonal-baits',
    category: 'tutorials',
    title: l('Seasonal Baits and Lures', 'Сезонні наживки та приманки'),
    summary: l(
      'How water temperature changes fish preferences and which baits or lures to offer in every season.',
      'Як температура води змінює вподобання риби й які наживки чи приманки пропонувати в кожну пору року.',
    ),
    difficulty: 'beginner',
    durationMinutes: 8,
    fishIds: ['carp', 'crucian', 'roach', 'pike', 'perch'],
    materials: [
      l('Bait box with worms, maggots and corn', 'Наживочниця з черв’яками, опаришем і кукурудзою'),
      l('Set of soft lures and wobblers', 'Набір силіконових приманок і воблерів'),
      l('Thermometer or weather app', 'Термометр або погодний застосунок'),
    ],
    steps: [
      step(
        'Winter: slow and animal',
        'Зима: повільно й тваринне',
        'Offer bloodworm, small jigs and slow retrieves — fish are cold and cautious.',
        'Пропонуйте мотиль, дрібні мормишки й повільну проводку — риба холодна й обережна.',
      ),
      step(
        'Spring: wake-up time',
        'Весна: час пробудження',
        'Try live bait, wobblers, worms and bright lures as fish move to spawning grounds and warm shallows.',
        'Спробуйте живця, воблери, черв’яків і яскраві приманки, коли риба виходить до нерестовищ і теплих мілин.',
      ),
      step(
        'Summer: plant baits',
        'Літо: рослинні наживки',
        'Use corn, peas, boilies and silicone lures; fish early in the morning and late in the evening.',
        'Використовуйте кукурудзу, горох, бойли й силікон; ловіть рано вранці та пізно ввечері.',
      ),
      step(
        'Autumn: bigger and meatier',
        'Осінь: більше й ситніше',
        'Switch to larger lures, wobblers and animal baits as predators feed heavily before winter.',
        'Переходьте на більші приманки, воблери й тваринні наживки, коли хижаки активно годуються перед зимою.',
      ),
    ],
    tips: [
      l('Follow water temperature: every species has its own comfort range.', 'Стежте за температурою води: у кожного виду свій комфортний діапазон.'),
      l('In cold water fish prefer animal bait; in warm water — plant baits.', 'У холодній воді риба віддає перевагу тваринним наживкам, у теплій — рослинним.'),
    ],
  },
  {
    id: 'catch-release',
    category: 'tutorials',
    title: l('Safe Catch & Release', 'Безпечне повернення риби у воду'),
    summary: l(
      'Simple rules to handle a fish carefully, take a quick photo and release it healthy back into the water.',
      'Прості правила дбайливого поводження з рибою, швидкого фото й повернення її здоровою у воду.',
    ),
    difficulty: 'beginner',
    durationMinutes: 6,
    fishIds: [...fishIds],
    materials: [
      l('Wet unhooking mat', 'Волога підстилка для риби'),
      l('Hook releaser or forceps', 'Екстрактор або пінцет для гачка'),
      l('Wet hands and a measuring ruler', 'Вологі руки й лінійка'),
    ],
    steps: [
      step(
        'Wet everything',
        'Змочіть усе',
        'Wet your hands and the mat before touching the fish so the protective slime stays intact.',
        'Змочіть руки й підстилку перед тим, як торкнутися риби, щоб захисний слиз залишився цілим.',
      ),
      step(
        'Support horizontally',
        'Тримайте горизонтально',
        'Hold the fish horizontally with one hand under the belly and the other near the tail.',
        'Тримайте рибу горизонтально: одна рука під черевом, інша біля хвоста.',
      ),
      step(
        'Remove the hook and measure',
        'Зніміть гачок і виміряйте',
        'Use forceps to back the hook out, measure the fish and take a picture in a few seconds.',
        'Пінцетом обережно вийміть гачок, виміряйте рибу й зробіть фото за кілька секунд.',
      ),
      step(
        'Release into the water',
        'Відпустіть у воду',
        'Lower the fish head-first into the water and hold it near the tail until it swims away.',
        'Опустіть рибу головою у воду й притримайте біля хвоста, доки вона не попливе.',
      ),
    ],
    tips: [
      l('Keep fish out of the water for no more than 20–30 seconds.', 'Не тримайте рибу поза водою довше 20–30 секунд.'),
      l('Use barbless hooks where possible — they come out faster and cause less harm.', 'За можливості використовуйте безбороді гачки — вони швидше виходять і менше травмують.'),
    ],
  },
];

export function localizedAcademyText(entry: AcademyEntry, language: LanguageCode): string {
  const parts = [
    pickLocalized(entry.title, language),
    pickLocalized(entry.summary, language),
    ...entry.materials.map((item) => pickLocalized(item, language)),
    ...entry.steps.flatMap((item) => [pickLocalized(item.title, language), pickLocalized(item.text, language)]),
    ...entry.tips.map((item) => pickLocalized(item, language)),
  ];
  return parts.join(' ').toLowerCase();
}
