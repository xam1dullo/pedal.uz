import { BITE, IDLE, grip, kmh, newCar, type Car } from './engine.ts';

export type TaskId = 'joy' | 'ikki' | 'toxta' | 'tepa';

export interface Task {
	id: TaskId;
	name: string;
	goal: string;
	/** Rise over run. 0.12 is 12 %. */
	slope: number;
	/** Where a line is painted on the road, m from the start. */
	line: number;
	start: () => Car;
}

export const TASKS: Task[] = [
	{
		id: 'joy', name: 'Joyidan qoʻzgʻalish', goal: 'Dvigatelni oʻchirmasdan 10 metr yuring.', slope: 0, line: 10,
		start: () => newCar({ handbrake: true }),
	},
	{
		id: 'ikki', name: 'Ikkinchi uzatma', goal: 'Tezlikni oling, 2-uzatmaga oʻting va 20 km/soatga chiqing.', slope: 0, line: 60,
		start: () => newCar({ handbrake: true }),
	},
	{
		id: 'toxta', name: 'Chiziqda toʻxtash', goal: 'Toʻxtash chizigʻidan oʻtmasdan va dvigatelni oʻchirmasdan toʻxtang.', slope: 0, line: 32,
		start: () => newCar({ gear: 2, v: 6.1, w: 168, pedals: { clutch: 0, brake: 0, gas: 0.12 } }),
	},
	{
		id: 'tepa', name: 'Tepalikda qoʻzgʻalish', goal: 'Orqaga ketmasdan 6 metr yuqoriga koʻtariling.', slope: 0.12, line: 6,
		start: () => newCar({ handbrake: true }),
	},
];

export const TASK_BY_ID = Object.fromEntries(TASKS.map((t) => [t.id, t])) as Record<TaskId, Task>;

export type End =
	| { ok: true; title: string; text: string }
	| { ok: false; title: string; text: string };

/** How far the car may roll back in this trainer, m. Our own limit, not an exam rule. */
export const ROLL_LIMIT = 0.5;
export const rolled = (c: Car): number => Math.max(0, -c.minX);

/** Length from the car's middle to its front bumper, m. */
export const NOSE = 1.9;

export function judge(task: Task, c: Car): End | null {
	if (!c.running) {
		const p = c.pedals;
		if (task.id === 'toxta') return { ok: false, title: 'Dvigatel oʻchdi', text: 'Tezlik juda pasayganda stsepleniye bosilmagan edi. Toʻxtashdan sal oldin uni oxirigacha bosing.' };
		if (c.handbrake) return { ok: false, title: 'Dvigatel oʻchdi', text: 'Qoʻl tormozi tortilgan edi. Mashina tortayotganini sezganda uni tushiring.' };
		if (p.brake > 0.15) return { ok: false, title: 'Dvigatel oʻchdi', text: 'Tormoz bosilgan holda stsepleniye qoʻyib yuborildi. Avval tormozdan oyoqni oling.' };
		if (c.gear === 2 && kmh(c.v) < 10) return { ok: false, title: 'Dvigatel oʻchdi', text: 'Sekin tezlikda 2-uzatma dvigatelga ogʻirlik qiladi. 1-uzatmada tezlikni oling.' };
		if (task.slope > 0 && p.gas < 0.25) return { ok: false, title: 'Dvigatel oʻchdi', text: 'Tepalikda gaz yetmadi. Stsepleniyeni koʻtarishdan oldin gazni uchdan birigacha bosing.' };
		return { ok: false, title: 'Dvigatel oʻchdi', text: 'Stsepleniye tez qoʻyib yuborildi. Ushlash nuqtasida bir-ikki soniya kutib, keyin qoʻying.' };
	}
	if (rolled(c) > ROLL_LIMIT) return { ok: false, title: 'Mashina orqaga ketdi', text: 'Qoʻl tormozini mashina oldinga tortayotganini sezgandan keyingina tushiring.' };

	const smooth = c.jerk < 2.6 ? 'Silliq chiqdi.' : 'Lekin mashina siltandi: stsepleniyeni sekinroq qoʻying.';
	switch (task.id) {
		case 'joy':
			return c.x >= task.line ? { ok: true, title: 'Qoʻzgʻaldingiz', text: smooth } : null;
		case 'ikki':
			if (c.gear === 2 && c.pedals.clutch < BITE.to && kmh(c.v) >= 20) return { ok: true, title: '2-uzatmadasiz', text: smooth };
			return null;
		case 'toxta':
			if (c.x + NOSE > task.line) return { ok: false, title: 'Chiziqdan oʻtib ketdingiz', text: 'Tormozni ertaroq va bir tekis bosa boshlang.' };
			if (c.v === 0) {
				const left = task.line - c.x - NOSE;
				return left > 6
					? { ok: false, title: 'Juda erta toʻxtadingiz', text: `Chiziqqacha ${left.toFixed(1).replace('.', ',')} metr qoldi. 6 metrdan yaqinroq kelib toʻxtang.` }
					: { ok: true, title: 'Chiziq oldida toʻxtadingiz', text: `Chiziqqacha ${left.toFixed(1).replace('.', ',')} metr qoldi, dvigatel ishlab turibdi.` };
			}
			return null;
		case 'tepa':
			return c.x >= task.line ? { ok: true, title: 'Tepalikdan chiqdingiz', text: rolled(c) < 0.05 ? 'Mashina bir santimetr ham orqaga ketmadi.' : `Orqaga ${Math.round(rolled(c) * 100)} santimetr ketdi. Keyingi safar gazni sal koʻproq bosing.` } : null;
	}
}

