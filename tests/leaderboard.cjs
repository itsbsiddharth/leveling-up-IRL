// Run with node tests/leaderboard.cjs using Chrome and playwright-core on NODE_PATH.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const { readFileSync } = require('node:fs');
const assert = require('node:assert/strict');

const entries = Array.from({ length: 15 }, (_, i) => ({
  uid: String(i), displayName: i === 0 ? 'Hunter'.repeat(24) : i === 1 ? null : 'Test Hunter',
  photoURL: null, xp: i ? 12345 : Number.MAX_SAFE_INTEGER, level: 1234,
  rank: 's-rank', streak: 12345, achievementsUnlocked: 0, lastUpdated: 0,
}));

async function test() {
  const code = buildSync({
    stdin: {
      loader: 'tsx', resolveDir: process.cwd(),
      contents: `
        import { createRoot } from 'react-dom/client';
        import * as Dialog from '@radix-ui/react-dialog';
        import LeaderboardModal from './src/components/leaderboard/LeaderboardModal';
        createRoot(document.getElementById('root')).render(
          <Dialog.Root>
            <Dialog.Trigger>Open rankings</Dialog.Trigger>
            <LeaderboardModal entries={${JSON.stringify(entries)}} currentUserId="0"
              userRanking={{rank: 1, totalUsers: 150}} isLoading={false} />
          </Dialog.Root>
        );
      `,
    },
    jsx: 'automatic', bundle: true, write: false, minify: true,
  }).outputFiles[0].text;
  const css = await require('postcss')([require('tailwindcss')('./tailwind.config.ts')])
    .process(readFileSync('src/index.css','utf8').replace(/^@import .*$/m,''), {from:undefined});
  const browser = await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><style>'+css.css+'</style><div id="root"></div>');
    await page.addScriptTag({content: code});
    const trigger = page.getByText('Open rankings');
    await trigger.click();
    const dialog = page.getByRole('dialog', {name: 'Hunter Leaderboard'});
    await dialog.waitFor();
    const close = dialog.getByRole('button', {name: 'Close leaderboard'});
    await close.waitFor();
    for (const [width, height] of [[320,568], [375,812], [640,320], [768,800], [1280,720]]) {
      await page.setViewportSize({ width, height });
      const result = await page.evaluate(xp => {
        const dialog = document.querySelector('[role=dialog]');
        const table = dialog.querySelector('table');
        const scroller = table.parentElement;
        const overflow = [scroller, table, ...table.querySelectorAll('tbody, td, td div')]
          .filter(el => el.scrollWidth > el.clientWidth + 1)
          .map(el => el.className);
        scroller.scrollTop = scroller.scrollHeight;
        const close = dialog.querySelector('button').getBoundingClientRect();
        return {
          overflow,
          expectedScore: xp.toLocaleString(),
          rows: table.tBodies[0].rows.length,
          layout: getComputedStyle(table.tBodies[0].rows[0]).display,
          reachable: table.getBoundingClientRect().bottom <= innerHeight && close.top >= 0 &&
            document.elementFromPoint(close.x + close.width / 2, close.y + close.height / 2).closest('button') !== null,
          first: table.tBodies[0].rows[0].innerText,
        };
      }, entries[0].xp);
      assert.deepEqual(result.overflow, [], String(width) + 'px overflow');
      assert.equal(result.rows, entries.length);
      assert.equal(result.layout, width < 768 ? 'grid' : 'table-row');
      assert.ok(result.reachable, width + 'px: last row or close button unreachable');
      assert.ok(result.first.includes(entries[0].displayName));
      assert.ok(result.first.includes(result.expectedScore), result.first);
      assert.ok(result.first.includes('(You)'));
      assert.equal(await dialog.getByRole('row').count(), entries.length + 1);
      assert.equal(await dialog.getByRole('cell').first().innerText(), '1');
      console.log(width, height, 'passed');
    }
    await close.focus();
    await page.keyboard.press('Tab');
    assert.ok(await dialog.getByRole('region').evaluate(el => el === document.activeElement));
    await page.keyboard.press('Tab');
    assert.ok(await close.evaluate(el => el === document.activeElement));
    await page.keyboard.press('Escape');
    await dialog.waitFor({state: 'hidden'});
    await page.waitForFunction(() => document.activeElement.textContent === 'Open rankings');
    await trigger.click();
    await close.click();
    await dialog.waitFor({state: 'hidden'});
    console.log('Focus trap, Escape, focus restoration and close button passed');
  } finally { await browser.close(); }
}
test().catch(error => {console.error(error);process.exitCode=1;});
