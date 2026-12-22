import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, grip, kmh, type Car } from '../src/sim/engine.ts';
import { NOSE, TASK_BY_ID, coach, judge, rolled, type End, type TaskId } from '../src/sim/tasks.ts';

type Feet = (c: Car, t: number, dt: number) => void;
const towards = (v: number, goal: number, step: number) => (v < goal ? Math.min(goal, v + step) : Math.max(goal, v - step));

/** Drives a task with scripted feet and returns how it ended. */
function drive(id: TaskId, feet: Feet, max = 25): { end: End | null; car: Car; t: number } {
	const task = TASK_BY_ID[id], car = task.start(), dt = 1 / 60;
	for (let t = 0; t < max; t += dt) {
		feet(car, t, dt);
		advance(car, task.slope, dt);
		const end = judge(task, car);
		if (end) return { end, car, t };
	}
	return { end: null, car, t: max };
}

/** Clutch down, first gear, gas, then the clutch comes up at `rate` through the bite. */
const moveOff = (gas: number, rate: number): Feet => (c, t, dt) => {
	const p = c.pedals;
	if (t < 0.6) p.clutch = towards(p.clutch, 1, dt * 3);
	else if (t < 0.8) c.gear = 1;
	else if (t < 1.4) p.gas = towards(p.gas, gas, dt);
	else {
		p.clutch = towards(p.clutch, 0, dt * (p.clutch > 0.68 ? 0.8 : rate));
		if (grip(p.clutch) > 0.2) c.handbrake = false;
	}
};

test('a slow clutch moves the car off, with and without gas', () => {
	assert.equal(drive('joy', moveOff(0.15, 0.18)).end?.ok, true);
	assert.equal(drive('joy', moveOff(0, 0.1)).end?.ok, true);
});

test('a dropped clutch stalls the engine', () => {
	const { end } = drive('joy', moveOff(0, 1.5));
	assert.equal(end?.ok, false);
	assert.equal(end?.title, 'Dvigatel oʻchdi');
});

test('the hill needs more gas and a late handbrake', () => {
	const good = drive('tepa', moveOff(0.35, 0.18));
	assert.equal(good.end?.ok, true);
	assert.ok(rolled(good.car) < 0.05);
	assert.match(drive('tepa', moveOff(0.1, 0.18)).end!.text, /gaz yetmadi/);
	const early = drive('tepa', (c, t, dt) => { moveOff(0.35, 0.18)(c, t, dt); if (t > 1) c.handbrake = false; });
	assert.equal(early.end?.title, 'Mashina orqaga ketdi');
});

test('second gear: change at speed works, starting in second does not', () => {
	let changing = false;
	const good = drive('ikki', (c, t, dt) => {
		const p = c.pedals;
		if (kmh(c.v) > 16) changing = true;
		if (!changing) return moveOff(0.35, 0.2)(c, t, dt);
		if (c.gear === 1) {
			p.gas = towards(p.gas, 0, dt * 4);
			p.clutch = towards(p.clutch, 1, dt * 4);
			if (p.clutch === 1) c.gear = 2;
			return;
		}
		p.clutch = towards(p.clutch, 0, dt);
		p.gas = towards(p.gas, 0.4, dt);
	});
	assert.equal(good.end?.ok, true);
	const bad = drive('ikki', (c, t, dt) => { moveOff(0.15, 0.2)(c, t, dt); if (c.gear === 1) c.gear = 2; });
	assert.match(bad.end!.text, /2-uzatma/);
});

test('stopping at the line: brake then clutch works, each mistake has its own answer', () => {
	const left = (c: Car) => 32 - c.x - NOSE;
	const good = drive('toxta', (c, _t, dt) => {
		if (left(c) < 12) { c.pedals.gas = 0; c.pedals.brake = towards(c.pedals.brake, 0.32, dt); }
		if (kmh(c.v) < 9) c.pedals.clutch = towards(c.pedals.clutch, 1, dt * 4);
	});
	assert.equal(good.end?.ok, true);
	const noClutch = drive('toxta', (c, _t, dt) => { if (left(c) < 20) { c.pedals.gas = 0; c.pedals.brake = towards(c.pedals.brake, 0.3, dt); } });
	assert.equal(noClutch.end?.title, 'Dvigatel oʻchdi');
	assert.equal(drive('toxta', () => {}).end?.title, 'Chiziqdan oʻtib ketdingiz');
});

test('someone who only does what the hint says succeeds', () => {
	for (const id of ['joy', 'tepa', 'toxta', 'ikki'] as const) {
		const task = TASK_BY_ID[id];
		const { end } = drive(id, (c, _t, dt) => {
			const say = coach(task, c), p = c.pedals;
			if (/1-uzatmani tanlang/.test(say)) c.gear = 1;
			else if (/2-uzatmaga oʻting/.test(say)) c.gear = 2;
			else if (/Gazni qoʻyib|gazdan oling/.test(say)) p.gas = towards(p.gas, 0, dt * 3);
			else if (/Tormozni yumshoq|kuchliroq/.test(say)) p.brake = towards(p.brake, 0.5, dt * 0.3);
			else if (/boʻshating/.test(say)) p.brake = towards(p.brake, 0, dt * 0.5);
			else if (/tezlikni oling/.test(say)) p.gas = towards(p.gas, 0.45, dt * 0.4);
			else if (/oxirigacha bosing/.test(say)) p.clutch = towards(p.clutch, 1, dt * 3);
			else if (/^Gazni/.test(say)) p.gas = towards(p.gas, 0.6, dt * 0.5);
			else if (/Qoʻl tormozini tushiring/.test(say)) c.handbrake = false;
			else if (/koʻtaring/.test(say)) p.clutch = towards(p.clutch, 0, dt * 0.2);
			else if (/qoʻyib yuboring/.test(say)) p.clutch = towards(p.clutch, 0, dt * 0.4);
		}, 40);
		assert.equal(end?.ok, true, `${id}: ${end?.title ?? 'did not finish'}`);
	}
});

test('the result does not depend on the frame rate', () => {
	const run = (fps: number) => {
		const task = TASK_BY_ID.joy, c = task.start();
		c.gear = 1; c.handbrake = false; c.pedals.clutch = 0.5; c.pedals.gas = 0.2;
		for (let i = 0; i < fps * 2; i++) advance(c, 0, 1 / fps);
		return c.x;
	};
	assert.ok(Math.abs(run(30) - run(120)) < 0.02);
});
