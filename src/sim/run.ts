import { advance, kmh, rpm, type Car, type Gear, type Pedals } from './engine.ts';
import { coach, judge, type End, type Task } from './tasks.ts';

export type PedalId = keyof Pedals;
export interface View { phase: 'ready' | 'run' | 'end'; gear: Gear; handbrake: boolean; running: boolean; hint: string; end: End | null }

const PX = 44; // pixels per metre in the drawing
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Runs the car and writes straight to the drawing on every frame. The component only
 * hears about things that change rarely: the gear, the hint and the result.
 */
export class Trainer {
	car: Car;
	view: View;
	private raf = 0;
	private last = 0;
	private debt = 0;
	private visible = true;
	private ramps: Partial<Record<PedalId, number>> = {};
	private held = new Set<string>();
	private note = { text: '', until: 0 };
	private hintSince = 0;
	private audio: { ctx: AudioContext; osc: OscillatorNode; sub: OscillatorNode; gain: GainNode } | null = null;
	private el: Record<string, SVGElement | HTMLElement | null> = {};

	constructor(private root: HTMLElement, private task: Task, private onView: (v: View) => void) {
		for (const k of ['world', 'dash', 'cones', 'tilt', 'body', 'w1', 'w2', 'needle', 'speed', 'rpm']) this.el[k] = root.querySelector(`[data-s="${k}"]`);
		this.car = task.start();
		this.view = this.fresh();
		this.draw();
		onView(this.view);
	}

	private fresh(): View {
		return { phase: 'ready', gear: this.car.gear, handbrake: this.car.handbrake, running: true, hint: this.task.id === 'toxta' ? '20 km/soat tezlikda ketyapsiz. Boshlaganda chiziqqa 30 metr qoladi.' : coach(this.task, this.car), end: null };
	}

	private emit(patch: Partial<View>) {
		this.view = { ...this.view, ...patch };
		this.onView(this.view);
	}

	reset() {
		cancelAnimationFrame(this.raf);
		this.car = this.task.start();
		this.ramps = {};
		this.held.clear();
		this.view = this.fresh();
		this.draw();
		this.onView(this.view);
	}

	begin() {
		if (this.view.phase !== 'ready') return;
		this.emit({ phase: 'run' });
		this.wake();
	}

	setVisible(v: boolean) {
		this.visible = v;
		if (v) this.wake(); else { cancelAnimationFrame(this.raf); this.hush(); }
	}

	private wake() {
		if (this.view.phase !== 'run' || !this.visible) return;
		cancelAnimationFrame(this.raf);
		this.last = 0;
		this.raf = requestAnimationFrame(this.frame);
	}

	private frame = (now: number) => {
		const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0;
		this.last = now;
		this.moveFeet(dt);
		// Whole steps of 1/120 s keep the result the same on slow and fast screens.
		for (this.debt += dt; this.debt >= 1 / 120; this.debt -= 1 / 120) {
			advance(this.car, this.task.slope, 1 / 120);
			const end = judge(this.task, this.car);
			if (end) { this.finish(end); return; }
		}
		this.draw();
		this.sound();
		const c = this.car;
		const hint = now < this.note.until ? this.note.text : coach(this.task, c);
		// A hint stays long enough to be read.
		if (hint !== this.view.hint && (now - this.hintSince > 700 || now < this.note.until)) { this.hintSince = now; this.emit({ hint }); }
		this.raf = requestAnimationFrame(this.frame);
	};

	private finish(end: End) {
		this.draw();
		this.hush();
		this.emit({ phase: 'end', end, running: this.car.running });
	}

	// --- feet

	press(id: PedalId, value: number) {
		if (this.view.phase === 'end') return;
		if (this.task.id !== 'toxta') this.begin();
		delete this.ramps[id];
		this.car.pedals[id] = clamp(value);
		this.drawPedal(id);
	}

	/** A tap moves the foot to a useful place. Lifting the clutch is always done by hand. */
	tap(id: PedalId) {
		const now = this.car.pedals[id];
		if (this.view.phase === 'end') return;
		if (this.task.id !== 'toxta') this.begin();
		if (id === 'clutch') { if (now < 0.95) this.ramps.clutch = 1; return; }
		this.ramps[id] = now > 0.05 ? 0 : id === 'brake' ? 0.35 : 0.2;
	}

	private moveFeet(dt: number) {
		const keys: [PedalId, string, string][] = [['clutch', 'KeyQ', 'KeyA'], ['brake', 'KeyW', 'KeyS'], ['gas', 'KeyE', 'KeyD']];
		for (const [id, up, down] of keys) {
			let v = this.car.pedals[id];
			const goal = this.ramps[id];
			if (goal !== undefined) {
				v = v < goal ? Math.min(goal, v + dt * 4) : Math.max(goal, v - dt * 4);
				if (v === goal) delete this.ramps[id];
			}
			if (this.held.has(down)) v = clamp(v + dt * (id === 'clutch' ? 2.4 : 0.7));
			if (this.held.has(up)) v = clamp(v - dt * (id === 'clutch' ? 0.22 : 0.9));
			if (v !== this.car.pedals[id]) { this.car.pedals[id] = v; this.drawPedal(id); }
		}
	}

