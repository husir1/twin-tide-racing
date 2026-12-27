// Produce a reproducible control tape with an explicit lane-following policy.
// Run separately to regenerate the test fixture. The tests only read gold.json.
const T=require('../reference/race.js'),C=require('../reference/course.js');
const s=T.create(),runs=[];
while(!s.end&&s.frame<2500){
 const d=s.d/C.resolve(s.i,s.choices).length;
 let target=[8,0,d<.42?8:d<.77?7:-6,0,d<.43?-8:10,6][s.i];
 if(s.i===2&&d>.90&&s.lap===2)target=9;
 if(s.i===1&&s.lap===2||s.i===3&&s.lap===1)target=-9;
 const predict=s.lane+s.side*3;
 const mask=4+(predict>target+1?1:predict<target-1?2:0);
 if(runs.at(-1)?.[1]===mask)runs.at(-1)[0]++;
 else runs.push([1,mask]);
 T.tick(s,mask);
}
if(!s.end)throw Error('Route not completed');
require('node:fs').writeFileSync(require('node:path').join(__dirname,'gold.json'),JSON.stringify({runs})+'\n');
