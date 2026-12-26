// Opens the page like a visitor would and uses every small demo.
// Run it:  npm install --no-save playwright && npx playwright install chromium webkit
//          node --test tests/page.test.mjs      (BROWSER=webkit for Safari's engine)
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';

const index = 'file://' + fileURLToPath(new URL('../index.html', import.meta.url));
const tools = ['torque-studio', 'vibescope', 'sop-the-builder', 'nesting-planner', 'flyby', 'stragglers'];
const repo = (name, more = {}) => ({ name, fork: false, has_pages: name !== 'stragglers', pushed_at: '2026-12-01T00:00:00Z', description: name, ...more });
const desktop = { width: 1280, height: 900 };
let browser, page;

// GitHub's answer is made up here, so the tests don't depend on its limits.
async function open(viewport = desktop, repos = tools.map((t) => repo(t))) {
  const p = await browser.newPage({ viewport });
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  await p.route('https://api.github.com/**', (r) => (repos ? r.fulfill({ json: repos, headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await p.goto(index);
  await p.waitForTimeout(500);
  return p;
}
before(async () => {
  browser = await playwright[process.env.BROWSER || 'chromium'].launch();
  page = await open();
});
after(() => browser.close());

test('every tool has a card with the right links', async () => {
  for (const t of tools) {
    const links = await page.$$eval(`[data-repo="${t}"] .foot a`, (a) => a.map((x) => x.href));
    const code = `https://github.com/rohanbaba/${t}`;
    assert.deepEqual(links, t === 'stragglers' ? [code] : [`https://rohanbaba.github.io/${t}/`, code]);
  }
});

test('the links still work when GitHub does not answer', async () => {
  const p = await open(desktop, null);
  for (const t of tools) assert.ok(await p.$(`[data-repo="${t}"] .foot a`), t);
  assert.deepEqual(p.errors, []);
  await p.close();
});

test('a new repo shows up by itself; forks and hidden repos do not', async () => {
  const p = await open(desktop, [...tools.map((t) => repo(t)), repo('brand-new', { description: '<b>hi</b>' }), repo('a-fork', { fork: true }), repo('rohanbaba')]);
  assert.deepEqual(await p.$$eval('#more a', (a) => a.map((x) => x.textContent)), ['brand-new']);
  assert.equal(await p.$('#more li b'), null, 'descriptions are shown as text');
  await p.close();
});

test('the demos work', async () => {
  const slide = (id, v) => page.$eval(id, (el, x) => { el.value = x; el.dispatchEvent(new Event('input')); }, v);
  await slide('#tqr', 70); assert.match(await page.textContent('#tqs'), /Past yield/);
  await slide('#tqr', 29); assert.match(await page.textContent('#tqs'), /Good clamp/);
  await slide('#vbr', 100); assert.match(await page.textContent('#vbs'), /Over the 5 % limit/);
  await slide('#vbr', 0); assert.match(await page.textContent('#vbs'), /no change/);
  for (const c of await page.$$('.steps input')) await c.check();
  assert.ok(await page.isVisible('#stamp'));
  await page.click('#renest'); assert.match(await page.textContent('#used'), /\d+ parts, \d+ %/);
  await page.click('#copy'); assert.equal(await page.textContent('#miss'), 'Nothing missing');
});

test('the name changes when clicked, and survives every effect', async () => {
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  const box = await (await page.waitForSelector('#name')).boundingBox();
  assert.ok(box.width > 300);
  const before = await page.screenshot({ clip: box });
  for (let i = 0; i < 10; i++) { await page.mouse.click(box.x + box.width * (0.2 + i * 0.06), box.y + box.height / 2); await page.waitForTimeout(1500); }
  assert.ok(!before.equals(await page.screenshot({ clip: box })));
});

test('nothing sticks out on a phone', async () => {
  const p = await open({ width: 375, height: 760 });
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
  assert.deepEqual(p.errors, []);
  await p.close();
});

test('no errors on the page', () => assert.deepEqual(page.errors, []));