	key(code: string, down: boolean): boolean {
		if (this.view.phase === 'end') return false;
		if (/^Key[QAWSED]$/.test(code)) {
			if (down) { this.held.add(code); this.begin(); } else this.held.delete(code);
			return true;
		}
		if (!down) return false;
		if (code === 'Digit1' || code === 'Numpad1') { this.shift(1); return true; }
		if (code === 'Digit2' || code === 'Numpad2') { this.shift(2); return true; }
		if (code === 'Digit0' || code === 'Numpad0' || code === 'KeyN') { this.shift(0); return true; }
		if (code === 'KeyH') { this.toggleHandbrake(); return true; }
		return false;
	}

	// --- hands

	shift(gear: Gear) {
		if (this.view.phase === 'end' || gear === this.car.gear) return;
		if (this.task.id !== 'toxta') this.begin();
		if (gear !== 0 && this.car.pedals.clutch < 0.8) {
			this.note = { text: 'Uzatma kirmadi: avval stsepleniyeni oxirigacha bosing.', until: performance.now() + 2200 };
			return;
		}
		this.car.gear = gear;
		this.emit({ gear });
	}

	toggleHandbrake() {
		if (this.view.phase === 'end') return;
		if (this.task.id !== 'toxta') this.begin();
		this.car.handbrake = !this.car.handbrake;
		this.emit({ handbrake: this.car.handbrake });
	}

	// --- picture and sound

	private drawPedal(id: PedalId) {
		const slot = this.root.querySelector<HTMLElement>(`[data-pedal="${id}"]`);
		if (!slot) return;
		const v = this.car.pedals[id];
		slot.style.setProperty('--p', v.toFixed(3));
		slot.setAttribute('aria-valuenow', String(Math.round(v * 100)));
		slot.setAttribute('aria-valuetext', `${Math.round(v * 100)} foiz bosilgan`);
	}

	private draw() {
		const c = this.car, e = this.el, x = c.x * PX, set = (k: string, v: string) => e[k]?.setAttribute('transform', v);
		set('world', `translate(${((this.task.line - c.x) * PX).toFixed(1)} 0)`);
		set('dash', `translate(${(-(((x % 176) + 176) % 176)).toFixed(1)} 0)`);
		set('cones', `translate(${(-(((x % 440) + 440) % 440)).toFixed(1)} 0)`);
		set('tilt', `rotate(${((-Math.atan(this.task.slope) * 180) / Math.PI).toFixed(2)} 330 214)`);
		const shake = c.running && c.w < 65 ? Math.sin(c.t * 90) * 0.9 : 0;
		set('body', `rotate(${Math.max(-2.4, Math.min(2.4, -c.a * 0.85)).toFixed(2)} 330 196) translate(0 ${shake.toFixed(2)})`);
		const spin = ((c.x / 0.29) * 180) / Math.PI;
		set('w1', `translate(272 196) rotate(${(spin % 360).toFixed(1)})`);
		set('w2', `translate(388 196) rotate(${(spin % 360).toFixed(1)})`);
		const r = c.running ? rpm(c.w) : rpm(c.w) < 30 ? 0 : rpm(c.w);
		set('needle', `rotate(${(-120 + Math.min(1, r / 6000) * 240).toFixed(1)} 100 100)`);
		if (e.rpm) e.rpm.textContent = String(Math.round(r / 50) * 50);
		if (e.speed) e.speed.textContent = String(Math.abs(Math.round(kmh(c.v))));
		this.root.dataset.bite = String(c.biting);
		(['clutch', 'brake', 'gas'] as const).forEach((id) => this.drawPedal(id));
	}

	toggleSound(): boolean {
		if (this.audio) { void this.audio.ctx.close(); this.audio = null; return false; }
		const ctx = new AudioContext(), osc = ctx.createOscillator(), sub = ctx.createOscillator(), low = ctx.createBiquadFilter(), gain = ctx.createGain();
		osc.type = 'sawtooth';
		sub.type = 'square';
		low.type = 'lowpass';
		low.frequency.value = 420;
		gain.gain.value = 0;
		osc.connect(low);
		sub.connect(low);
		low.connect(gain).connect(ctx.destination);
		osc.start();
		sub.start();
		this.audio = { ctx, osc, sub, gain };
		this.sound();
		return true;
	}

	private sound() {
		const a = this.audio;
		if (!a) return;
		const t = a.ctx.currentTime, hz = Math.max(12, rpm(this.car.w) / 30);
		a.osc.frequency.setTargetAtTime(hz, t, 0.03);
		a.sub.frequency.setTargetAtTime(hz / 2, t, 0.03);
		a.gain.gain.setTargetAtTime(this.car.running && this.view.phase === 'run' ? 0.07 + this.car.pedals.gas * 0.08 : 0, t, 0.05);
	}
	private hush() { this.audio?.gain.gain.setTargetAtTime(0, this.audio.ctx.currentTime, 0.05); }

	stop() {
		cancelAnimationFrame(this.raf);
		if (this.audio) void this.audio.ctx.close();
	}
}
