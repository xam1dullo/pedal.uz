import { trustHTML, useEffect, useRef } from 'octane';
import { Link, createFileRoute, notFound } from '@octanejs/tanstack-router/compiled';
import { EXERCISES, EXERCISE_BY_ID, exerciseSvg, type Exercise } from '../data/exercises.ts';
import { driveExercise } from '../lib/drive.ts';
import { pageHead } from '../lib/head.ts';

export const Route = createFileRoute('/mashqlar/$id')({
	loader: ({ params }) => {
		if (!EXERCISE_BY_ID[params.id]) throw notFound();
	},
	head: ({ params }) => {
		const e = EXERCISE_BY_ID[params.id];
		return e ? pageHead(`/mashqlar/${e.id}`, `${e.name}: bajarish tartibi | pedal`, `${e.about} Chizma, qadamlar va koʻp uchraydigan xatolar.`) : {};
	},
	component: Page,
});

function Drawing({ exercise }: { exercise: Exercise }) @{
	const root = useRef<HTMLDivElement | null>(null);
	useEffect(() => {
		if (root.current) return driveExercise(root.current, exercise.legs);
	}, []);
	<div class="drawing" data-ex={exercise.id} ref={root} dangerouslySetInnerHTML={trustHTML(exerciseSvg(exercise))} />
}

function Page() @{
	const { id } = Route.useParams();
	const e = EXERCISE_BY_ID[id]!;
	const at = EXERCISES.indexOf(e);
	const prev = EXERCISES[at - 1], next = EXERCISES[at + 1];
	<article class="page wide ex-page">
		<div class="ex-side">
			@for (const item of [e]; key item.id) { <Drawing exercise={item} /> }
			@if (e.legs.some((l) => l.rev)) {
				<p class="legend"><i /> oldinga <i class="rev" /> orqaga</p>
			}
		</div>
		<div class="ex-text">
			<p class="ex-no">{`${at + 1} / ${EXERCISES.length}`}</p>
			<h1>{e.name as string}</h1>
			<p class="lead">{e.about as string}</p>
			<h2>Tartibi</h2>
			<ol class="steps">
				@for (const s of e.steps; key s) { <li>{s as string}</li> }
			</ol>
			<h2>Koʻp uchraydigan xato</h2>
			<ul class="errs">
				@for (const m of e.mistakes; key m) { <li>{m as string}</li> }
			</ul>
			@if (e.rule) { <p class="rule">{e.rule as string}</p> }
			@if (e.id === 'estakada') {
				<p><Link to="/" class="btn">Trenajyorda sinab koʻrish</Link></p>
			}
		</div>
		<nav class="pager" aria-label="Mashqlar">
			@if (prev) { <Link to="/mashqlar/$id" params={{ id: prev.id }}>{`Oldingisi: ${prev.short}`}</Link> } @else { <span /> }
			@if (next) { <Link to="/mashqlar/$id" params={{ id: next.id }}>{`Keyingisi: ${next.short}`}</Link> }
		</nav>
	</article>
}
