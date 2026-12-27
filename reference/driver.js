'use strict';
(()=>{
 const T=TwinTide,el=id=>document.getElementById(id),ctx=el('track').getContext('2d');
 const code={ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,ArrowUp:4,KeyW:4,ArrowDown:8,KeyS:8};
 const store='arcmint.twin-tide.1',keys=new Map(),pointers=new Map();
 let record=null,local=true,game,ghost,recording,mode,last=0,lag=0,latest='';
 try{record=T.unpack(localStorage.getItem(store))}catch{local=false}
 function buttonMask(){
   let value=0;for(let v of keys.values())value|=v;for(let v of pointers.values())value|=v;
   return value;
 }
 function indicators(){
   const m=buttonMask();
   for(let b of document.querySelectorAll('[data-key]'))b.classList.toggle('active',!!(m&Number(b.dataset.key)));
 }
 function release(){keys.clear();pointers.clear();indicators()}
 function restart(){
   release();game=T.create();ghost=record?T.create():null;recording=[];latest='';
   mode='ready';lag=0;last=performance.now();draw();
 }
 function pause(){
   if(game.end||mode==='ready')return;
   game.paused=!game.paused;mode=game.paused?'pause':'race';release();last=performance.now();lag=0;draw();
 }
 function focusLost(){release();if(mode==='race')pause()}
 function go(){
   if(mode==='ready'&&(buttonMask()&4)){mode='race';last=performance.now();lag=0}
   indicators();
 }
 function finish(){
   const improved=T.best(record,game,recording);
   latest=record===improved?'完赛':'新纪录';
   if(T.score(game)<1260&&!game.hits)latest+=' · 金标';
   if(record!==improved){
     record=improved;
     try{if(record.keys.length<=108000)localStorage.setItem(store,JSON.stringify(record));else local=false}
     catch{local=false}
   }
   release();mode='end';
 }
 function draw(){
   HarborArt.render(ctx,game,ghost,mode);
   el('pause').disabled=game.end||mode==='ready';
   el('pause').textContent=game.paused?'继续 P':'暂停 P';
   el('clear').disabled=!record;
   el('lap').textContent=game.lap+' / '+game.laps.length;
   el('gates').textContent=game.invalid?'无效圈':game.gate+' / 5';
   el('sector').textContent=game.end?'终点':T.name[game.i]+(game.choices[game.i]?' · 内':'');
   el('lapTime').textContent=T.format(T.score(game)-game.lapStart);
   el('boost').textContent=(game.boost?'» ':'')+Math.round(game.speed*41)+' km/h';
   el('boost').classList.toggle('hot',game.boost>0);
   el('best').textContent=record?T.format(record.time):'--:--.--';
   el('tip').textContent=game.end?latest+' · 按 R 重跑':mode==='ready'?'按住 ↑ 或油门发车 · 靠右切入 A 线':
     game.paused?'已暂停 · 点继续或按 P':game.invalid?'漏门 · 过线重新跑本圈':game.ttl?game.notice:
     '第 '+game.lap+' 圈 · '+(game.lap===1?'A':'B')+' 线开放';
   el('summary').textContent=(game.end?'圈速 '+game.laps.map(T.format).join(' / '):mode==='ready'?
     (ghost?'浅蓝影车已就绪':'顺时针过 5 门 · 两圈计时'):(game.laps.length?'首圈 '+T.format(game.laps[0])+'  ·  ':'')+
     '罚时 '+(game.penalty/60).toFixed(2)+' s'+(game.boost?'   推力 '+(game.boost/60).toFixed(1)+' s':''))+(local?'':' · 仅本页保存');
 }
 function step(){
   const k=buttonMask();recording.push(k);T.tick(game,k);
   if(ghost&&record&&game.frame<=record.keys.length)T.tick(ghost,record.keys[game.frame-1]);
   if(game.end)finish();
 }
 function frame(t){
   if(mode==='race'){
     lag+=Math.min(200,Math.max(0,t-last));last=t;
     while(lag>=1000/60&&mode==='race'){step();lag-=1000/60}
     draw();
   }
   requestAnimationFrame(frame);
 }
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.code==='KeyP'||e.code==='KeyR'){if(!e.repeat)e.code==='KeyP'?pause():restart();return}
   if(code[e.code]){e.preventDefault();if(!e.repeat){keys.set(e.code,code[e.code]);go()}}
 });
 document.addEventListener('keyup',e=>{keys.delete(e.code);indicators()});
 for(const b of document.querySelectorAll('[data-key]')){
   b.addEventListener('pointerdown',e=>{
     e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,Number(b.dataset.key));go();
   });
   for(const ev of ['pointerup','pointercancel','lostpointercapture']){
     b.addEventListener(ev,e=>{pointers.delete(e.pointerId);indicators()});
   }
   b.addEventListener('contextmenu',e=>e.preventDefault());
 }
 el('pause').onclick=pause;el('retry').onclick=restart;
 el('clear').onclick=()=>{
   record=null;ghost=null;
   try{localStorage.removeItem(store)}catch{local=false}
   if(game.end)latest='已清除纪录';draw();
 };
 window.addEventListener('blur',focusLost);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)focusLost()});
 restart();requestAnimationFrame(frame);
})();