/** What to do right now, in one sentence. */
export function coach(task: Task, c: Car): string {
	const { clutch, brake, gas } = c.pedals, down = clutch > 0.85, speed = kmh(c.v), hold = grip(clutch);
	if (task.id === 'toxta') {
		const left = task.line - c.x - NOSE;
		if (speed < 11 && !down) return 'Stsepleniyeni oxirigacha bosing, aks holda dvigatel oʻchadi.';
		if (gas > 0.03 && left < 24) return 'Oyoqni gazdan oling.';
		if (left > 21) return brake > 0.05 ? 'Hali erta, tormozni boʻshating.' : 'Chiziqqa qarab turing, tormozga tayyorlaning.';
		if (brake < 0.05) return 'Tormozni yumshoq bosing.';
		// Slowing needed to stop 1.5 m before the line, against the slowing there is now.
		const need = c.v ** 2 / (2 * Math.max(0.3, left - 1.5)), now = Math.max(0, -c.a);
		if (need > now * 1.2 + 0.1) return 'Tormozni kuchliroq bosing.';
		if (need < now * 0.7 && left > 5) return 'Tormozni sal boʻshating, chiziqqa yaqinroq boring.';
		return left < 5 && speed < 9 ? 'Endi toʻxtaguncha ushlab turing.' : 'Yaxshi. Tormozni bir tekis ushlang.';
	}
	if (c.gear === 0) return down ? '1-uzatmani tanlang.' : 'Stsepleniyeni oxirigacha bosing.';
	// A change that has begun is finished: letting go of the gas slows the car a little.
	const changing = speed > 14 || (speed > 9 && clutch > 0.02 && gas < 0.05);
	if (task.id === 'ikki' && changing && c.gear === 1) return down ? '2-uzatmaga oʻting.' : gas > 0.05 ? 'Gazni qoʻyib yuboring, stsepleniyeni bosing.' : 'Stsepleniyeni oxirigacha bosing.';
	if (task.id === 'ikki' && c.gear === 2) return clutch > 0.05 ? 'Stsepleniyeni silliq qoʻyib yuboring.' : gas < 0.2 ? 'Gazni ozgina bosing.' : 'Yaxshi, tezlikni oling.';
	if (brake > 0.1 && !c.handbrake) return task.slope > 0 ? 'Qoʻl tormozini torting, keyin tormozdan oyoqni oling.' : 'Oyoqni tormozdan oling.';
	const need = task.slope > 0 ? 0.32 : 0.12;
	if (c.v < 0.35 && gas < need && hold < 0.05) return task.slope > 0 ? 'Gazni uchdan birigacha bosing: tepada koʻproq kuch kerak.' : 'Gazni ozgina bosing: aylanish 1500 atrofida boʻlsin.';
	if (c.v < 0.35 && hold < 0.12) return 'Endi stsepleniyeni juda sekin koʻtaring.';
	if (c.handbrake) return c.w < IDLE * 1.6 || hold > 0.24 ? 'Mashina tortyapti. Qoʻl tormozini tushiring.' : 'Ozgina yana koʻtaring, aylanish pasayganini kuting.';
	if (c.v < 1.6 && clutch > 0.02) return 'Shu yerda ushlab turing, mashina yurib ketsin.';
	if (clutch > 0.02) return 'Endi stsepleniyeni oxirigacha qoʻyib yuboring.';
	return task.id === 'ikki' ? 'Gaz bering, tezlikni oling.' : 'Yaxshi, shunday davom eting.';
}
