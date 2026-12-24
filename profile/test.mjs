import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dateKey, shares, timeline} from './metrics.mjs';
const dates=values=>values.map((count,i)=>({date:dateKey(Date.UTC(2026,1,1+i)),count}));
test('calendar includes yesterday if today has no activity',()=>{
  const c=timeline(dates([1,3,4,0,2,3,0]));
  assert.equal(c.total,13);
  assert.equal(c.current,2);
  assert.equal(c.best,3);
  assert.equal(c.start,'2026-02-01');
  assert.equal(c.end,'2026-02-03');
  assert.equal(timeline(dates([0,0,0])).current,0);
  assert.equal(timeline(dates([2,0])).current,1);
  assert.equal(timeline(dates([1,1,1])).current,3);
  assert.throws(()=>timeline(dates([1,0,1]).filter(d=>d.count)),/Calendar gap/);
});
test('language squares add to exactly 100',()=>{
  assert.deepEqual(shares({}),[]);
  assert.equal(shares({A:1,B:1,C:1}).reduce((a,b)=>a+b.pct,0),100);
  const rows=shares({A:900,B:30,C:20,D:20,E:10,F:10,G:10});
  assert.equal(rows.at(-1).name,'Other');
  assert.equal(rows.reduce((a,b)=>a+b.pct,0),100);
});
