import { trustHTML, useState } from 'octane';
import { Link, createFileRoute } from '@octanejs/tanstack-router/compiled';
import { QUIZ, lampSvg, type QuizQuestion } from '../data/quiz.ts';
import { rng, shuffle } from '../lib/pick.ts';
import { pageHead } from '../lib/head.ts';

export const Route = createFileRoute('/savollar')({
	head: () => pageHead('/savollar', 'Asboblar paneli chiroqlari va texnik holat: savollar | pedal', 'Paneldagi qizil va sariq chiroqlar nimani bildiradi, qanday nosozlik bilan yurish taqiqlanadi: javoblari va izohlari bilan.'),
	component: Quiz,
});

const ROUND = 10;

function Quiz() @{
	const [round, setRound] = useState(0);
	const [at, setAt] = useState(0);
	const [picked, setPicked] = useState<number | null>(null);
	const [right, setRight] = useState(0);
	const half = Math.floor(round / 2);
	// Two rounds go through the whole list, then it is mixed again.
	const list: QuizQuestion[] = (half === 0 ? QUIZ : shuffle(QUIZ, rng(half))).slice((round % 2) * ROUND, (round % 2) * ROUND + ROUND);
	const q = list[at];
	const order = q ? shuffle(q.o.map((_, i) => i), rng(round * 97 + at * 13 + 5)) : [];
	<section class="page">
		<h1 class="paint-h"><span>Savollar</span></h1>
		@if (q) {
			<div class="quiz">
				<p class="count">{`${at + 1} / ${list.length}`}</p>
				@if (q.lamp) { <div class="quiz-lamp" dangerouslySetInnerHTML={trustHTML(lampSvg(q.lamp))} /> }
				<h2>{q.q as string}</h2>
				<ul class="opts">
					@for (const i of order; key q.id + i) {
						<li>
							<button
								type="button"
								class={['opt', { right: picked !== null && i === 0, wrong: picked === i && i !== 0 }]}
								disabled={picked !== null}
								onClick={() => { setPicked(i); if (i === 0) setRight(right + 1); }}
							>{q.o[i] as string}</button>
						</li>
					}
				</ul>
				<div class="why" aria-live="polite">
					@if (picked !== null) {
						<p><strong>{(picked === 0 ? 'Toʻgʻri.' : 'Notoʻgʻri.') as string}</strong> {(q.src ? `${q.w} (${q.src})` : q.w) as string}</p>
					}
				</div>
				<button type="button" class="btn" disabled={picked === null} onClick={() => { setPicked(null); setAt(at + 1); }}>
					{(at + 1 < list.length ? 'Keyingi savol' : 'Natija') as string}
				</button>
			</div>
		} @else {
			<div class="quiz">
				<h2>{`${list.length} tadan ${right} tasi toʻgʻri`}</h2>
				<div class="row">
					<button type="button" class="btn" onClick={() => { setRound(round + 1); setAt(0); setRight(0); }}>Yana 10 ta</button>
					<Link to="/" class="btn ghost">Trenajyor</Link>
				</div>
			</div>
		}
	</section>
}
