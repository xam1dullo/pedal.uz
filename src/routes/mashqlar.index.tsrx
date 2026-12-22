import { createFileRoute } from '@octanejs/tanstack-router/compiled';
import { ExerciseGrid } from '../components/ExerciseGrid.tsrx';
import { pageHead } from '../lib/head.ts';

export const Route = createFileRoute('/mashqlar/')({
	head: () => pageHead('/mashqlar', 'Avtodromdagi 12 ta mashq: estakada, boks, ilon izi | pedal', 'Amaliy imtihon uchun avtodromda boʻlishi shart boʻlgan 12 ta mashq: chizmasi, bajarish tartibi va koʻp uchraydigan xatolar.'),
	component: Exercises,
});

function Exercises() @{
	<section class="page wide">
		<h1 class="paint-h"><span>12 mashq</span></h1>
		<p class="lead">Avtodromda «B», «C» va «D» toifalari uchun shu elementlar boʻlishi shart: <a href="https://lex.uz/docs/3765833" rel="noopener">408-son qaror</a>. Sizning avtodromingizdagi ketma-ketlik uning saytida va stendida eʼlon qilinadi.</p>
		<ExerciseGrid />
	</section>
}
