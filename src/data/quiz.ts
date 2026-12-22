// Practical questions: warning lights, checks before driving and faults that forbid driving.
// Fault limits come from annex 3 of the Uzbek traffic rules (lex.uz/docs/5953883).

export type LampId = 'moy' | 'akkum' | 'harorat' | 'tormoz' | 'abs' | 'dvigatel' | 'yostiq' | 'kamar' | 'uzoq' | 'tuman';
export interface QuizQuestion { id: string; q: string; o: string[]; w: string; lamp?: LampId; src?: string }

const RED = '#ff5a4d', AMBER = '#ffb020', BLUE = '#5aa9ff';
const P = (c: string, d: string, extra = '') => `<g fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${d.split('|').map((x) => `<path d="${x}"/>`).join('')}${extra}</g>`;

/** Dashboard lamps, viewBox 0 0 64 64. */
export const LAMPS: Record<LampId, { name: string; svg: string }> = {
	moy: { name: 'Moy bosimi', svg: P(RED, 'M12 30h8l4-5h10l4 5 14-6-12 20H20V34h-8zM29 25v-5M24 20h10|M55 32c3 4 3 7 0 7s-3-3 0-7z') },
	akkum: { name: 'Akkumulyator', svg: P(RED, 'M9 21h46v27H9zM17 21v-6M47 21v-6M16 34h10M38 34h10M43 29v10') },
	harorat: { name: 'Dvigatel harorati', svg: P(RED, 'M32 11v24M32 15h8M32 23h8|M10 47c4-4 7-4 11 0s7 4 11 0 7-4 11 0 7 4 11 0', `<circle cx="32" cy="39" r="4.6" fill="${RED}"/>`) },
	tormoz: { name: 'Tormoz tizimi', svg: P(RED, 'M12 18a24 24 0 0 0 0 28M52 18a24 24 0 0 1 0 28|M32 22v13', `<circle cx="32" cy="32" r="16"/><circle cx="32" cy="41.5" r="1.4" fill="${RED}"/>`) },
	abs: { name: 'ABS', svg: P(AMBER, 'M10 18a24 24 0 0 0 0 28M54 18a24 24 0 0 1 0 28', '<circle cx="32" cy="32" r="17"/>') + `<text x="32" y="37" text-anchor="middle" font-family="Barlow,Arial,sans-serif" font-weight="600" font-size="14" fill="${AMBER}">ABS</text>` },
	dvigatel: { name: 'Dvigatelni tekshiring', svg: P(AMBER, 'M16 27h6l5-5h13l6 6h3v-3h6v18h-6v-4h-3l-5 7H25l-6-6h-3zM16 31h-6M10 26v12M32 22v-6M26 16h12') },
	yostiq: { name: 'Havo yostigʻi', svg: P(RED, 'M20 50l4-17c1-4 6-5 9-2l5 8 10 2M24 52h20', `<circle cx="25" cy="18" r="5"/><circle cx="43" cy="24" r="9"/>`) },
	kamar: { name: 'Xavfsizlik kamari', svg: P(RED, 'M18 54V38c0-8 5-12 14-12s14 4 14 12v16M22 29l20 24', `<circle cx="32" cy="15" r="6.5"/>`) },
	uzoq: { name: 'Uzoqni yorituvchi fara', svg: P(BLUE, 'M34 16c14 0 20 7 20 16s-6 16-20 16c-4-9-4-23 0-32z|M26 18H9M24 27H7M24 37H7M26 46H9') },
	tuman: { name: 'Orqa tuman chirogʻi', svg: P(AMBER, 'M30 16c-14 0-20 7-20 16s6 16 20 16c4-9 4-23 0-32z|M38 21h17M40 32h17M38 43h17|M47 14c-4 6 4 9 0 15s4 9 0 21') },
};

export const lampSvg = (id: LampId): string => `<svg viewBox="0 0 64 64" role="img" aria-label="Asboblar panelidagi chiroq">${LAMPS[id].svg}</svg>`;

