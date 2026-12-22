import { useEffect, useRef, useState } from 'octane';
import { TASKS, type Task } from '../sim/tasks.ts';
import { Trainer, type PedalId, type View } from '../sim/run.ts';
import { addDone, useDone } from '../lib/store.ts';

const PEDALS: { id: PedalId; name: string; keys: string }[] = [
	{ id: 'clutch', name: 'Stsepleniye', keys: 'A bosish, Q koʻtarish' },
	{ id: 'brake', name: 'Tormoz', keys: 'S bosish, W koʻtarish' },
	{ id: 'gas', name: 'Gaz', keys: 'D bosish, E koʻtarish' },
];
const GEARS = [[1, '1'], [0, 'N'], [2, '2']] as const;
const DASHES = Array.from({ length: 14 }, (_, i) => i);

export function Simulator() @{
	const [task, setTask] = useState<Task>(TASKS[0]!);
	const done = useDone();
	<section class="sim-wrap" aria-label="Pedal trenajyori">
		<div class="tasks" role="group" aria-label="Topshiriqlar">
			@for (const t of TASKS; key t.id) {
				<button type="button" class={['task', { on: t.id === task.id }]} aria-pressed={t.id === task.id} onClick={() => setTask(t)}>
					{t.name as string}
					@if (done[t.id]) { <svg class="tick" viewBox="0 0 16 16" role="img" aria-label="bajarilgan"><path d="M3 8.5 6.5 12 13 4.5" /></svg> }
				</button>
			}
		</div>
		@for (const t of [task]; key t.id) {
			<Cockpit task={t} onNext={() => setTask(TASKS[(TASKS.indexOf(t) + 1) % TASKS.length]!)} />
		}
	</section>
}

function Cockpit({ task, onNext }: { task: Task; onNext: () => void }) @{
	const root = useRef<HTMLDivElement | null>(null);
	const trainer = useRef<Trainer | null>(null);
	const [view, setView] = useState<View | null>(null);
	const [sound, setSound] = useState(false);

	useEffect(() => {
		const el = root.current;
		if (!el) return;
		const sim = new Trainer(el, task, (v) => {
			if (v.phase === 'end' && v.end?.ok) addDone(task.id);
			queueMicrotask(() => setView(v));
		});
		trainer.current = sim;
		let near = true;
		const watch = new IntersectionObserver(([e]) => { near = !!e?.isIntersecting; sim.setVisible(near); });
		watch.observe(el);
		const key = (e: KeyboardEvent) => {
			if (!near || e.ctrlKey || e.metaKey || e.altKey) return;
			if (sim.key(e.code, e.type === 'keydown')) e.preventDefault();
		};
		addEventListener('keydown', key);
		addEventListener('keyup', key);
		return () => { sim.stop(); watch.disconnect(); removeEventListener('keydown', key); removeEventListener('keyup', key); };
	}, []);

	const hint = view?.hint ?? 'Stsepleniyeni oxirigacha bosing.';
	const gear = view?.gear ?? (task.id === 'toxta' ? 2 : 0);
	const handbrake = view?.handbrake ?? task.id !== 'toxta';
	<div class="sim" ref={root}>
		<div class="view">
			<svg viewBox="145 84 610 196" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Oʻquv avtomobili yon tomondan">
				<rect x="-900" y="-400" width="2700" height="700" class="sky" />
				<g data-s="tilt">
					<path d="M-900 190H1800V214H-900Z" class="verge" />
					<g data-s="cones">
						@for (const i of DASHES; key i) {
							<path transform={`translate(${i * 220 - 660} 190)`} d="M-9 0-3-24H3L9 0ZM-13 0H13V4H-13Z" class="cone" />
						}
					</g>
					<path d="M-900 206H1800V700H-900Z" class="road" />
					<g data-s="dash">
						@for (const i of DASHES; key i) {
							<path d={`M${i * 176 - 528} 246h88l-10 12h-88z`} class="paint" />
						}
					</g>
					<g data-s="world"><path d="M330 208h16l-44 80h-20z" class="paint" /></g>
					<g data-s="body">
						<path d="M238 192c-8 0-12-4-12-11l3-22c1-7 5-10 13-11l22-3 27-27c5-5 10-7 17-7h52c8 0 14 3 19 8l26 25 31 6c9 2 14 7 14 15v18c0 6-4 9-10 9Z" class="car" />
						<path d="M280 145l20-20c3-3 6-4 10-4h20v24ZM340 121h20c5 0 9 2 12 5l19 19h-51Z" class="glass" />
						<path d="M335 145v44M228 166h222" class="seam" />
						<path d="M300 97h62l5 14h-72z" class="roof" />
						<text x="331" y="108.5" class="roof-t">OʻQUV</text>
						<path d="M444 158h8v10h-9zM226 160h8v10h-9z" class="lamp" />
					</g>
					<g data-s="w1" transform="translate(272 196)"><circle r="19" class="tyre" /><circle r="10.5" class="rim" /><path d="M0-10V10M-10 0H10" class="spoke" /></g>
					<g data-s="w2" transform="translate(388 196)"><circle r="19" class="tyre" /><circle r="10.5" class="rim" /><path d="M0-10V10M-10 0H10" class="spoke" /></g>
				</g>
			</svg>
			<p class="goal">{task.goal as string}</p>
			@if (view?.phase === 'ready' && task.id === 'toxta') {
				<div class="over"><button type="button" class="btn" onClick={() => trainer.current?.begin()}>Boshlash</button></div>
			}
			@if (view?.phase === 'end' && view.end) {
				<div class={['over', view.end.ok ? 'good' : 'bad']} role="status">
					<h2>{view.end.title as string}</h2>
					<p>{view.end.text as string}</p>
					<div class="row">
						<button type="button" class="btn" onClick={() => trainer.current?.reset()}>Qayta urinish</button>
						@if (view.end.ok) { <button type="button" class="btn ghost" onClick={onNext}>Keyingi topshiriq</button> }
					</div>
				</div>
			}
		</div>

		<p class="hint" aria-live="polite">{hint as string}</p>

		<div class="desk">
			<div class="dials">
				<svg class="tacho" viewBox="0 0 200 150" aria-hidden="true">
					<path d="M39.4 135A70 70 0 1 1 160.6 135" class="arc" />
					<path d="M169.3 90A70 70 0 0 1 160.6 135" class="arc red" />
					<path d="M46.5 54.600A70 70 0 0 1 65 39.4" class="arc bitezone" />
					<g data-s="needle" transform="rotate(-86 100 100)"><path d="M97 104 100 38l3 66z" class="needle" /></g>
					<circle cx="100" cy="100" r="7" class="hub" />
				</svg>
				<p class="read"><b data-s="rpm">850</b> ayl/daq</p>
				<p class="read big"><b data-s="speed">0</b> km/soat</p>
			</div>
			<div class="hands">
				<div class="gears" role="group" aria-label="Uzatma">
					@for (const [g, name] of GEARS; key g) {
						<button type="button" class={['gear', { on: gear === g }]} aria-pressed={gear === g} aria-label={g === 0 ? 'Neytral' : `${name}-uzatma`} onClick={() => trainer.current?.shift(g)}>{name as string}</button>
					}
				</div>
				<button type="button" class={['hb', { on: handbrake }]} aria-pressed={handbrake} onClick={() => trainer.current?.toggleHandbrake()}>
					{(handbrake ? 'Qoʻl tormozi tortilgan' : 'Qoʻl tormozi tushirilgan') as string}
				</button>
			</div>
			<div class="pedals">
				@for (const p of PEDALS; key p.id) {
					<Pedal id={p.id} name={p.name} keys={p.keys} trainer={trainer} />
				}
			</div>
		</div>
		<div class="keys">
			<p>Pedalni pastga suring: bosiladi, yuqoriga: koʻtariladi. Qoʻyib yuborsangiz, joyida qoladi. <span class="kb">Klaviaturada A, S, D bosadi, Q, W, E koʻtaradi, 1, 2, N uzatma, H qoʻl tormozi.</span></p>
			<button type="button" class="snd" aria-pressed={sound} onClick={() => setSound(trainer.current?.toggleSound() ?? false)}>{(sound ? 'Ovozni oʻchirish' : 'Dvigatel ovozi') as string}</button>
		</div>
	</div>
}

