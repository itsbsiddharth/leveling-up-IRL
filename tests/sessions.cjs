// Synthetic session tests. All Firebase and auth imports are replaced at bundle time.
const { build } = require('esbuild');
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function run() {
  const bundle = await build({
    stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
      import { createRoot } from 'react-dom/client';
      import { GameProvider, useGame } from './src/context/GameContext';
      import Quests from './src/pages/Quests';
      const root = createRoot(document.querySelector('main'));
      function State() {
        const { stats, activities, completeQuest } = useGame();
        window.earn = () => completeQuest(20);
        return <output>{[stats.xp, stats.hp, activities.length].join('/')}</output>;
      }
      window.reads = {};
      window.switchUser = id => {
        window.user = id ? { id, uid: id } : null;
        root.render(<GameProvider><State/><Quests/></GameProvider>);
      };
    ` },
    resolveExtensions: ['.ts','.tsx','.js','.jsx','.json'], bundle: true, write: false, jsx: 'automatic',
    alias: { '@': require('node:path').resolve('src') },
    plugins: [{ name: 'fixtures', setup(builder) {
      builder.onResolve({filter: /AuthContext$|firebase(\/.*)?$/}, ({path}) => ({ path, namespace: 'fake' }));
      builder.onLoad({filter: /.*/, namespace: 'fake'}, () => ({ contents: `
        export const useAuth = () => ({ currentUser: window.user, isLoading: false });
        export const auth = { get currentUser() { return window.user; } };
        export const getUserData = () => new Promise(resolve => window.reads[window.user.id] = resolve);
        export const updateUserStats = () => { throw Error('Unexpected write'); };
        export const migrateLocalDataToFirestore = updateUserStats;
      ` }));
    }}],
  });
  const browser = await chromium.launch({channel:'chrome', args:['--disable-background-networking']});
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
    await page.route('**/*', route => route.request().isNavigationRequest()
      ? route.fulfill({contentType:'text/html',body:'<main></main>'}) : route.abort());
    await page.goto('https://fixture.test/');
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    await page.evaluate(() => {
      localStorage['grindirl-quests-a'] = JSON.stringify([{id:'q1', title:'First quest', completed:false, xpValue:10}]);
      localStorage['grindirl-quests-c'] = 'invalid';
      window.switchUser('a');
    });
    await page.getByText('First quest').waitFor();
    await page.waitForFunction(() => window.reads.a);
    await page.evaluate(() => window.switchUser('b'));
    await page.waitForFunction(() => window.reads.b);
    assert.equal(await page.getByText('First quest').count(), 0);
    await page.evaluate(() => {
      window.reads.b({stats:{xp:120,hp:0}, activities:[{timestamp:new Date().toISOString(), type:'physical',minutes:5}]});
      window.reads.a({stats:{xp:900,hp:80}});
    });
    await page.waitForFunction(() => document.querySelector('output')?.textContent === '120/0/1');
    async function add() {
      await page.getByPlaceholder('Add a quest...').fill('Second quest');
      await page.getByRole('button',{name:'Add quest'}).click();
      await page.getByText('Second quest').waitFor();
    }
    await add();
    await page.waitForFunction(() => localStorage['grindirl-quests-b']?.includes('Second quest'));
    await page.evaluate(() => window.switchUser('c'));
    await page.getByText(/Saved quests could not be read/).waitFor();
    await add();
    await page.evaluate(() => window.switchUser(null));
    await page.getByText(/Guest quests/).waitFor();
    assert.equal(await page.locator('output').textContent(),'0/100/0');
    assert.equal(await page.evaluate(() => localStorage['grindirl-quests-c']), 'invalid');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage['grindirl-quests-a'])[0].title), 'First quest');
    await page.evaluate(() => window.earn());
    await page.getByText('20/100/0').waitFor();
    await add();
    await page.waitForFunction(() => sessionStorage['grindirl:guest:quests']?.includes('Second quest'));
    await page.evaluate(() => window.switchUser('a'));
    await page.getByText('First quest').waitFor();
    assert.equal(await page.getByText('Second quest').count(), 0);
    await page.evaluate(() => window.switchUser(null));
    await page.getByText('Second quest').waitFor();
    assert.equal(await page.locator('output').textContent(),'20/100/0');
    assert.deepEqual(errors,[]);
    console.log('Session isolation, late reads, zero HP and quest storage passed');
  } finally { await browser.close(); }
}
run().catch(error => {console.error(error); process.exitCode=1;});