export const QUIZ: QuizQuestion[] = [
	{ id: 'moy', lamp: 'moy', q: 'Yoʻlda shu qizil chiroq yondi. Nima qilasiz?', o: ['Xavfsiz joyda toʻxtab, dvigatelni darhol oʻchirasiz', 'Tezlikni oshirib, ustaxonaga yetib olasiz', 'Chiroq oʻchguncha sekin yurasiz', 'Ertaga moy quyasiz'], w: 'Moy bosimi yoʻq. Dvigatel ishlashda davom etsa, bir necha daqiqada ishdan chiqadi.' },
	{ id: 'akkum', lamp: 'akkum', q: 'Yurib ketayotganda bu chiroq yonib qoldi. Nimani bildiradi?', o: ['Akkumulyator zaryad olmayapti', 'Yonilgʻi tugayapti', 'Eshik ochiq qolgan', 'Tormoz suyuqligi kam'], w: 'Generator zaryad bermayapti. Mashina akkumulyatordagi quvvat tugaguncha yuradi, keyin oʻchadi.' },
	{ id: 'harorat', lamp: 'harorat', q: 'Bu chiroq yondi. Birinchi qadam qaysi?', o: ['Toʻxtab, dvigatelni sovitish', 'Radiator qopqogʻini darhol ochish', 'Radiatorga sovuq suv quyish', '2-uzatmada davom etish'], w: 'Dvigatel qizib ketgan. Issiq radiator qopqogʻini ochsangiz, qaynoq suv otilib chiqib kuydiradi.' },
	{ id: 'tormoz', lamp: 'tormoz', q: 'Qoʻl tormozi tushirilgan, lekin shu chiroq oʻchmayapti. Nima qilasiz?', o: ['Yurmaysiz, tormoz tizimini tekshirtirasiz', 'Sekinroq yurasiz', 'Qoʻl tormozini bir necha marta tortasiz va yurasiz', 'Eʼtibor bermaysiz'], w: 'Tormoz suyuqligi kam yoki tizim nosoz boʻlishi mumkin. Tormozi nosoz mashinani boshqarish taqiqlanadi.', src: 'YHQ, 12-band' },
	{ id: 'abs', lamp: 'abs', q: 'Faqat ABS chirogʻi yonib turibdi. Bu nimani anglatadi?', o: ['Oddiy tormoz ishlaydi, lekin gʻildiraklar qulflanishi mumkin', 'Tormoz umuman ishlamaydi', 'Shinalarda havo kam', 'Qoʻl tormozi tortilgan'], w: 'ABS oʻchgan. Keskin tormozda gʻildirak sirpanadi, shuning uchun masofani uzaytirib, tekshirtirasiz.' },
	{ id: 'dvigatel', lamp: 'dvigatel', q: 'Sariq shu chiroq doim yonib turibdi, mashina odatdagidek yuryapti. Nima qilasiz?', o: ['Yaqin kunlarda diagnostikaga borasiz', 'Darhol dvigatelni oʻchirib, evakuator chaqirasiz', 'Chiroq lampasini olib tashlaysiz', 'Moyni almashtirasiz'], w: 'Dvigatel boshqaruvida xato bor. Doim yonsa tekshiruvga boriladi, miltillasa yurishni toʻxtatgan maʼqul.' },
	{ id: 'yostiq', lamp: 'yostiq', q: 'Dvigatel ishlagandan keyin ham bu chiroq oʻchmadi. Bu nimani bildiradi?', o: ['Hodisada havo yostigʻi ochilmasligi mumkin', 'Yoʻlovchi oʻrindigʻi boʻsh', 'Yostiq hozir ochiladi', 'Konditsioner ishlamayapti'], w: 'Havo yostigʻi tizimida nosozlik bor. Uni faqat mutaxassis tekshiradi.' },
	{ id: 'kamar', lamp: 'kamar', q: 'Bu chiroq yongan. Qachon yurasiz?', o: ['Hamma kamarini taqqandan keyin', 'Tezlik 20 km/soatdan oshmasa, darhol', 'Chiroq oʻzi oʻchganda', 'Shahar ichida darhol'], w: 'Kamar harakat boshlanishidan oldin taqiladi.', src: 'YHQ, 9-band' },
	{ id: 'uzoq', lamp: 'uzoq', q: 'Panelda shu koʻk chiroq yongan, qarshidan mashina kelyapti. Nima qilasiz?', o: ['Yaqinni yorituvchi chiroqqa oʻtasiz', 'Hech narsa, bu normal holat', 'Tuman chirogʻini ham yoqasiz', 'Barcha chiroqlarni oʻchirasiz'], w: 'Koʻk chiroq uzoq nur yoqilganini bildiradi. Qarshidagi mashinagacha kamida 150 metr qolganda yaqinga oʻtiladi.', src: 'YHQ, 135-band' },
	{ id: 'tuman', lamp: 'tuman', q: 'Havo ochiq, panelda shu chiroq yongan. Nima qilasiz?', o: ['Oʻchirasiz', 'Yoqilgan holda qoldirasiz', 'Faqat trassada oʻchirasiz', 'Faqat shaharda oʻchirasiz'], w: 'Orqa tuman chirogʻi aniq havoda orqadagilarning koʻzini qamashtiradi.', src: 'YHQ, 140-band' },
	{ id: 'shina', q: 'Yengil avtomobil shinasining naqshi kamida necha millimetr boʻlishi kerak?', o: ['1,6 mm', '0,8 mm', '1,0 mm', '3,0 mm'], w: 'Bundan yeyilgan shina hoʻl yoʻlda suvni chiqara olmaydi.', src: 'YHQ, 3-ilova, 5.1' },
	{ id: 'lyuft', q: 'Yengil avtomobilda rulning boʻsh yurishi (lyuft) koʻpi bilan necha daraja?', o: ['10 daraja', '5 daraja', '20 daraja', '25 daraja'], w: 'Undan katta boʻlsa, mashinadan foydalanish taqiqlanadi.', src: 'YHQ, 3-ilova, 2.1' },
	{ id: 'jihoz', q: 'Yoʻlga chiqishdan oldin mashinada nimalar borligini tekshirasiz?', o: ['Tibbiyot qutichasi, oʻt oʻchirgich, avariya belgisi, nur qaytargichli jilet', 'Faqat zaxira gʻildirak', 'Arqon va nasos', 'Faqat hujjatlar'], w: 'Shu toʻrtta jihoz boʻlishi shart.', src: 'YHQ, 3-ilova, 7.10' },
	{ id: 'oyna', q: 'Old va yon oynalar yorugʻlikning kamida necha foizini oʻtkazishi kerak?', o: ['70 foiz', '30 foiz', '50 foiz', '90 foiz'], w: 'Ruxsatnoma asosida qoraytirilgan mashinalar bundan mustasno.', src: 'YHQ, 3-ilova, 7.4' },
	{ id: 'signal', q: 'Yoʻlga chiqishdan oldin tovushli signal ishlamasligini bildingiz. Yurish mumkinmi?', o: ['Yoʻq, avval tuzatasiz', 'Ha, shaharda signal kerak emas', 'Ha, faqat kunduzi', 'Ha, chiroqlar ishlasa'], w: 'Signali ishlamaydigan mashinadan foydalanish taqiqlanadi.', src: 'YHQ, 3-ilova, 7.2' },
	{ id: 'ushlash', q: 'Stsepleniyening ushlash nuqtasiga yetganingizni nimadan bilasiz?', o: ['Dvigatel aylanishi pasayadi va mashina oldinga tortadi', 'Panelda yashil chiroq yonadi', 'Rul titrashdan toʻxtaydi', 'Tormoz pedali yumshaydi'], w: 'Shu joyda oyoqni bir-ikki soniya ushlab turing, mashina oʻzi yurib ketadi.' },
	{ id: 'toxtash', q: '2-uzatmada toʻxtayapsiz. Stsepleniyeni qachon bosasiz?', o: ['Toʻxtashdan sal oldin, aylanish pasayganda', 'Tormozdan ancha oldin', 'Toʻliq toʻxtagandan keyin', 'Umuman bosmaysiz'], w: 'Erta bossangiz, dvigatel mashinani sekinlatishga yordam bermaydi. Kech bossangiz, u oʻchadi.' },
	{ id: 'oyoq', q: 'Yurib ketayotganda chap oyoq qayerda turadi?', o: ['Stsepleniye yonidagi tayanchda', 'Stsepleniye pedali ustida', 'Tormoz pedali ustida', 'Oʻrindiq ostida'], w: 'Oyoq pedal ustida tursa, disk toʻliq qisilmaydi va tez yeyiladi.' },
	{ id: 'ongoyoq', q: 'Oʻng oyoq qaysi pedallarni bosadi?', o: ['Gaz va tormoz', 'Faqat gaz', 'Tormoz va stsepleniye', 'Uchalasini'], w: 'Oʻng oyoq gaz bilan tormozni, chap oyoq faqat stsepleniyeni bosadi. Shunda gaz va tormoz birga bosilmaydi.' },
	{ id: 'nishab', q: 'Tik nishablikdan tushyapsiz. Qanday yurasiz?', o: ['Past uzatmada, dvigatel bilan sekinlab', 'Neytralda, yonilgʻi tejab', 'Stsepleniyeni bosib turib', 'Dvigatelni oʻchirib'], w: '«Tik nishablik» belgisi qoʻyilgan joyda uzatmani yoki stsepleniyeni ajratib yurish taqiqlanadi.', src: 'YHQ, 130-band' },
];
