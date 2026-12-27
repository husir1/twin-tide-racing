'use strict';
const TwinTide = ((C)=>{
  const K={left:1,right:2,gas:4,brake:8};
  const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
  const name=['发车直道','北侧栈桥','灯塔弯','南侧栈桥','船坞弯','港口回环'];
  function create(){
    return {i:0,d:0,lane:0,side:0,speed:0,frame:0,lap:1,attempt:1,lapStart:0,
      choices:{},gate:0,invalid:false,penalty:0,flash:0,boost:0,bumps:0,used:{},
      end:false,paused:false,notice:'',ttl:0,splits:[],laps:[],forks:[],hits:0,pads:0};
  }
  function say(s,msg){s.notice=msg;s.ttl=93}
  function crash(s,rail){
    if(s.flash)return;
    s.boost=0;s.speed*=rail?.50:.35;s.flash=28;s.hits++;
    s.penalty+=rail?36:60;
    say(s,rail?'擦碰护栏  +0.60 s':'撞上路障  +1.00 s');
  }
  function openFork(s){return s.lap===1?1:3}
  function split(s,i){
    if(s.choices[i]!==undefined)return;
    const inner=s.lane>=4;
    s.choices[i]=openFork(s)===i&&inner;
    s.forks.push({lap:s.lap,attempt:s.attempt,gate:i,short:s.choices[i],frame:s.frame});
    say(s,s.choices[i]?'成功切入内线':openFork(s)===i?'外线 · 靠外压过加速带':'潮门封闭 · 已导向外线');
  }
  function gate(s,i){
    if(s.invalid||i<=s.gate)return;
    if(s.gate+1!==i||Math.abs(s.lane)>22){
      s.invalid=true;say(s,'漏门 · 本圈无效，过线后重跑');return;
    }
    s.gate=i;s.splits.push({lap:s.lap,attempt:s.attempt,id:i,t:s.frame+s.penalty});
    say(s,'计时门  '+i+' / 5   ·   '+format(s.frame+s.penalty));
  }
  function finish(s){
    if(!s.invalid&&s.gate===5){
      s.laps.push(s.frame+s.penalty-s.lapStart);
      if(s.lap===2){s.end=true;s.d=0;s.i=0;s.speed=0;return}
      s.lap=2;say(s,'第二圈 · 南侧捷径开放');
    }else say(s,'无效圈 · 重新依次通过五门');
    s.attempt++;s.choices={};s.used={};s.gate=0;s.invalid=false;
    s.lapStart=s.frame+s.penalty;s.i=0;
  }
  // Test the swept interval, including its far end. Each pad or cone is
  // consumed at most once per attempt, even when reversing and returning.
  function sweep(s,from,to,path){
    const crosses=t=>from<t*path.length&&to>=t*path.length;
    if(s.i&&crosses(C.gates[s.i]))gate(s,s.i);
    if(s.choices[s.i])return;
    for(const p of C.pads){
      if(p.i!==s.i||s.used['p'+p.i]||!crosses(p.t)||Math.abs(s.lane-p.l)>10)continue;
      s.used['p'+p.i]=1;s.boost=64;s.pads++;say(s,'加速带 · 推力 1.07 s');
    }
    for(const c of C.cones){
      const key='c'+c.i+'-'+c.t;
      if(c.i!==s.i||s.used[key]||!crosses(c.t)||Math.abs(s.lane-c.l)>10)continue;
      s.used[key]=1;crash(s,false);
    }
  }
  function advance(s,ds){
    if(s.end||s.paused)return;
    if(ds<0){
      s.d+=ds;
      while(s.d<0&&s.i>0){s.i--;s.d+=C.resolve(s.i,s.choices).length}
      // A reverse crossing cannot rewind a lap, reset a gate, or fake a finish.
      s.d=Math.max(-90,s.d);return;
    }
    while(ds>0&&!s.end){
      const p=C.resolve(s.i,s.choices),step=Math.min(ds,p.length-s.d);
      sweep(s,s.d,s.d+step,p);
      s.d+=step; ds-=step;
      if(s.d<p.length-1e-8)break;
      s.d=0;
      if(s.i===5)finish(s);
      else {s.i++;if(C.cuts[s.i])split(s,s.i)}
    }
  }
  function tick(s,input){
    if(s.end||s.paused)return;
    s.frame++;
    if(s.ttl)s.ttl--;if(s.flash)s.flash--;if(s.boost)s.boost--;
    const turn=Number(!!(input&2))-Number(!!(input&1));
    let v=s.speed;
    if(input&8)v-=v>0?.155:.041;
    else if(input&4)v+=v<0?.135:s.boost?.135:.065;
    else v=Math.sign(v)*Math.max(0,Math.abs(v)-.046);
    if(!s.boost&&v>4.25)v=Math.max(4.25,v-.11);
    v=limit(v,-1.45,s.boost?5.8:Math.max(4.25,s.speed));
    const curve=C.position(s).curve;
    const drift=limit(curve*v*v,-.53,.53);
    const assist=turn?0:s.lane*.004*Math.min(1,Math.abs(v));
    s.side=.77*s.side+turn*.255*limit(Math.abs(v)*.6,0,1)-drift*.205-assist;
    s.lane+=s.side;
    if(Math.abs(s.lane)>26){
      s.lane=Math.sign(s.lane)*23.8;s.side*=-.38;s.speed=v;
      crash(s,true);v=s.speed;
    }
    // A path inside the turn is shorter. Limit the effect near a hairpin.
    s.speed=v;
    advance(s,v/limit(1-s.lane*curve,.82,1.18));
  }
  function format(frames){
    const cs=Math.floor(frames*100/60+1e-6);
    return String(Math.floor(cs/6000)).padStart(2,'0')+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0');
  }
  const score=s=>s.frame+s.penalty;
  function replay(inputs){
    const s=create();for(const k of inputs){tick(s,k);if(s.end)break}return s;
  }
  function best(old,s,keys){
    if(!s.end||s.frame!==keys.length||old&&old.time<=score(s))return old;
    return {version:1,time:score(s),keys:keys.slice()};
  }
  function unpack(raw){
    try{
      const v=JSON.parse(raw);
      if(v?.version!==1||!Array.isArray(v.keys)||!v.keys.length||v.keys.length>108000||
         !v.keys.every(n=>Number.isInteger(n)&&n>=0&&n<=15))return null;
      const s=replay(v.keys);
      return s.end&&s.frame===v.keys.length&&score(s)===v.time?v:null;
    }catch{return null}
  }
  return {K,name,create,tick,advance,score,format,best,unpack,replay,openFork};
})(typeof module!=='undefined'?require('./course.js'):TideCourse);
if(typeof module!=='undefined')module.exports=TwinTide;
