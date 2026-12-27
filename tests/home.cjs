// Run after vite build with Chrome and playwright-core on NODE_PATH.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(process.argv[2] || 'dist');
const origin = 'http://grind.test';

async function run() {
  const browser = await chromium.launch({channel: 'chrome', args: ['--disable-background-networking']});
  try {
    const page = await browser.newPage({serviceWorkers: 'block'});
    const errors = [];
    const requests = [];
    let scores = [];
    let guestReads = 0;
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => errors.push(error.name));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === origin && url.pathname === '/standings.json' && guestReads < 2) {
        guestReads++;
        assert.equal(route.request().headers().authorization, undefined);
        return route.fulfill({json: {scores, asOf: Date.now()}});
      }
      if (url.origin !== origin) return route.abort();
      requests.push(url.pathname);
      const file = path.resolve(root, ['/', '/about', '/achievements'].includes(url.pathname) ? 'index.html' : '.' + decodeURIComponent(url.pathname));
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
      return route.fulfill({path: file});
    });
    await page.goto(origin + '/');
    for (const width of [320,390,768,1024,1280]) {
      await page.setViewportSize({width,height:800});
      await page.getByRole('link',{name:'Start as guest'}).waitFor();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.equal(await page.getByRole('dialog').count(),0);
    }
    await page.getByRole('link',{name:'Start as guest'}).click();
    await page.getByText('Open timer').waitFor();
    await page.goto(origin + '/');
    const nav = page.getByRole('navigation');
    await page.getByText('Open timer').waitFor();
    await page.goto(origin + '/about');
    await page.getByRole('link',{name:'Open app'}).click();
    await page.getByText('Open timer').waitFor();
    await page.evaluate(() => {localStorage.clear(); sessionStorage.clear();});
    await page.goto(origin + '/achievements');
    await page.getByText('Hunter Ranks').waitFor();
    await page.goto(origin + '/');
    await page.getByText('Open timer').waitFor();
    await page.waitForTimeout(1200); // Previous welcome popup appeared after one second.
    assert.equal(await page.getByText(/Welcome to Grind/i).count(), 0);
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.ok(!requests.some(p => /MusicPlayer|\.mp3/i.test(p)));
    for (const [width, height] of [[320,568],[390,844],[640,320],[1280,800]]) {
      await page.setViewportSize({width,height});
      assert.equal(await nav.count(), 1);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll('nav a, nav button, main a')].every(el => {
          const r = el.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth;
        })));
      console.log(width, height, 'Home passed');
    }
    await page.setViewportSize({width:320,height:568});
    await page.getByText('Open timer').click();
    await page.getByText('Activity Timer').waitFor();
    assert.equal(await nav.count(), 1);
    const log = page.getByRole('button', { name: 'Log Session' });
    await log.click();
    await page.getByText('Enter at least one minute or start the timer.').first().waitFor();
    await page.getByPlaceholder('e.g. 30').fill('5');
    assert.ok(await page.getByText('Start timer').isDisabled());
    await log.click();
    await page.waitForFunction(() => JSON.parse(sessionStorage.getItem('grindirl:guest:progress')).stats.xp === 5);
    await page.getByText('Start timer').click();
    await page.getByText('Pause', {exact:true}).click();
    await page.getByText('Resume').waitFor();
    assert.ok(await page.getByRole('button',{name:/Physical/}).isDisabled());
    assert.equal(await page.getByPlaceholder('e.g. 30').count(), 0);
    await page.getByText('Reset',{exact:true}).click();
    await nav.getByText('Rankings').click();
    await page.getByText('Hunter Ranks').waitFor();
    assert.equal(await page.getByText(/log in to view/i).count(), 0);
    await page.getByRole('dialog').waitFor();
    await page.getByText('Rank requirements').waitFor();
    assert.equal(await page.getByRole('region',{name:'Leaderboard results'}).evaluate(el=>getComputedStyle(el).scrollbarWidth),'none');
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('region',{name:'Hunter ranks'}).evaluate(el=>getComputedStyle(el).scrollbarWidth),'none');
    await nav.getByText('Home').click();
    await page.getByText('Open timer').waitFor();
    scores = [{xp: 500, streak: 3, displayName: 'Private fixture'}, {xp: 900, streak: 4, publicName: 'RainFox'}];
    await page.getByRole('link',{name:'Leaderboard'}).click();
    const rows = page.locator('tbody tr');
    await rows.first().waitFor();
    assert.equal(guestReads, 2);
    assert.equal(await rows.count(), 2);
    assert.match(await rows.first().innerText(), /900/);
    assert.match(await rows.first().innerText(), /RainFox/);
    assert.equal(await page.getByText('Private fixture').count(), 0);
    await page.keyboard.press('Escape');
    await page.getByRole('button', {name: 'Leaderboard', exact: true}).click();
    await page.getByText(/Updated /).first().waitFor();
    await rows.first().waitFor();
    assert.equal(await rows.count(), 15);
    await page.keyboard.press('Escape');
    await nav.getByText('Home').click();
    const music = nav.getByText('Music');
    await music.click();
    await page.locator('.react-draggable').first().waitFor();
    await music.click();
    assert.equal(await music.getAttribute('aria-pressed'), 'false');
    assert.deepEqual(errors, []);
    console.log('Guest startup, timer, ranks, leaderboard and music passed');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
