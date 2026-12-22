// A small manual-gearbox car: engine, clutch, two forward gears, brakes and a slope.
// SI units inside. Numbers describe a typical small petrol car, tuned so that the
// habits a learner needs on the training ground are the ones that work here.

export type Gear = 0 | 1 | 2;

export interface Pedals { clutch: number; brake: number; gas: number }

export interface Car {
	/** Engine speed, rad/s. */
	w: number;
	running: boolean;
	/** Road speed, m/s. Negative when rolling back. */
	v: number;
	/** Distance from the start, m. */
	x: number;
	/** Lowest x so far, to measure rolling back. */
	minX: number;
	gear: Gear;
	handbrake: boolean;
	pedals: Pedals;
	/** Smoothed acceleration, m/s². */
	a: number;
	/** Largest acceleration change felt so far. */
	jerk: number;
	/** Clutch is slipping and carrying torque. */
	biting: boolean;
	t: number;
}

export const IDLE = 89; // about 850 rpm
export const STALL = 38; // about 360 rpm
export const RED = 600; // about 5700 rpm
/** Clutch pedal travel (0 up, 1 down) where the plates start to grab and where they are locked. */
export const BITE = { from: 0.7, to: 0.24 };

const RATIO = [0, 14, 8] as const;
const WHEEL = 0.29, MASS = 1050, G = 9.81;
const ENGINE_INERTIA = 0.17, CLUTCH_MAX = 135, STEP = 1 / 480;

export const rpm = (w: number): number => (w * 60) / (2 * Math.PI);
export const kmh = (v: number): number => v * 3.6;

export const newCar = (over: Partial<Car> = {}): Car => ({
	w: IDLE, running: true, v: 0, x: 0, minX: 0, gear: 0, handbrake: false,
	pedals: { clutch: 0, brake: 0, gas: 0 }, a: 0, jerk: 0, biting: false, t: 0, ...over,
});

/** Share of the clutch torque available at a pedal position. */
export function grip(clutch: number): number {
	const k = Math.min(1, Math.max(0, (BITE.from - clutch) / (BITE.from - BITE.to)));
	return k ** 1.7;
}

function engineTorque(w: number, gas: number, running: boolean): number {
	const drag = w > 0 ? 9 + 0.03 * w : 0;
	if (!running) return -Math.min(drag + 14, w * 4);
	const pull = gas * 105 * Math.max(0, 1 - ((w - 330) / 460) ** 2) * (w > RED ? 0 : 1);
	// The idle control adds fuel when revs fall below idle, but only so much:
	// enough to creep on the flat, not enough to climb a slope.
	const idle = Math.min(32 + drag, Math.max(0, (IDLE - w) * 3 + drag));
	return pull + idle - drag;
}

function stepOnce(c: Car, slope: number) {
	const dt = STEP, ratio = RATIO[c.gear];
	const input = (c.v / WHEEL) * ratio;
	const max = ratio ? grip(c.pedals.clutch) * CLUTCH_MAX : 0;
	const slip = c.w - input;
	const tc = Math.max(-max, Math.min(max, slip * 5));
	c.biting = max > 4 && Math.abs(slip) > 3;

	c.w = Math.max(0, c.w + ((engineTorque(c.w, c.pedals.gas, c.running) - tc) / ENGINE_INERTIA) * dt);
	if (c.running && c.w < STALL) c.running = false;

	const drive = ratio ? (tc * ratio * 0.92) / WHEEL : 0;
	const push = drive - MASS * G * Math.sin(Math.atan(slope));
	const hold = c.pedals.brake ** 1.4 * 8200 + (c.handbrake ? 5200 : 0) + 0.014 * MASS * G;
	const before = c.v;
	if (c.v === 0 && Math.abs(push) <= hold) c.v = 0;
	else {
		const dir = c.v !== 0 ? Math.sign(c.v) : Math.sign(push);
		const v = c.v + ((push - dir * hold - 0.42 * c.v * Math.abs(c.v)) / MASS) * dt;
		// Friction can stop the car but not push it the other way.
		c.v = c.v !== 0 && Math.sign(v) !== Math.sign(c.v) && Math.abs(push) <= hold ? 0 : v;
	}
	c.x += c.v * dt;
	c.minX = Math.min(c.minX, c.x);
	const a = (c.v - before) / dt, smooth = c.a + (a - c.a) * (1 - Math.exp(-dt / 0.06));
	c.jerk = Math.max(c.jerk, Math.abs(smooth));
	c.a = smooth;
	c.t += dt;
}

/** Moves the car forward by `seconds` of time. */
export function advance(c: Car, slope: number, seconds: number) {
	for (let n = Math.round(seconds / STEP); n > 0; n--) stepOnce(c, slope);
}
