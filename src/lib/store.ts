import { useSyncExternalStore } from 'octane';

// Which trainer tasks were done, kept only in this browser.
const KEY = 'pedal:v1';
type Done = Record<string, number>;
const NONE: Done = {};
let done: Done | undefined;
const listeners = new Set<() => void>();

function read(): Done {
	if (!done) {
		try { done = (JSON.parse(localStorage.getItem(KEY) ?? 'null') as { done?: Done } | null)?.done ?? NONE; } catch { done = NONE; }
	}
	return done;
}

export const useDone = (): Done => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, read, () => NONE);

export function addDone(id: string) {
	const now = read();
	done = { ...now, [id]: (now[id] ?? 0) + 1 };
	try { localStorage.setItem(KEY, JSON.stringify({ done })); } catch { /* private mode */ }
	listeners.forEach((l) => l());
}
