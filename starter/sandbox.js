'use strict';
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
const held=new Set();
addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){e.preventDefault();held.add(e.key)}});
addEventListener('keyup',e=>held.delete(e.key));
addEventListener('blur',()=>held.clear());
for(const b of document.querySelectorAll('button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.k)};
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=()=>held.delete(b.dataset.k);
}
let x=338,y=171;
function paint(){
  g.fillStyle='#136e7a';g.fillRect(0,0,1200,610);
  g.lineCap='round';
  for(const path of TideCourse.lanes){
    g.strokeStyle=path.id.endsWith('+')?'#3f6471':'#304253';
    g.lineWidth=62;g.beginPath();
    for(const p of path.samples)g.lineTo(p.x,p.y);
    g.stroke();
  }
  g.fillStyle='#ffdc66';g.fillRect(x-15,y-8,30,16);
}
function frame(){
  // Input preview only. Replace with fixed-step dynamics and road sampling.
  x=Math.min(450,Math.max(300,x+held.has('ArrowUp')-held.has('ArrowDown')));
  y=Math.min(195,Math.max(147,y+held.has('ArrowRight')-held.has('ArrowLeft')));
  document.getElementById('readout').textContent='输入  '+([...held].join(' + ')||'待机')+'　坐标  '+x+' / '+y;
  paint();requestAnimationFrame(frame);
}
frame();
