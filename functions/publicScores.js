// Share one read per warm instance for a minute, including concurrent requests.
const cache = new WeakMap();
function nickname(id, name) {
  if (typeof name === 'string' && /^[\p{L}\p{N}_-]{2,24}$/u.test(name)) return name;
  const [a, b, c] = require('node:crypto').createHash('sha256').update('grind-irl:alias:' + id).digest();
  const colors = ['Ash', 'Frost', 'Storm', 'Night', 'Ember', 'Solar', 'Iron', 'Sky', 'Jade', 'Nova', 'Dusk', 'Onyx'];
  const animals = ['Wolf', 'Raven', 'Hawk', 'Viper', 'Lynx', 'Tiger', 'Fox', 'Drake', 'Owl', 'Bear', 'Moth', 'Stag'];
  return colors[a % colors.length] + animals[b % animals.length] + c;
}
async function loadScores(db) {
  const snapshot = await db.collection('leaderboard')
    .orderBy('xp', 'desc').limit(30).select('xp', 'streak', 'publicName').get();
  const scores = [];
  for (const doc of snapshot.docs) {
    if (/^test-user-[123]$/.test(doc.id)) continue;
    const {xp, streak, publicName} = doc.data();
    if (!Number.isSafeInteger(xp) || xp < 0) continue;
    scores.push({xp, streak: Number.isSafeInteger(streak) && streak >= 0 ? streak : 0, publicName: nickname(doc.id, publicName)});
    if (scores.length === 15) break;
  }
  return scores;
}

async function publicScores(db, req, res) {
  res.set('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') return res.status(405).end();
  try {
    let entry = cache.get(db);
    if (!entry || Date.now() >= entry.expires) {
      entry = { expires: Date.now() + 60000, result: loadScores(db) };
      cache.set(db, entry);
    }
    const scores = await entry.result;
    res.set('Cache-Control', 'public, max-age=60, s-maxage=120');
    return res.json(scores);
  } catch {
    cache.delete(db);
    return res.status(503).json({error: 'Rankings unavailable'});
  }
}

module.exports = {publicScores, loadScores};
