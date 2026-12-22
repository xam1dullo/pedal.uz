import { trustHTML } from 'octane';
import { Link, createFileRoute } from '@octanejs/tanstack-router/compiled';
import { Simulator } from '../components/Simulator.tsrx';
import { ExerciseGrid } from '../components/ExerciseGrid.tsrx';
import { LAMPS, QUIZ, lampSvg } from '../data/quiz.ts';
import { pageHead } from '../lib/head.ts';

export const Route = createFileRoute('/')({
	head: () => pageHead('/', 'pedal: mexanik uzatmada qoʻzgʻalish trenajyori', 'Stsepleniye, gaz va tormozni brauzerda mashq qiling: joyidan qoʻzgʻalish, 2-uzatma, chiziqda toʻxtash va estakada. Avtodromdagi 12 ta rasmiy mashq izohi bilan.'),
	component: Home,
});

function Home() @{
	<>
		<div class="hero">
			<h1 class="paint-h"><span>Uch pedal,</span><span>ikki oyoq</span></h1>
			<p class="lead">Stsepleniyeni qayerda ushlab turishni shu yerda oʻrganing. Xato qilsangiz, faqat ekrandagi dvigatel oʻchadi.</p>
		</div>
		<Simulator />

		<section class="band bite-band">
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

		<section class="band">
			<div class="band-head">
				<h2>Avtodromdagi 12 ta mashq</h2>
				<p>«B», «C» va «D» toifalari uchun avtodromda boʻlishi shart boʻlgan elementlar. Roʻyxat Vazirlar Mahkamasining <a href="https://lex.uz/docs/3765833" rel="noopener">408-son qaroridan</a> olingan.</p>
			</div>
			<ExerciseGrid />
		</section>

		<section class="band lamps-band">
			<div class="band-head">
				<h2>Panelda qizil chiroq yondi. Nima qilasiz?</h2>
				<p>{`Asboblar paneli, texnik holat va pedal odatlari boʻyicha ${QUIZ.length} ta savol.`}</p>
			</div>
			<ul class="lamps" aria-hidden="true">
				@for (const id of Object.keys(LAMPS) as (keyof typeof LAMPS)[]; key id) {
					<li dangerouslySetInnerHTML={trustHTML(lampSvg(id))} />
				}
			</ul>
			<Link to="/savollar" class="btn">Savollarga javob berish</Link>
		</section>
	</>
}
