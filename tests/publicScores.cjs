const assert = require('node:assert/strict');
const { publicScores } = require('../functions/publicScores');

async function test() {
  let reads = 0;
  const db = {
    collection(name) { assert.equal(name, 'leaderboard'); return this; },
    orderBy(field, order) { assert.deepEqual([field, order], ['xp', 'desc']); return this; },
    limit(count) { assert.equal(count, 30); return this; },
    select(...fields) { assert.deepEqual(fields, ['xp', 'streak', 'publicName']); return this; },
    async get() {
      reads++;
      const data = [
        {xp: 50, streak: 3, uid:'private', displayName:'private', photoURL:'private'},
        {xp: 7, publicName:'RainFox'}, {xp: 'invalid'}, {xp: -1}
      ];
      return { docs: [{id:"test-user-1",data:()=>({xp:1500,streak:7})}, {id:"other",data:()=>({xp:1e20})}, ...data.map(row => ({id:'private', data: () => row}))] };
    }
  };
  const res = {
    set() {}, status(code) { this.code = code; return this; },
    json(data) { this.data = data; }, end() {}
  };
  await Promise.all([publicScores(db, {method:'GET'}, res), publicScores(db, {method:'GET'}, res)]);
  assert.equal(reads, 1);
  assert.match(res.data[0].publicName, /^[A-Za-z]+\d+$/);
  assert.deepEqual(res.data, [{xp:50, streak:3, publicName:res.data[0].publicName}, {xp:7, streak:0,publicName:'RainFox'}]);
  await publicScores(db, {method:'POST'}, res);
  assert.equal(res.code,405);
  await publicScores({}, {method:'GET'}, res);
  assert.equal(res.code,503);
  console.log('Public scores projection, invalid entries and errors passed');
}
test().catch(error => {console.error(error); process.exitCode = 1;});
