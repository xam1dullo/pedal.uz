import { trustHTML, useEffect, useRef } from 'octane';
import { Link, createFileRoute } from '@octanejs/tanstack-router/compiled';
import { Simulator } from '../components/Simulator.tsrx';
import { LAMPS, QUIZ, lampSvg } from '../data/quiz.ts';
import { DEMO_URL, TRIAL_URL } from '../lib/automaktab.ts';
import { pageHead } from '../lib/head.ts';

export const Route = createFileRoute('/')({
	head: () => pageHead('/', 'pedal: avtomaktabda haydash daqiqalari va avtopark hisobi', 'AutoMaktab amaliy haydashni yuritadi: haydash daqiqalari, instruktor tasdigʻi, texnik xizmat va yoqilgʻi. Demoni oching. Bepul trenajyor: stsepleniye, gaz va tormoz.'),
	component: Home,
});

/* A made-up day for the log in the hero. The confirmed total is computed from these rows. */
const DRIVES = [
	{ time: '09:00', who: 'Aziz K.', minutes: 60, done: true },
	{ time: '10:30', who: 'Dilnoza R.', minutes: 90, done: true },
	{ time: '13:00', who: 'Jasur T.', minutes: 60, done: true },
	{ time: '15:00', who: 'Malika S.', minutes: 90, done: false },
];
const PLANNED = DRIVES.reduce((sum, drive) => sum + drive.minutes, 0);
const CONFIRMED = DRIVES.reduce((sum, drive) => sum + (drive.done ? drive.minutes : 0), 0);

const PRACTICE = [
	{ title: 'Haydash daqiqalari', text: 'Har oʻquvchi necha daqiqa haydagani yozib boriladi.' },
	{ title: 'Instruktor tasdigʻi', text: 'Mashgʻulotni instruktor tasdiqlaydi. Tasdiqlanmagani koʻrinib turadi.' },
	{ title: 'Avtopark', text: 'Texnik xizmat, sugʻurta va yoqilgʻi har bir mashina boʻyicha.' },
];

