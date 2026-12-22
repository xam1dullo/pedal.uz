// The twelve elements that an automated training ground must have for categories B, C and D:
// Cabinet resolution 408 (31.05.2018), requirements for exam facilities, clause 2 b
// (lex.uz/docs/3765833). Names and order follow the resolution. The steps are general
// driving practice, not the official scoring.

/** One leg of the drive: an SVG path, driven forwards or in reverse, then a stop. */
export interface Leg { d: string; rev?: boolean; ms: number; wait?: number }

export interface Exercise {
	id: string;
	name: string;
	short: string;
	about: string;
	steps: string[];
	mistakes: string[];
	rule?: string;
	/** Drawing: viewBox 0 0 400 260, seen from above. */
	art: string;
	legs: Leg[];
}

const road = (d: string, w = 62) => `<path d="${d}" fill="none" class="rd" stroke-width="${w}"/>`;
const line = (d: string, w = 3, dash = '') => `<path d="${d}" fill="none" class="ln" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const mid = (d: string) => line(d, 2.5, '12 10');
const cone = (x: number, y: number) => `<g transform="translate(${x} ${y})"><rect x="-6" y="-6" width="12" height="12" rx="2" class="cn"/><circle r="2.8" class="ln-f"/></g>`;
const cones = (...p: [number, number][]) => p.map(([x, y]) => cone(x, y)).join('');
const parked = (x: number, y: number) => `<g transform="translate(${x} ${y})" class="pk"><rect x="-27" y="-13" width="54" height="26" rx="7"/><rect x="4" y="-10" width="9" height="20" rx="3" class="gl"/><rect x="-20" y="-10" width="7" height="20" rx="3" class="gl"/></g>`;

export const EXERCISES: Exercise[] = [
	{
		id: 'start', name: 'Harakatni boshlash (Start)', short: 'Start',
		about: 'Mashinaga oʻtirgandan birinchi metrgacha boʻlgan hamma narsa: tayyorgarlik ham mashqning bir qismi.',
		steps: ['Oʻrindiq va koʻzgularni sozlang, kamarni taqing.', 'Stsepleniyeni bosib, dvigatelni yoqing, 1-uzatmani tanlang.', 'Chap burilish chirogʻini yoqing, koʻzguga va yelka osha orqaga qarang.', 'Gaz va stsepleniyeni moslab, qoʻl tormozini tushiring va silliq qoʻzgʻaling.'],
		mistakes: ['Kamarni yurib ketgandan keyin taqish.', 'Qoʻl tormozini tushirishni unutish.', 'Burilish chirogʻini yoqmaslik.'],
		rule: 'Kamar harakat boshlanishidan oldin taqiladi (YHQ 9-band), ishora ham oldindan beriladi (45- va 46-band).',
		art: road('M0 130H400', 78) + line('M0 91H400') + line('M0 169H400') + line('M112 93V167', 6) + cones([112, 78], [112, 182]),
		legs: [{ d: 'M72 130H360', ms: 2600, wait: 900 }],
	},
	{
		id: 'piyodalar-otish-joyi', name: 'Piyodalar oʻtish joyi', short: 'Piyodalar oʻtishi',
		about: '«Zebra»ga yaqinlashish va piyodani oʻtkazib yuborish.',
		steps: ['Belgini koʻrishingiz bilan gazni qoʻyib yuboring.', 'Ikki tomonga qarang: piyoda oʻtayotgan yoki yoʻlga tushgan boʻlishi mumkin.', 'Piyoda boʻlsa, chiziq oldida toʻliq toʻxtang.', 'Yoʻl boʻshagach, 1-uzatmada qoʻzgʻaling.'],
		mistakes: ['«Zebra» ustida toʻxtab qolish.', 'Piyodaga signal berib shoshirish.'],
		rule: 'Tartibga solinmagan oʻtish joyida piyodalar oʻtkazib yuboriladi (YHQ 109-band).',
		art: road('M0 130H400', 96) + line('M0 82H400') + line('M0 178H400') + mid('M0 130H196M268 130H400') + [88, 102, 116, 130, 144, 158].map((y) => `<rect x="222" y="${y}" width="34" height="8" class="ln-f"/>`).join('') + line('M204 133V176', 6),
		legs: [{ d: 'M40 155H168', ms: 1700, wait: 1100 }, { d: 'M168 155H365', ms: 1700, wait: 600 }],
	},
	{
		id: 'estakada', name: 'Toʻxtash va tik balandlikka koʻtarilish (estakada)', short: 'Estakada',
		about: 'Koʻtarilishda toʻxtab, orqaga ketmasdan yana qoʻzgʻalish. Koʻpchilik eng koʻp qoʻrqadigan mashq.',
		steps: ['Koʻtarilishda belgilangan joyda toʻxtang va qoʻl tormozini torting.', '1-uzatmani tanlab, gazni gorizontal yoʻldagidan koʻproq bosing.', 'Stsepleniyeni ushlash nuqtasigacha koʻtaring: aylanish pasayadi, mashinaning old qismi biroz koʻtariladi.', 'Shundagina qoʻl tormozini tushiring va yuqoriga chiqing.'],
		mistakes: ['Qoʻl tormozini mashina tortmasdan oldin tushirish: orqaga ketadi.', 'Gaz yetmasligi: dvigatel oʻchadi.'],
		art: `<path d="M0 210H90L230 128H290L400 192V260H0Z" class="rd-f"/>` + line('M0 210H90L230 128H290L400 192', 4) + line('M178 158.5V146', 5) + cones([186, 140]),
		legs: [{ d: 'M34 199H86L148 163', ms: 1700, wait: 1500 }, { d: 'M148 163L228 116H290L352 152', ms: 2200, wait: 600 }],
	},
	{
		id: '90-gradus', name: '90 gradus burchak ostida burilishlar', short: '90° burilish',
		about: 'Tor yoʻlakda oʻngga va chapga tik burilish. Gabaritni his qilish mashqi.',
		steps: ['1-uzatmada, piyoda tezligida yaqinlashing.', 'Burilishga qarama-qarshi chetga yaqinroq turing.', 'Old gʻildirak burchakka yetganda rulni tez va oxirigacha burang.', 'Mashina toʻgʻrilanishi bilan rulni qaytaring va ikkinchi burilishga joylashing.'],
		mistakes: ['Rulni kech burash: old burchak chiziqni bosadi.', 'Rulni erta burash: orqa gʻildirak ichki burchakni bosadi.'],
		art: road('M0 206H200V56H400', 64) + line('M0 174H168V24H400') + line('M0 238H232V88H400') + cones([168, 174], [232, 88], [232, 238], [168, 24]),
		legs: [{ d: 'M30 208H160Q202 208 202 166V98Q202 54 246 54H366', ms: 4600, wait: 800 }],
	},
	{
		id: 'boks', name: 'Tor joyda qayrilib olish uchun boksga kirish', short: 'Boks',
		about: 'Orqaga yurib boksga kirish va qarama-qarshi tomonga chiqish.',
		steps: ['Boksdan oʻtib, undan uzoqroq chetda toʻxtang.', 'Orqaga uzatmani tanlang, ikkala koʻzguga va orqaga qarang.', 'Orqa gʻildirak boks burchagiga yetganda rulni boks tomonga burang.', 'Koʻzgularda yon chiziqlar teng koʻringanda rulni toʻgʻrilang, chiziqqa yetmasdan toʻxtang.', 'Burilish chirogʻini yoqib, kelgan tomoningizga chiqing.'],
		mistakes: ['Faqat bitta koʻzguga qarash.', 'Boks oxiridagi chiziqni bosib ketish.'],
		rule: 'Orqaga yurish harakatning boshqa ishtirokchilariga xalaqit bermasligi kerak (YHQ 63-band).',
		art: road('M0 78H400', 88) + `<rect x="166" y="120" width="68" height="118" class="rd-f"/>` + line('M0 34H400') + line('M0 122H168V236H232V122H400') + cones([168, 122], [232, 122], [168, 236], [232, 236]),
		legs: [{ d: 'M40 62H318', ms: 2200, wait: 600 }, { d: 'M318 62H290Q200 62 200 150V192', rev: true, ms: 3000, wait: 700 }, { d: 'M200 192V150Q200 84 130 84H34', ms: 2600, wait: 700 }],
	},
	{
		id: 'svetoforli-chorraha', name: 'Harakat tartibga solingan chorraha', short: 'Svetofor',
		about: 'Svetofor boʻyicha toʻxtash va chorrahadan oʻtish.',
		steps: ['Kerakli tasmani oldindan egallang.', 'Qizil yoki sariqda toʻxtash chizigʻidan oʻtmasdan toʻxtang.', 'Qizil bilan sariq birga yonganda 1-uzatmani tanlab turing.', 'Yashil yongach, chorraha boʻshligiga qarab qoʻzgʻaling.'],
		mistakes: ['Toʻxtash chizigʻini bosib toʻxtash.', 'Qizil bilan sariq yonganda yurib ketish.'],
		rule: 'Toʻxtash chizigʻi oldida, u boʻlmasa kesishayotgan yoʻl chetida toʻxtaladi (YHQ 41-band).',
		art: road('M0 130H400', 84) + road('M232 0V260', 84) + mid('M0 130H186M278 130H400') + mid('M232 0V84M232 176V260') + line('M184 133V171', 6) + `<g transform="translate(170 196)"><rect x="-10" y="-14" width="20" height="50" rx="5" class="box"/><circle cy="-5" r="5.5" class="lr"/><circle cy="10" r="5.5" class="ly"/><circle cy="25" r="5.5" class="lg"/></g>`,
		legs: [{ d: 'M36 152H148', ms: 1500, wait: 1600 }, { d: 'M148 152H366', ms: 1900, wait: 600 }],
	},
	{
		id: 'ilon-izi', name: 'Ilon izi', short: 'Ilon izi',
		about: 'Konuslar orasidan ketma-ket chapga va oʻngga burilib oʻtish.',
		steps: ['1-uzatmada, bir xil past tezlikda kiring.', 'Konus yelkangiz toʻgʻrisiga kelganda rulni keyingi tomonga burang.', 'Yaqin konusga emas, undan keyingisiga qarang.', 'Oxirgi konusdan keyin rulni toʻgʻrilang.'],
		mistakes: ['Yoʻl oʻrtasida gazni keskin bosish.', 'Rulni kech qaytarish: keyingi konusga ulgurmaysiz.'],
		art: `<rect y="42" width="400" height="176" class="rd-f"/>` + line('M0 42H400') + line('M0 218H400') + cones([92, 130], [164, 130], [236, 130], [308, 130]),
		legs: [{ d: 'M22 130C52 130 62 86 92 86S134 174 164 174S206 86 236 86S278 174 308 174S346 130 378 130', ms: 5200, wait: 700 }],
	},
	{
		id: 'parallel-toxtash', name: 'Orqaga harakatlanib parallel toʻxtash (parkovka)', short: 'Parallel parkovka',
		about: 'Ikki mashina orasidagi joyga orqaga yurib kirish.',
		steps: ['Oldingi mashina yonida, undan taxminan bir metr narida toʻxtang.', 'Orqaga sekin yurib, rulni oʻngga oxirigacha burang.', 'Mashina taxminan 45 gradusga burilganda rulni toʻgʻrilang.', 'Old burchagingiz oldingi mashinadan oʻtgach, rulni chapga oxirigacha burang.', 'Yoʻl chetiga parallel boʻlganda toʻxtang.'],
		mistakes: ['Rulni chapga erta burash: oldingi mashinaga tegasiz.', 'Orqa gʻildirakni chetki chiziqqa chiqarish.'],
		art: `<rect y="50" width="400" height="156" class="rd-f"/>` + line('M0 50H400') + line('M0 206H400') + line('M128 206V162M268 206V162', 3) + parked(84, 184) + parked(312, 184) + mid('M0 158H128M268 158H400'),
		legs: [{ d: 'M40 126H312', ms: 2100, wait: 600 }, { d: 'M312 126C262 126 250 184 192 184', rev: true, ms: 3200, wait: 500 }, { d: 'M192 184H200', ms: 500, wait: 1000 }],
	},
	{
		id: 'temir-yol', name: 'Temir yoʻl kesishmasi (tartibga solinmagan)', short: 'Temir yoʻl',
		about: 'Svetofor va shlagbaumsiz kesishmadan xavfsiz oʻtish.',
		steps: ['Belgini koʻrgach, sekinlab, 1- yoki 2-uzatmaga oʻting.', 'Toʻxtash chizigʻi yoki «Toʻxtamasdan harakatlanish taqiqlangan» belgisi boʻlsa, toʻliq toʻxtang.', 'Poyezd yoʻqligiga ikki tomonga qarab ishonch hosil qiling.', 'Relslar ustida toʻxtamasdan va uzatma almashtirmasdan oʻting.'],
		mistakes: ['Relslar ustida uzatma almashtirish: dvigatel oʻchib qolishi mumkin.', 'Kesishmadan keyin tirbandlik boʻlsa ham kirish.'],
		rule: 'Shlagbaum va chiziq boʻlmasa, birinchi relsgacha kamida 10 metr qoldirib toʻxtaladi (YHQ 119-band).',
		art: road('M0 130H400', 84) + line('M0 88H400') + line('M0 172H400') + `<g class="rail"><path d="M240 0V260M264 0V260"/><path d="${Array.from({ length: 13 }, (_, i) => `M232 ${10 + i * 20}H272`).join('')}" class="tie"/></g>` + line('M176 133V170', 6),
		legs: [{ d: 'M36 152H140', ms: 1500, wait: 1300 }, { d: 'M140 152H366', ms: 2200, wait: 600 }],
	},
	{
		id: 'tezlashish', name: 'Tezlashish boʻlagi', short: 'Tezlashish',
		about: 'Belgilangan masofada tezlik olish va uzatmani vaqtida almashtirish.',
		steps: ['1-uzatmada qoʻzgʻaling va stsepleniyeni toʻliq qoʻyib yuboring.', 'Tezlik olgach, gazni qoʻyib yuborib, 2-uzatmaga oʻting.', 'Boʻlak oxirigacha kerakli tezlikka chiqing.', 'Boʻlakdan keyin tezlikni silliq kamaytiring.'],
		mistakes: ['Butun boʻlakni 1-uzatmada oʻtish.', 'Uzatma almashtirayotganda gazni bosib turish.'],
		art: road('M0 130H400', 78) + line('M0 91H400') + line('M0 169H400') + line('M80 93V167M326 93V167', 5) + `<g class="ln-f"><path d="M128 122h30v-8l18 16-18 16v-8h-30zM206 122h44v-8l18 16-18 16v-8h-44z" opacity=".5"/></g>`,
		legs: [{ d: 'M36 130H370', ms: 1900, wait: 900 }],
	},
	{
		id: 'avariya-toxtash', name: 'Avariya holatda toʻxtash', short: 'Avariya toʻxtashi',
		about: 'Ishora berilganda darhol toʻxtash va boshqalarni ogohlantirish.',
		steps: ['Ishorani koʻrgan yoki eshitgan zahoti tormozni qattiq bosing.', 'Mashina toʻxtashidan oldin stsepleniyeni ham bosing.', 'Rulni toʻgʻri ushlang.', 'Toʻxtagach, avariya ishorasini yoqing.'],
		mistakes: ['Avariya ishorasini yoqishni unutish.', 'Avval stsepleniyeni, keyin tormozni bosish: toʻxtash masofasi uzayadi.'],
		rule: 'Avariya ishorasi toʻxtash taqiqlangan joyda majburiy toʻxtaganda ham yoqiladi (YHQ 50-band).',
		art: road('M0 130H400', 78) + line('M0 91H400') + line('M0 169H400') + mid('M0 130H400') + `<path d="M150 146H236M150 156H236" class="skid"/>`,
		legs: [{ d: 'M36 150H250', ms: 1300, wait: 2200 }],
	},
	{
		id: 'finish', name: 'Harakatni yakunlash (Finish)', short: 'Finish',
		about: 'Belgilangan joyda toʻxtab, mashinani qoldirishga tayyorlash.',
		steps: ['Oʻng burilish chirogʻini yoqib, chetga yaqinlashing.', 'Finish chizigʻi oldida silliq toʻxtang.', 'Qoʻl tormozini torting, uzatmani neytralga oling.', 'Dvigatelni oʻchiring, keyin kamarni yeching.'],
		mistakes: ['Qoʻl tormozisiz tormozdan oyoqni olish.', 'Finish chizigʻidan oʻtib toʻxtash.'],
		rule: 'Mashina oʻz-oʻzidan yurib ketmasligi uchun chora koʻrilgandan keyingina joy tashlab chiqiladi (YHQ 95-band).',
		art: road('M0 130H400', 78) + line('M0 91H400') + line('M0 169H400') + Array.from({ length: 12 }, (_, i) => `<rect x="${308 + (i % 2) * 9}" y="${94 + i * 6}" width="9" height="6" class="ln-f"/>`).join('') + cones([317, 78], [317, 182]),
		legs: [{ d: 'M36 130H268', ms: 2400, wait: 1600 }],
	},
];

export const EXERCISE_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

const CAR = `<rect x="-27" y="-13" width="54" height="26" rx="8" class="car"/><rect x="3" y="-10" width="10" height="20" rx="3" class="gl"/><rect x="-20" y="-10" width="7" height="20" rx="3" class="gl"/><path d="M-12-13V13" class="stripe"/>`;

/** Top view of an exercise. The car stands at the start; drive.ts moves it. */
export function exerciseSvg(e: Exercise, label = true): string {
	const first = /^M([\d.]+) ([\d.]+)/.exec(e.legs[0]!.d)!;
	return `<svg class="ex" viewBox="0 0 400 260" ${label ? `role="img" aria-label="${e.name}: mashq chizmasi"` : 'aria-hidden="true"'}><rect width="400" height="260" class="gr"/>${e.art}${e.legs.map((l) => `<path d="${l.d}" data-leg class="way${l.rev ? ' rev' : ''}"/>`).join('')}<g data-car transform="translate(${first[1]} ${first[2]})">${CAR}</g></svg>`;
}
