import type { Leg } from '../data/exercises.ts';

/** Drives the small car through an exercise, over and over while it is on screen. */
export function driveExercise(root: HTMLElement, legs: Leg[]): () => void {
	const car = root.querySelector('[data-car]');
	const paths = [...root.querySelectorAll<SVGPathElement>('[data-leg]')];
	if (!car || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	const total = legs.reduce((s, l) => s + l.ms + (l.wait ?? 0), 0) + 500;
	let raf = 0, begin = 0, seen = 0;

	const frame = (now: number) => {
		begin ||= now;
		let t = (now - begin) % total, i = 0;
		while (i < legs.length - 1 && t > legs[i]!.ms + (legs[i]!.wait ?? 0)) { t -= legs[i]!.ms + (legs[i]!.wait ?? 0); i++; }
		const leg = legs[i]!, path = paths[i]!, k = Math.min(1, t / leg.ms), len = path.getTotalLength();
		const at = len * k * k * (3 - 2 * k), p = path.getPointAtLength(at);
		const a = path.getPointAtLength(Math.max(0, at - 1)), b = path.getPointAtLength(Math.min(len, at + 1));
		const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + (leg.rev ? 180 : 0);
		car.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${turn.toFixed(1)})`);
		root.dataset.leg = String(i);
		root.dataset.still = String(k === 1);
		raf = requestAnimationFrame(frame);
	};
	const watch = new IntersectionObserver(([e]) => {
		cancelAnimationFrame(raf);
		if (e?.isIntersecting) { if (seen) begin += performance.now() - seen; raf = requestAnimationFrame(frame); }
		else seen = performance.now();
	});
	watch.observe(root);
	return () => { watch.disconnect(); cancelAnimationFrame(raf); };
}
