'use strict';
const HarborArt = (() => {
  const C=TideCourse, aqua='#79f7dc', gold='#ffdc66', red='#ff684d', white='#fff8dc', deep='#082333';
  const tau=2*Math.PI;
  let g,cache;
  function rect(x,y,w,h,c,r=0){
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  function line(x,y,X,Y,c,w=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  function word(t,x,y,size,col,weight=700,align='center'){
    g.font=weight+' '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';
    g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y);
  }
  function local(p,fn){
    g.save();g.translate(p.x,p.y);g.rotate(p.angle||0);fn();g.restore();
  }
  function poly(points,c){
    g.beginPath();for(let a of points)g.lineTo(...a);g.closePath();g.fillStyle=c;g.fill();
  }
  function stripe(path,width,col,dash=[],from=0,to=1){
    g.strokeStyle=col;g.lineWidth=width;g.lineCap=dash.length?'butt':'round';g.setLineDash(dash);
    g.beginPath();
    for(const p of path.samples)if(p.d>=path.length*from&&p.d<=path.length*to)g.lineTo(p.x,p.y);
    g.stroke();g.setLineDash([]);
  }
  function cloud(x,y,k){
    dot(x+3,y+6,k+4,'#0f4849');dot(x-3,y,k,'#268160');dot(x-5,y-4,k*.86,'#4aab6c');
    for(let a=0;a<6;a++){
      let u=x+Math.cos(a*2.4)*k*.65,v=y+Math.sin(a*2.4)*k*.65;
      dot(u,v,k*.47,['#26765a','#52af71','#358c65'][a%3]);
    }
    dot(x-5,y-5,k*.39,'#72c377');
  }
  function isle(x,y,r){
    dot(x,y,r+19,'#248b92');dot(x,y,r+10,'#57bdb0');dot(x,y,r+6,'#ffe1a0');dot(x,y,r-7,'#60a66f');
    for(let i=0;i<8;i++)cloud(x+r*.62*Math.cos(i),y+r*.62*Math.sin(i),r*.28);
  }
  function yacht(x,y,angle,scale=1){
    local({x,y,angle},()=>{
      g.scale(scale,scale);
      poly([[12,0],[-46,-16],[-22,0],[-46,16]],'#79e1d657');
      poly([[21,2],[5,11],[-16,10],[-16,-5],[5,-6]],'#08425b');
      poly([[22,0],[7,8],[-16,7],[-16,-7],[7,-8]],white);
      rect(-11,-5,12,10,red,2);rect(2,-5,6,10,'#17415c',2);
    });
  }
  function scenery(){
    let seed=23071;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
    const bg=g.createLinearGradient(0,0,1200,610);
    bg.addColorStop(0,'#14888e');bg.addColorStop(.5,'#086678');bg.addColorStop(1,'#0a4d6a');
    rect(0,0,C.W,C.H,bg);
    for(let i=0;i<2200;i++){
      let x=rand()*1200,y=rand()*610;line(x,y,x+rand()*20+2,y-1,i%5?'#caffe718':'#062f4a28',1+rand()*2);
    }
    for(let a of [[36,18,79],[148,38,33],[258,595,82],[1064,620,104],[1142,40,71],[911,-27,51],[292,320,57],[929,299,43],[63,568,29]])isle(...a);
    for(let i=0;i<4;i++){
      rect(142+i*19,509+i*4,12,94,'#825e4d');
      for(let j=0;j<14;j++)rect(142+i*19,509+i*4+6*j,12,5,'#e4b071');
    }
    for(let t of [[348,88,-.2],[85,122,.85],[854,561,-.61],[850,239,1.2],[397,382,-.69,.72],[1032,71,2.9,.7],[35,431,1.6,.8]])yacht(...t);
    // Beacon tower and its cast shadow
    line(927,300,968,329,'#17353c88',20);dot(927,300,24,deep);dot(927,300,21,white);
    dot(927,300,15,red);dot(927,300,9,deep);dot(927,300,6,gold);
    for(let j=0;j<8;j++){
      let x=232+18*j;rect(x,203,15,44,'#1c3f54',2);rect(x,203,13,41,j%2?'#f7b950':'#f37953',2);
      for(let t=0;t<6;t++)rect(x+1,206+6*t,11,2,'#71282550');
    }
    g.save();g.translate(3,10);
    for(const r of C.lanes)stripe(r,83,'#092d42');
    g.restore();
    for(const [w,co,dash] of [[82,'#163746'],[76,white],[76,'#e95643',[13,13]],[66,'#273349'],[61,'#344358']]){
      for(const r of C.lanes)stripe(r,w,co,dash);
    }
    for(const r of C.lanes){
      stripe(r,44,'#303e52');stripe(r,1.7,'#b9c4bf77',[10,10]);
    }
    for(const a of [C.main[1],C.main[3]])stripe(a,60,'#344358',[],.24,.76);
    for(const a of [C.main[1],C.main[3]])stripe(a,1.7,'#b9c4bf77',[10,10],.24,.76);
    for(const p of C.pads)local(C.main[p.i].at(C.main[p.i].length*p.t,p.l),()=>{
      rect(-18,-10,36,20,'#127e7d',3);
      for(let i=-13;i<13;i+=10){line(i,-7,i+6,0,aqua,3);line(i,7,i+6,0,aqua,3)}
    });
    for(const c of C.cones)local(C.main[c.i].at(C.main[c.i].length*c.t,c.l),()=>{
      rect(-7,-10,16,22,deep,3);rect(-7,-11,13,21,red,2);
      for(let i=-10;i<8;i+=8)line(-5,i+4,4,i,white,2.5);
    });
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)rect(329+j*8,139+8*i,8,8,(i+j)%2?deep:white);
    rect(295,107,84,24,deep,5);word('START  /  0',337,119,13,white);
    for(let i=0;i<6;i++){
      const r=C.main[i];
      for(let t of [.13,.34,.62,.9]){
        if(i===0||i===1||i===3||C.cones.some(p=>p.i===i&&Math.abs(p.t-t)<.08))continue;
        local(r.at(r.length*t),()=>{line(-5,-6,3,0,'#dde8e588',2);line(3,0,-5,6,'#dde8e588',2)});
      }
    }
  }
  function car(p,ghost,v,flash,boost,side){
    local(p,()=>{
      g.rotate((side||0)*.15);
      if(ghost)g.globalAlpha=.58;
      if(boost&&!ghost){
        for(const y of [-6,6])poly([[-12,y-3],[-32-boost%9,y],[-12,y+3]],aqua);
      }
      const body=ghost?'#83efff':flash%8>4?'#ff7548':'#ffce4e';
      rect(-17,-7,37,20,'#060d2088',6);
      for(const x of [-13,7])for(const y of [-11,6])rect(x,y,8,5,'#07141e',2);
      rect(-17,-9,34,18,deep,5);rect(-16,-8,32,16,body,4);
      rect(-16,-2,32,4,white);rect(-8,-7,17,14,'#12233a',4);rect(-5,-6,8,12,body,2);
      rect(-17,-9,3,18,'#152436',1);
      for(let y of [-7,4]){rect(13,y,3,3,white);rect(-16,y,3,3,red)}
      if(!ghost){
        poly([[-5,-28],[5,-28],[0,-21]],gold);
        if(v>4.4)for(let y of [-11,11])line(-15,y,-31,y,'#fff1b2aa',1.5);
      }
    });
  }
  function sensors(s){
    for(let i=1;i<=5;i++){
      const paths=[C.main[i]];
      if(C.cuts[i]){
        const route=C.cuts[i],open=i===(s.lap===1?1:3);
        if(open)paths.push(route);
        stripe(route,56,open?'#3bb89a48':'#091d31a6',[],.18,.82);
        const x=i===1?643:592,y=i===1?171:418;
        if(!open){
          for(let t of [.23,.77])local(route.at(route.length*t),()=>{
            rect(-6,-28,12,56,red,2);
            for(let j=-26;j<23;j+=11)line(-5,j+5,5,j,white,3);
          });
          word(i===1?'A  /  CLOSED':'B  /  CLOSED',x,y,14,'#ffad94');
        }else{
          for(let t of [.23,.32,.68,.77])local(route.at(route.length*t),()=>{
            line(-5,0,4,8,aqua,3);line(4,8,-5,16,aqua,3);
          });
        }
        const label=i===1?'A':'B';
        rect(x-63,i===1?100:465,126,29,deep,6);
        word(label+(open?'  /  内线开放':'  /  仅走外线'),x,i===1?114:479,14,open?aqua:'#ffb6a4');
      }
      for(const path of paths){
        const p=path.at(path.length*C.gates[i]),next=s.gate===i-1;
        let color=next?gold:i<=s.gate?aqua:'#b6c8da';
        local(p,()=>{
          rect(-3,-22,6,44,next?'#ffe58980':'#bdffe92c');
          for(const y of [-25,25]){
            rect(-7,y-4,14,8,deep,2);rect(-5,y-3,10,6,color,2);
          }
        });
        dot(p.x,p.y,12,deep);dot(p.x,p.y,10,color);word(i,p.x,p.y,14,deep);
      }
    }
  }
  function render(ctx,s,ghost,mode){
    g=ctx;
    if(!cache){
      cache=document.createElement('canvas');cache.width=C.W;cache.height=C.H;
      g=cache.getContext('2d');scenery();g=ctx;
    }
    g.drawImage(cache,0,0);sensors(s);
    if(ghost&&!ghost.end)car(C.position(ghost),true,ghost.speed,0,0,ghost.side);
    car(C.position(s),false,s.speed,s.flash,s.boost,s.side);
    g.save();g.translate(927,300);g.rotate(.8+s.frame/82);
    poly([[4,0],[117,-21],[117,21]],'#ffed8936');g.restore();
    if(mode==='ready'){
      word('T W I N    /    T I D E',600,254,16,aqua);
      word('双 线 潮 汐',600,305,58,white,900);
      word('第一圈抢 A，第二圈切 B',600,352,21,white);
    }else if(mode==='pause'||s.end){
      rect(376,230,448,157,'#081e30f5',16);
      word(s.end?'两圈完赛':'已暂停',600,265,22,aqua);
      word(s.end?TwinTide.format(TwinTide.score(s)):'Ⅱ',600,310,48,white);
      word(s.end?'碰撞 '+s.hits+' 次   /   罚时 '+(s.penalty/60).toFixed(2)+' 秒   /   加速 '+s.pads+' 次':'按继续或 P 返回赛道',600,362,17,white);
    }else{
      word('L A P   0'+s.lap+'    /    0 2',600,252,16,aqua);
      word(TwinTide.format(TwinTide.score(s)),600,300,52,white,800);
      word(s.invalid?'本圈无效，过线重试':s.ttl?s.notice:'靠右走捷径  ·  外线有加速带',600,351,18,s.invalid?'#ffb395':white);
    }
  }
  return {render};
})();
