'use strict';
const TideCourse = (() => {
  // Convert cubic paths into cumulative distances. Both roads at a fork
  // share their endpoints and tangents, not their length or curvature.
  function road(id, x, y, ...curves) {
    const samples=[{x,y,d:0}];
    for(const [a,b,c,e,u,v] of curves){
      for(let i=1;i<=160;i++){
        const t=i/160,r=1-t;
        const X=r*r*r*x+3*r*r*t*a+3*r*t*t*c+t*t*t*u;
        const Y=r*r*r*y+3*r*r*t*b+3*r*t*t*e+t*t*t*v;
        const last=samples.at(-1);
        samples.push({x:X,y:Y,d:last.d+Math.hypot(X-last.x,Y-last.y)});
      }
      x=u; y=v;
    }
    const length=samples.at(-1).d;
    function xy(d){
      let i=0,j=samples.length-1;
      d=Math.min(length,Math.max(0,d));
      while(j-i>1){let k=(i+j)>>1;if(samples[k].d>d)j=k;else i=k}
      const a=samples[i],b=samples[j],t=(d-a.d)/(b.d-a.d);
      return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
    }
    function heading(d){
      const l=xy(d-4),h=xy(d+4);
      return Math.atan2(h.y-l.y,h.x-l.x);
    }
    function at(d,lane=0){
      const p=xy(d),angle=heading(d),q=heading(d+9)-heading(d-9);
      const curve=Math.atan2(Math.sin(q),Math.cos(q))/18;
      return {x:p.x-lane*Math.sin(angle),y:p.y+lane*Math.cos(angle),angle,curve};
    }
    return {id,samples,length,at};
  }
  const launch=road('START',338,171,[382,171,420,171,465,171]);
  const north=road('A',465,171,[548,171,536,62,643,62],[756,62,743,171,832,171]);
  const northCut=road('A+',465,171,[588,171,709,171,832,171]);
  const cape=road('CAPE',832,171,[933,171,1019,90,1081,168],[1164,272,1088,446,960,446],[897,446,867,418,792,418]);
  const south=road('B',792,418,[704,418,726,542,592,542],[470,542,482,418,392,418]);
  const southCut=road('B+',792,418,[655,418,540,418,392,418]);
  const dock=road('DOCK',392,418,[298,418,282,520,181,477],[79,434,41,318,104,232]);
  const west=road('WEST',104,232,[184,122,235,171,338,171]);
  const main=[launch,north,cape,south,dock,west],cuts={1:northCut,3:southCut};
  const lanes=[...main,northCut,southCut];
  const gates=[0,.50,.48,.50,.50,.40];
  const pads=[{i:1,t:.46,l:-12},{i:2,t:.72,l:11},{i:3,t:.46,l:-12},{i:4,t:.64,l:9}];
  const cones=[{i:2,t:.25,l:-11},{i:2,t:.86,l:13},{i:4,t:.27,l:11},{i:5,t:.66,l:-12}];
  const resolve=(i,choices)=>choices[i]?cuts[i]:main[i];
  function position(s){
    if(s.d<0)return west.at(west.length+s.d,s.lane);
    const path=resolve(s.i,s.choices);
    return path.at(s.d,s.lane);
  }
  return {main,cuts,lanes,gates,pads,cones,resolve,position,W:1200,H:610};
})();
if(typeof module!=='undefined')module.exports=TideCourse;
