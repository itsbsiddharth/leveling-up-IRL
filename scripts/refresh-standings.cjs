// Run locally with node scripts/refresh-standings.cjs. Pass --write to update the build input.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createRequire } = require('node:module');
const backend = createRequire(require.resolve('../functions/package.json'));
const { GoogleAuth } = backend('google-auth-library');
const { Firestore } = backend('@google-cloud/firestore');
const { loadScores } = require('../functions/publicScores');

async function refresh() {
  const owner = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config/configstore/firebase-tools.json'))).user;
  const client = await new GoogleAuth().getClient();
  const identity = await client.getTokenInfo((await client.getAccessToken()).token);
  if (!identity.sub || identity.sub !== owner.sub || identity.email !== owner.email) {
    throw new Error('Account mismatch');
  }
  if (process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Emulator active');
  const db = new Firestore({projectId: 'grind-irl', preferRest: true});
  try {
    const scores = await loadScores(db);
    if (scores.length !== 15) throw new Error('Incomplete standings');
    const file = path.resolve(__dirname, '../public/standings.json');
    const changed = JSON.stringify(scores) !== JSON.stringify(JSON.parse(fs.readFileSync(file)).scores);
    console.log('Verified 15 public standings. Snapshot changed:', changed);
    if (changed && process.argv.includes('--write')) {
      const temp = file + '.local';
      fs.writeFileSync(temp, JSON.stringify({asOf: Date.now(), scores}), {flag:'wx'});
      fs.renameSync(temp, file);
    }
  } finally {
    await db.terminate();
  }
}

refresh().catch(error => {
  console.error('Refresh failed. Snapshot preserved.', error.code || error.name);
  process.exitCode = 1;
});
