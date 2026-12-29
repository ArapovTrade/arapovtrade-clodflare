import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source = readFileSync(new URL('../src/app/article-trainers/forex-sessions/forex-sessions.model.ts', import.meta.url), 'utf8');
const exports = {};
new Function('exports', ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {sessionTimes,validDate,SESSIONS,dateInZone}=exports;
test('winter and summer UTC session hours, including Sydney previous day', () => {
  const cases=[
    ['2026-12-30','UTC',['29.12 20:00–05:00','00:00–09:00','08:00–17:00','13:00–22:00'],'13:00–17:00'],
    ['2026-12-30','Europe/Kyiv',['29.12 22:00–07:00','02:00–11:00','10:00–19:00','15:00–31.12 00:00'],'15:00–19:00'],
    ['2027-07-01','UTC',['30.06 21:00–06:00','00:00–09:00','07:00–16:00','12:00–21:00'],'12:00–16:00']
  ];
  for (const [date,zone,rows,overlap] of cases) {
    const result=sessionTimes(date,zone);
    assert.deepEqual(result.rows.map(r=>r.text),rows);
    assert.equal(result.overlap.text,overlap);
  }
});
test('US and UK daylight rules diverge in March and between October and November',()=>{
  for(const date of ['2027-03-17','2027-11-03']) {
    const result=sessionTimes(date,'America/New_York');
    assert.deepEqual(result.rows.map(r=>r.text.slice(-11)),['16:00–01:00','20:00–05:00','04:00–13:00','08:00–17:00']);
    assert.equal(result.overlap.text,'08:00–13:00');
  }
});
test('date validation, leap days, weekends and half-hour zones',()=>{
  assert.equal(sessionTimes('','UTC'),null);
  assert.equal(sessionTimes('2027-02-29','UTC'),null);
  assert(validDate('2028-02-29'));
  assert(!validDate('2028-13-01'));
  assert(!validDate('2101-01-01'));
  assert.equal(sessionTimes('2027-01-02','UTC').weekday,false);
  assert.equal(sessionTimes('2027-07-01','Asia/Kolkata').rows[1].text,'05:30–14:30');
  assert.equal(dateInZone(Date.UTC(2026,11,30,23,30),'Europe/Kyiv'),'2026-12-31');
});
test('all daylight changes 2026–2028 retain nine hour session windows and 4-5 hour overlap',()=>{
  for(let t=Date.UTC(2026,0,1);t<Date.UTC(2029,0,1);t+=86400000){
    const date=new Date(t).toISOString().slice(0,10);
    const r=sessionTimes(date,'UTC');
    for(const row of r.rows) assert.equal((row.end-row.start)/3600000,9);
    assert.ok([4,5].includes((r.overlap.end-r.overlap.start)/3600000));
  }
});
