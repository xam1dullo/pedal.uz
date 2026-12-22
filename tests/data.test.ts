import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCISES, exerciseSvg } from '../src/data/exercises.ts';
import { LAMPS, QUIZ } from '../src/data/quiz.ts';

test('twelve exercises, each with a drawing whose legs join up', () => {
	assert.equal(EXERCISES.length, 12);
	assert.equal(new Set(EXERCISES.map((e) => e.id)).size, 12);
	for (const e of EXERCISES) {
		assert.ok(e.steps.length >= 3 && e.mistakes.length >= 1, e.id);
		const ends = e.legs.map((l) => {
			let x = 0, y = 0, first: [number, number] | undefined;
			for (const [, c, args] of l.d.matchAll(/([MLHVCSQ])([^MLHVCSQ]*)/g)) {
				const n = (args!.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
				if (c === 'H') x = n.at(-1)!; else if (c === 'V') y = n.at(-1)!; else { x = n.at(-2)!; y = n.at(-1)!; }
				first ??= [x, y];
			}
			return { from: first!, to: [x, y] };
		});
		for (let i = 1; i < ends.length; i++) assert.deepEqual(ends[i]!.from, ends[i - 1]!.to, `${e.id}: leg ${i + 1} starts somewhere else`);
		assert.doesNotMatch(exerciseSvg(e), /undefined|NaN/);
	}
});

test('questions: four different answers, a reason, a real lamp', () => {
	assert.equal(QUIZ.length, 20);
	assert.equal(new Set(QUIZ.map((q) => q.id)).size, 20);
	for (const q of QUIZ) {
		assert.equal(new Set(q.o).size, 4, q.id);
		assert.ok(q.w.length > 20, q.id);
		if (q.lamp) assert.ok(LAMPS[q.lamp], q.id);
	}
	assert.deepEqual(QUIZ.flatMap((q) => q.lamp ?? []).sort(), Object.keys(LAMPS).sort());
});

test('Uzbek letters use one kind of apostrophe', () => {
	const text = JSON.stringify([EXERCISES, QUIZ]);
	assert.doesNotMatch(text, /[a-z]['`‘’][a-z]/i);
});
