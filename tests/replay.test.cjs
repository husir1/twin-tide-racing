'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('../reference/race.js'),C=require('../reference/course.js');
const fs=require('node:fs'),path=require('node:path');
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'gold.json'),'utf8'));
const tape=data.runs.flatMap(([n,k])=>Array(n).fill(k));
const step=(s,key,n)=>{for(let j=0;j<n;j++)T.tick(s,key)};
const times=[106,237,365,460,526,636,750,868,976,1042];
test('T01 two valid laps in order, only second finish ends race',()=>{
 const s=T.create();let at=-1;
 for(const key of tape){
   if(s.lap===2&&at===-1){at=s.frame;assert(!s.end);assert.equal(s.laps.length,1)}
   T.tick(s,key);
 }
 assert(s.end);assert.equal(s.frame,1070);assert.equal(s.laps.length,2);
 assert.equal(s.laps[0],at);assert.equal(s.laps.reduce((a,b)=>a+b),T.score(s));
 assert.deepEqual(s.splits.map(p=>p.id),[1,2,3,4,5,1,2,3,4,5]);
 assert.deepEqual(s.splits.map(p=>p.t),times);
 assert.equal(T.format(T.score(s)),'00:17.83');
 console.log('T01 finish',s.frame,'laps',s.laps,'gate ticks',s.splits.map(x=>x.t).join(','));
});
test('T02 missing a gate voids the lap, recovery keeps elapsed time',()=>{
 const s=T.create();s.i=1;s.lane=23;s.frame=241;T.advance(s,C.main[1].length*.52);
 assert(s.invalid);s.lane=0;T.advance(s,C.main.slice(1).reduce((n,r)=>n+r.length,0)-s.d+1);
 assert.equal(s.laps.length,0);assert.equal(s.attempt,2);assert.equal(s.gate,0);assert(!s.invalid);
 assert.equal(T.score(s),241);step(s,4,2000);assert(s.end);assert.equal(s.laps.length,2);
});
test('T03 replay best from persisted inputs, compare all gates and finish ticks',()=>{
 const winner=T.replay(tape),v=T.best(null,winner,tape),saved=T.unpack(JSON.stringify(v));
 assert(saved);const ghost=T.replay(saved.keys);assert.deepEqual(ghost.splits,winner.splits);
 assert.equal(ghost.frame-winner.frame,0);assert.equal(ghost.hits,0);
 assert.deepEqual(ghost.forks.map(f=>f.short),[true,false,false,true]);
 const slower=T.replay(Array(1500).fill(4));assert(slower.end);
 assert.equal(T.best(saved,slower,Array(slower.frame).fill(4)),saved);
 assert.equal(T.best(saved,T.create(),[]),saved);
 assert.equal(T.unpack('{"version":1,"keys":[1,22]}'),null);
 assert.equal(T.unpack('{'),null);
 console.log('T03 delta',ghost.frame-winner.frame,'pads',ghost.pads,'hits',ghost.hits);
});
test('T04 reverse crossing or oscillating across finish never counts',()=>{
 const s=T.create();step(s,8,40);assert(s.d<0);
 step(s,4,52);assert(s.d>0);assert.equal(s.laps.length,0);
 const b=T.create();b.i=5;b.d=C.main[5].length-1;b.gate=5;
 T.advance(b,2);assert.equal(b.laps.length,1);T.advance(b,-5);T.advance(b,6);
 assert.equal(b.laps.length,1);assert.equal(b.gate,0);assert.equal(b.attempt,2);
});
test('T05 swept timing gate hit once at speed, repeat crossing ignored',()=>{
 const s=T.create();s.i=1;s.d=C.main[1].length*.5-1;s.speed=5.6;s.boost=14;
 T.tick(s,4);assert.equal(s.gate,1);T.advance(s,-7);T.advance(s,12);
 assert.equal(s.splits.length,1);
 const bad=T.create();bad.i=2;T.advance(bad,C.main[2].length*.5);assert(bad.invalid);
});
test('T06 rail and hazard slow the car, cancel boost and add distinct penalties',()=>{
 const s=T.create();Object.assign(s,{lane:25.9,side:1,boost:12,speed:4});
 T.tick(s,6);assert(s.speed<2.3);assert.equal(s.boost,0);assert.equal(s.penalty,36);
 const b=T.create();Object.assign(b,{i:2,d:C.main[2].length*.25-1,lane:-11,speed:4,boost:8});
 T.tick(b,4);assert(b.speed<2);assert.equal(b.boost,0);assert.equal(b.penalty,60);
});
test('T07 boost expires at 64 ticks, same pad is not farmable in reverse',()=>{
 const s=T.create();Object.assign(s,{i:1,d:C.main[1].length*.46-1,lane:-12});
 T.advance(s,2);assert.equal(s.boost,64);T.advance(s,-5);T.advance(s,6);
 assert.equal(s.pads,1);step(s,0,63);assert.equal(s.boost,1);T.tick(s,0);assert.equal(s.boost,0);
});
test('T08 pause freezes 120 ticks, new run clears penalties and tape stays independent',()=>{
 const s=T.create();step(s,4,400);s.paused=true;const before=JSON.stringify(s);
 step(s,6,120);assert.equal(JSON.stringify(s),before);s.paused=false;
 T.tick(s,4);assert.equal(s.frame,401);const fresh=T.create();assert.equal(fresh.penalty,0);
 assert.equal(fresh.frame,0);assert.equal(fresh.splits.length,0);
});
test('T09 short lines depend on both lap and lane, locked route cannot be forced',()=>{
 for(const lap of [1,2])for(const i of [1,3])for(const lane of [3,4,12]){
   const s=T.create();Object.assign(s,{lap,i:i-1,d:C.main[i-1].length-1,lane});
   T.advance(s,2);assert.equal(s.choices[i],lane>=4&&i===(lap===1?1:3));
   assert(C.cuts[i].length<C.main[i].length);
   T.advance(s,-4);s.lane=-15;T.advance(s,6);assert.equal(s.forks.length,1);
 }
});
test('T10 arc distance, endpoint continuity and full throttle baseline',()=>{
 for(const road of C.lanes){
  assert(road.samples.every((p,i,a)=>!i||p.d>a[i-1].d));
  const i=C.main.indexOf(road);
  if(i!==-1){const p=road.at(road.length),n=C.main[(i+1)%6].at(0);assert(Math.hypot(p.x-n.x,p.y-n.y)<.001)}
 }
 const b=T.replay(Array(1800).fill(4));assert.equal(b.laps.length,2);
 assert.equal(b.hits,4);assert.equal(T.format(T.score(b)),'00:25.58');
 const flat=T.create(),bend=T.create();flat.speed=4;bend.speed=4;
 T.tick(flat,4);T.tick(bend,8);assert(bend.speed<flat.speed);
 console.log('T10 baseline',T.format(T.score(b)),'frame',b.frame,'hits',b.hits);
});