function Home() @{
	const root = useRef<HTMLDivElement>(null);

	// Parts play once as they scroll into view. Without script and with reduced motion the page is complete as it is.
	useEffect(() => {
		const node = root.current;
		if (!node || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		node.classList.add('moves');
		const seen = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('in'); seen.unobserve(entry.target); }
		}, { threshold: 0.12 });
		node.querySelectorAll('[data-in]').forEach((part) => seen.observe(part));
		return () => seen.disconnect();
	}, []);

	<div ref={root}>
		<div class="hero pitch" data-in>
			<h1 class="paint-h"><span>Har daqiqa</span><span>hisobda</span></h1>
			<div class="pitch-in">
				<div class="pitch-text">
					<p class="for">Instruktorlar va avtopark uchun</p>
					<p class="lead">AutoMaktab haydash daqiqalarini, instruktor tasdigʻini va mashinalarni bitta joyda yuritadi.</p>
					<div class="row">
						<a class="btn" href={DEMO_URL}>Demoni ochish</a>
						<a class="btn ghost" href={TRIAL_URL}>Sinov soʻrash</a>
					</div>
					<p class="note">Demo: namuna maktab. Sinov: 14 kun, oʻz maʼlumotlaringiz bilan.</p>
				</div>
				<figure class="log" aria-label={`Namuna haydash jurnali: ${CONFIRMED} daqiqa tasdiqlangan, jami ${PLANNED}`}>
					<div class="log-top"><b>Bugungi haydash</b><span class="tag">Namuna</span></div>
					<ol>
						@for (const [i, drive] of DRIVES.entries(); key drive.time) {
							<li class={drive.done ? 'done' : ''} style={`--i:${i}`}>
								<time>{drive.time}</time>
								<span class="who">{drive.who}</span>
								<span class="min">{`${drive.minutes} daq`}</span>
								<span class="state">{drive.done ? 'Tasdiqlandi' : 'Kutilmoqda'}</span>
							</li>
						}
					</ol>
					<div class="lane" style={`--w:${Math.round((CONFIRMED / PLANNED) * 100)}%`} aria-hidden="true"><i /></div>
					<figcaption><b>{`${CONFIRMED} / ${PLANNED}`}</b> daqiqa tasdiqlangan. Namuna maʼlumotlari.</figcaption>
				</figure>
			</div>
		</div>

		<section class="band" data-in>
			<div class="band-head">
				<h2>Amaliyot boʻlimi uchun uch narsa</h2>
			</div>
			<ol class="cones">
				@for (const [i, item] of PRACTICE.entries(); key item.title) {
					<li style={`--n:${i}`}>
						<h3>{item.title}</h3>
						<p>{item.text}</p>
					</li>
				}
			</ol>
		</section>

		<section class="band-head sim-head" id="trenajyor" data-in>
			<h2>Bepul trenajyor: uch pedal, ikki oyoq</h2>
			<p>Stsepleniyeni qayerda ushlab turishni shu yerda oʻrganing. Xato qilsangiz, faqat ekrandagi dvigatel oʻchadi. Oʻquvchilaringizga ulashing.</p>
		</section>
		<Simulator />

		<section class="band bite-band" data-in>
			<div>
				<h2>Ushlash nuqtasi nima</h2>
				<p>Stsepleniye pedali yoʻlining oʻrtasida bir joy bor: shu yerda dvigatel gʻildiraklarni aylantira boshlaydi. Aylanish pasayadi, mashina oldinga tortadi.</p>
				<p>Deyarli hamma «oʻchirib qoʻyishlar» shu nuqtadan tez oʻtib ketishdan. Oyoqni u yerda bir-ikki soniya ushlang, mashina oʻzi yurib ketadi.</p>
			</div>
			<ol class="travel">
				<li><b>Tepada</b><span>Dvigatel va gʻildiraklar toʻliq ulangan. Bu yerda faqat yurib ketayotganda boʻlasiz.</span></li>
				<li class="mid"><b>Ushlash nuqtasi</b><span>Disklar sirpanib ulanadi. Shu yerda sekinlang va kuting.</span></li>
				<li><b>Pastda</b><span>Dvigatel ajratilgan. Uzatma shu holatda almashtiriladi.</span></li>
			</ol>
		</section>

		<section class="band lamps-band" data-in>
			<div class="band-head">
				<h2>Oʻquvchilar uchun bepul mashq</h2>
				<p>{`Avtodromdagi 12 ta mashq izohi bilan va asboblar paneli boʻyicha ${QUIZ.length} ta savol.`}</p>
			</div>
			<ul class="lamps" aria-hidden="true">
				@for (const id of Object.keys(LAMPS) as (keyof typeof LAMPS)[]; key id) {
					<li dangerouslySetInnerHTML={trustHTML(lampSvg(id))} />
				}
			</ul>
			<div class="row">
				<Link to="/mashqlar" class="btn ghost">12 ta mashq</Link>
				<Link to="/savollar" class="btn ghost">Savollarga javob berish</Link>
			</div>
		</section>

		<section class="band" data-in>
			<div class="band-head">
				<h2>Bitta tizim, uch tomon</h2>
			</div>
			<ul class="ways">
				<li style="--n:0"><a href="https://autodrive.uz"><b>autodrive.uz</b><span>Rahbar uchun: tushum, qarzdorlik va filiallar.</span></a></li>
				<li style="--n:1"><a href="https://drivli.uz"><b>drivli.uz</b><span>Nazariya uchun: guruhlar, davomat va ichki testlar.</span></a></li>
			</ul>
		</section>

		<section class="band finish" data-in>
			<h2 class="paint-h"><span>Yoʻlga chiqing</span></h2>
			<div class="row">
				<a class="btn" href={DEMO_URL}>Demoni ochish</a>
				<a class="btn ghost" href={TRIAL_URL}>Sinov soʻrash</a>
			</div>
		</section>
	</div>
}
