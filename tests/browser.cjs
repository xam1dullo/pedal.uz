// End-to-end check in a real browser. Run: npm run build && npm run preview, then node tests/browser.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.BASE ?? 'http://localhost:4002';

async function open(browser, path, options = {}) {
	const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, ...options })).newPage();
	page.problems = [];
	page.on('pageerror', (e) => page.problems.push(e.message));
	page.on('console', (m) => m.type() === 'error' && page.problems.push(m.text()));
	await page.goto(base + path, { waitUntil: 'networkidle' });
	return page;
}
const pedal = (p, name) => p.getByRole('slider', { name });
const value = async (p, name) => Number(await pedal(p, name).getAttribute('aria-valuenow'));

const checks = {
	async 'mouse: drag the pedals and move off'(b) {
		const p = await open(b, '/', { viewport: { width: 1280, height: 900 } });
		await pedal(p, 'Stsepleniye').scrollIntoViewIfNeeded();
		// The car and the pedals must be on the screen together.
		assert.ok((await p.locator('.view').boundingBox()).y >= 0);
		const clutch = await pedal(p, 'Stsepleniye').boundingBox();
		const x = clutch.x + clutch.width / 2, y = clutch.y + 40;
		await p.mouse.move(x, y);
		await p.mouse.down();
		await p.mouse.move(x, y + 160, { steps: 8 });
		await p.mouse.up();
		assert.equal(await value(p, 'Stsepleniye'), 100);
		await p.getByRole('button', { name: '1-uzatma' }).click();
		await pedal(p, 'Gaz').click();
		await p.waitForTimeout(300);
		assert.equal(await value(p, 'Gaz'), 20);
		// Up to the bite, then wait there and let the handbrake go.
		await p.mouse.move(x, y + 150);
		await p.mouse.down();
		await p.mouse.move(x, y + 78, { steps: 30 });
		await p.getByText('Qoʻl tormozini tushiring', { exact: false }).waitFor({ timeout: 4000 });
		await p.mouse.up();
		await p.getByRole('button', { name: 'Qoʻl tormozi tortilgan' }).click();
		await p.getByRole('heading', { name: 'Qoʻzgʻaldingiz' }).waitFor({ timeout: 15000 });
		await p.getByRole('img', { name: 'bajarilgan' }).waitFor();
		await p.getByRole('button', { name: 'Keyingi topshiriq' }).click();
		await p.getByText('Tezlikni oling, 2-uzatmaga', { exact: false }).waitFor();
		return p;
	},
	async 'keyboard: letting the clutch jump up stalls, then try again'(b) {
		const p = await open(b, '/', { viewport: { width: 1280, height: 900 } });
		// The trainer is below the hero and takes keys only while it is on screen.
		await p.locator('#trenajyor').scrollIntoViewIfNeeded();
		await p.waitForTimeout(200);
		await p.keyboard.down('a'); await p.waitForTimeout(700); await p.keyboard.up('a');
		await p.keyboard.press('1');
		await p.keyboard.press('h');
		await pedal(p, 'Stsepleniye').focus();
		await p.keyboard.press('Home');
		await p.getByRole('heading', { name: 'Dvigatel oʻchdi' }).waitFor();
		await p.getByRole('button', { name: 'Qayta urinish' }).click();
		await p.getByText('Stsepleniyeni oxirigacha bosing.').waitFor();
		assert.equal(await value(p, 'Stsepleniye'), 0);
		return p;
	},
	async 'gear does not go in without the clutch'(b) {
		const p = await open(b, '/');
		await p.getByRole('button', { name: '1-uzatma' }).click();
		await p.getByText('Uzatma kirmadi', { exact: false }).waitFor();
		assert.equal(await p.getByRole('button', { name: 'Neytral' }).getAttribute('aria-pressed'), 'true');
		return p;
	},
	async 'touch: two pedals at once, page does not scroll'(b) {
		const p = await open(b, '/', { hasTouch: true, isMobile: true });
		await p.locator('.view').evaluate((v) => scrollTo(0, v.getBoundingClientRect().top + scrollY));
		const low = await pedal(p, 'Gaz').boundingBox();
		assert.ok(low.y + low.height <= 664, 'car and pedals do not fit on one screen');
		const [c, g] = [await pedal(p, 'Stsepleniye').boundingBox(), await pedal(p, 'Gaz').boundingBox()];
		const cdp = await p.context().newCDPSession(p), top = await p.evaluate(() => scrollY);
		const pts = (dy) => [{ x: c.x + 40, y: c.y + 40 + dy, id: 1 }, { x: g.x + 40, y: g.y + 40 + dy / 3, id: 2 }];
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) });
		for (let dy = 10; dy <= 160; dy += 10) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(dy) });
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		assert.ok((await value(p, 'Stsepleniye')) >= 95);
		const gas = await value(p, 'Gaz');
		assert.ok(gas > 20 && gas < 60, `gas ${gas}`);
		assert.equal(await p.evaluate(() => scrollY), top);
		return p;
	},
	async 'stop at the line waits for the start button, then crosses it untouched'(b) {
		const p = await open(b, '/');
		await p.getByRole('button', { name: 'Chiziqda toʻxtash' }).click();
		await p.waitForTimeout(400);
		await p.getByRole('button', { name: 'Boshlash' }).click();
		await p.getByRole('heading', { name: 'Chiziqdan oʻtib ketdingiz' }).waitFor({ timeout: 12000 });
		return p;
	},
	async 'exercise drawings move, and stand still with reduced motion'(b) {
		const at = (p) => p.locator('[data-car]').getAttribute('transform');
		const p = await open(b, '/mashqlar/parallel-toxtash');
		const before = await at(p);
		await p.waitForTimeout(900);
		assert.notEqual(await at(p), before);
		await p.getByRole('link', { name: /Keyingisi/ }).click();
		await p.getByRole('heading', { level: 1, name: /Temir yoʻl/ }).waitFor();
		assert.equal(await p.locator('.drawing').getAttribute('data-ex'), 'temir-yol');
		const q = await open(b, '/mashqlar/boks', { reducedMotion: 'reduce' }), still = await at(q);
		await q.waitForTimeout(500);
		assert.equal(await at(q), still);
		assert.deepEqual(q.problems, []);
		return p;
	},
	async 'questions: a whole round and the next one'(b) {
		const p = await open(b, '/savollar');
		for (let i = 0; i < 10; i++) {
			await p.locator('.opt').first().click();
			await p.locator('.why strong').waitFor();
			assert.equal(await p.locator('.opt.right').count(), 1);
			await p.locator('.quiz > .btn').click();
		}
		await p.getByRole('heading', { name: /10 tadan \d+ tasi toʻgʻri/ }).waitFor();
		await p.getByRole('button', { name: 'Yana 10 ta' }).click();
		await p.getByText('1 / 10').waitFor();
		return p;
	},
	async 'no sideways scrolling on a small phone'(b) {
		let last;
		for (const path of ['/', '/mashqlar', '/mashqlar/estakada', '/savollar', '/yoq-sahifa']) {
			last = await open(b, path, { viewport: { width: 320, height: 640 } });
			assert.ok(await last.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
		}
		last.problems = last.problems.filter((m) => !m.includes('404'));
		return last;
	},
};

(async () => {
	const browser = await chromium.launch();
	const only = process.argv[2];
	const results = await Promise.all(Object.entries(checks).filter(([n]) => !only || n.includes(only)).map(async ([name, run]) => {
		try {
			const page = await run(browser);
			assert.deepEqual(page.problems, []);
			return [name, null];
		} catch (e) { return [name, e]; }
	}));
	for (const [name, e] of results) console.log(e ? `FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 6).join('\n     ')}` : `ok   ${name}`);
	await browser.close();
	process.exit(results.some(([, e]) => e) ? 1 : 0);
})();