function Pedal({ id, name, keys, trainer }: { id: PedalId; name: string; keys: string; trainer: { current: Trainer | null } }) @{
	const drag = useRef<{ y: number; from: number; at: number; reach: number; moved: boolean } | null>(null);
	const value = () => trainer.current?.car.pedals[id] ?? 0;

	const down = (e: PointerEvent) => {
		const el = e.currentTarget as HTMLElement;
		el.setPointerCapture(e.pointerId);
		// The hand moves 1.4 times as far as the pedal: the bite needs a fine touch.
		const reach = (el.querySelector<HTMLElement>('.slot')!.clientHeight - el.querySelector<HTMLElement>('.pad')!.offsetHeight - 28) * 1.4;
		drag.current = { y: e.clientY, from: value(), at: performance.now(), reach, moved: false };
	};
	const move = (e: PointerEvent) => {
		const d = drag.current;
		if (!d) return;
		const dy = e.clientY - d.y;
		if (Math.abs(dy) > 4) d.moved = true;
		if (d.moved) trainer.current?.press(id, d.from + dy / d.reach);
	};
	const up = () => {
		const d = drag.current;
		drag.current = null;
		if (d && !d.moved && performance.now() - d.at < 350) trainer.current?.tap(id);
	};
	const key = (e: KeyboardEvent) => {
		const to = { ArrowDown: value() + 0.04, ArrowUp: value() - 0.04, PageDown: value() + 0.2, PageUp: value() - 0.2, End: 1, Home: 0 }[e.key];
		if (to === undefined) return;
		e.preventDefault();
		trainer.current?.press(id, to);
	};

	<div
		class={['pedal', id]}
		data-pedal={id}
		role="slider"
		tabIndex={0}
		aria-label={name}
		aria-description={keys}
		aria-orientation="vertical"
		aria-valuemin={0}
		aria-valuemax={100}
		aria-valuenow={0}
		onPointerDown={down}
		onPointerMove={move}
		onPointerUp={up}
		onPointerCancel={() => { drag.current = null; }}
		onKeyDown={key}
	>
		<span class="slot" aria-hidden="true">
			@if (id === 'clutch') { <span class="bite" /> }
			<span class="pad"><i /><i /><i /><i /></span>
		</span>
		<span class="pedal-n">{name as string}</span>
	</div>
}
