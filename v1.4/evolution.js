"use strict";(function evolutionModule(E){
 const NATURAL=["white","grey","black"],ALL=[...NATURAL,"algernon"],METHODS=["legacy","mutation","neuron"],METHOD_LABELS={legacy:"Weight crossover",mutation:"Mutation only",neuron:"Whole-neuron crossover",lab:"Laboratory selection"};
 function assignMethods(seed){let methods=E.shuffle(METHODS.slice(),E.rng((seed^0xA853D219)>>>0));return Object.fromEntries(NATURAL.map((l,i)=>[l,methods[i]]))}
 function methodFor(s,lineage){return lineage==="algernon"?"lab":s.methods[lineage]}
 function methodLabel(method){return METHOD_LABELS[method]||"Unknown"}
 const rank=(w,a,b)=>Number(b.solved)-Number(a.solved)||E.fitness(w,b)-E.fitness(w,a)||a.id-b.id;
 function competence(w,group){let a=group.map(m=>({m,goal:Number(m.solved),progress:E.progress(w,m),cheese:m.cheeses.size,steps:Math.max(1,m.step),dominates:0,dominated:0,fast:Infinity}));for(let x of a)for(let y of a){if(x===y||x.goal<y.goal||x.progress+.005<y.progress||x.cheese<y.cheese||x.steps>y.steps)continue;if(x.goal>y.goal||x.progress>y.progress+.005||x.cheese>y.cheese||x.steps<y.steps*.98){x.dominates++;y.dominated++;y.fast=Math.min(y.fast,x.steps)}}for(let x of a){let suppression=x.dominated?Math.max(.02,Math.pow(Math.max(1,x.steps/x.fast),-.75)/(1+Math.max(0,x.dominated-1)*.18)):1;x.m.breedingWeight=Math.min(2.25,Math.max(.02,suppression*(1+Math.min(1.25,Math.log2(1+x.dominates)*.22))))}}
 const select=(pool,r)=>{let weights=pool.map((m,i)=>(pool.length-i)*(m.breedingWeight||1)),x=r()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){x-=weights[i];if(x<0)return pool[i]}return pool[0]};
 function natural(w,mice,count,r,stagnation,method="legacy"){let result=[];for(let lineage of NATURAL){let breeding=typeof method==="string"?method:method[lineage];if(!METHODS.includes(breeding))throw Error("Invalid breeding method for "+lineage);let a=mice.filter(m=>m.lineage===lineage).sort((a,b)=>rank(w,a,b)),pool=a.slice(0,Math.max(1,Math.ceil(count*.22))),elite=Math.min(2,Math.max(1,Math.round(count*.04))),imm=count>=8?Math.max(1,Math.round(count*.05)):0,rate=Math.min(.12,.028+Math.max(0,(stagnation[lineage]||0)-3)*.006);if(!pool.length)throw Error("Missing lineage "+lineage);competence(w,a);for(let i=0;i<count;i++){let g,p=[];if(i<elite){g=a[i].g.slice();p=[a[i].id]}else if(i<elite+imm)g=E.randomGenome(r);else{let x=select(pool,r),y=breeding==="mutation"?x:select(pool,r);g=E.breed(x.g,y.g,r,rate,breeding);p=breeding==="mutation"?[x.id]:[x.id,y.id]}result.push({lineage,g,parentIds:p})}}return result}
 function emptyBank(){return {first:{},fastest:{},best:{},lineage:{},bestLineage:{},algernon:{},recent:[],successful:[]}}
 function entry(w,m,ctx){return {key:[ctx.maze,ctx.revision,ctx.run,m.id].join(":"),maze:ctx.maze,revision:ctx.revision,run:ctx.run,generation:ctx.generation,id:m.id,lineage:m.lineage,solved:m.solved,step:m.step,progress:E.progress(w,m),fitness:E.fitness(w,m),genome:Array.from(m.g),trail:m.trail.slice(),meta:m.lineage==="algernon"?m.meta:null}}
 function compare(a,b){return Number(b.solved)-Number(a.solved)||(a.solved&&b.solved?a.step-b.step:b.progress-a.progress)||b.fitness-a.fitness||a.id-b.id}
 function best(old,e){return !old||compare(e,old)<0?e:old}
 function archive(bank,w,m,ctx){let e=entry(w,m,ctx),k=String(ctx.maze),v=k+":"+ctx.revision;bank.best[v]=best(bank.best[v],e);bank.bestLineage??={};let lk=v+":"+m.lineage;bank.bestLineage[lk]=best(bank.bestLineage[lk],e);if(m.lineage==="algernon")bank.algernon[v]=best(bank.algernon[v],e);if(m.solved){if(!bank.first[k])bank.first[k]=e;bank.fastest[v]=best(bank.fastest[v],e);let l=v+":"+m.lineage;bank.lineage[l]=best(bank.lineage[l],e);let group=bank.recent.filter(a=>a.maze===e.maze&&a.lineage===e.lineage&&a.key!==e.key);if(group.length>=2){let remove=group[0].key;bank.recent=bank.recent.filter(a=>a.key!==remove)}bank.recent=bank.recent.filter(a=>a.key!==e.key);bank.recent.push(e);bank.recent=bank.recent.slice(-24);if(e.lineage==="algernon"){bank.successful=bank.successful.filter(a=>a.key!==e.key);bank.successful.push(e);bank.successful=bank.successful.slice(-16)}}return e}
 function archiveGeneration(bank,w,mice,ctx){for(let lineage of ALL){let a=mice.filter(m=>m.lineage===lineage);if(!a.length)continue;let byProgress=a.slice().sort((a,b)=>Number(b.solved)-Number(a.solved)||E.progress(w,b)-E.progress(w,a)||E.fitness(w,b)-E.fitness(w,a));archive(bank,w,byProgress[0],ctx);for(let m of a.filter(m=>m.solved))archive(bank,w,m,ctx)}}
 function sources(bank,ctx){let current=ctx.maze+":"+ctx.revision,map=new Map();for(let a of [bank.best[current],bank.fastest[current],bank.algernon[current],...Object.values(bank.first),...Object.values(bank.fastest),...Object.values(bank.best),...Object.values(bank.lineage),...Object.values(bank.bestLineage||{}),...Object.values(bank.algernon),...bank.recent,...bank.successful])if(a&&!map.has(a.key))map.set(a.key,a);let all=[...map.values()];let local=all.filter(a=>a.maze===ctx.maze&&a.revision===ctx.revision).sort(compare),past=all.filter(a=>a.maze!==ctx.maze||a.revision!==ctx.revision).sort(compare);return [...local,...past]}
 function lab(bank,ctx,r,layouts,currentWorld,firstRun=false){
 let src=sources(bank,ctx);if(!src.length)return null;let local=src.filter(a=>a.maze===ctx.maze&&a.revision===ctx.revision),past=src.filter(a=>a.maze!==ctx.maze||a.revision!==ctx.revision),bases=[local[0],past[0],local.find(a=>a.lineage==="algernon"&&a.solved),past.find(a=>a.lineage==="algernon"&&a.solved),...src].filter(Boolean),unique=[...new Map(bases.map(a=>[a.key,a])).values()],candidates=[];
 function make(i){let a=i<4?unique[i%unique.length]:i%3===0&&past.length?past[Math.floor(r()*Math.min(8,past.length))]:unique[Math.floor(r()*Math.min(8,unique.length))];let g=E.genome(a.genome),parents=[a],mode="elite clone",mutations=0,grafts=0;if(i>=4&&i<12){mode="mutation";mutations=E.mutate(g,r,.0055,.16)}else if(i>=12){let donor=src.filter(x=>x.key!==a.key);if(donor.length){let b=donor[Math.floor(r()*Math.min(12,donor.length))];E.graft(g,E.genome(b.genome),Math.floor(r()*E.HIDDEN),Math.floor(r()*E.HIDDEN));parents.push(b);grafts=1;mode="neuron graft"}mutations=E.mutate(g,r,.0035,.16)}return {g,parents,mode,mutations,grafts,results:[]}}
 for(let i=0;i<16;i++)candidates.push(make(i));let trials=[];
 for(let seed of [405,912])trials.push({name:"Training "+seed,w:E.world(E.generate(E.rng(seed),"easy",true)),weight:1});
 let previous=Object.entries(layouts).filter(([k])=>!k.startsWith(ctx.maze+":"));let distinct=new Map(previous.map(([k,m])=>[k.split(":")[0],[k,m]]));let pastLayouts=[...distinct.values()];for(let p of [...new Map([pastLayouts[0],pastLayouts.at(-1)].filter(Boolean).map(a=>[a[0],a])).values()]){try{trials.push({name:"Previous maze "+p[0],w:E.world(E.decode(p[1])),weight:1.5})}catch{}}
 if(!firstRun)trials.push({name:"Current maze (previously attempted)",w:currentWorld,weight:2});
 return {candidates,trials,ci:0,ti:0,mouse:null,done:false,total:candidates.length*trials.length,completed:0,winner:null}
 }
 function labStep(l,steps=32){
  if(!l||l.done)return true;
  for(let i=0;i<steps&&!l.done;i++){
   let c=l.candidates[l.ci],t=l.trials[l.ti];
   if(!l.mouse)l.mouse=E.mouse(t.w,c.g,0,"algernon");
   let m=l.mouse;E.tickMouse(t.w,m,{limit:Math.min(t.w.maxSteps,Math.max(100,Math.min(360,t.w.shortest*2+30)))});
   if(m.alive)continue;
   let p=E.progress(t.w,m);c.results.push({name:t.name,progress:p,solved:m.solved,steps:m.step,reason:m.reason,score:(p+(m.solved?1+t.w.shortest/Math.max(m.step,t.w.shortest):0)-Math.min(.3,m.wallHits*.005)-(m.reason==="danger"?.1:0))*t.weight,weight:t.weight});
   l.completed++;l.mouse=null;l.ti++;
   if(l.ti===l.trials.length){
    l.ti=0;l.ci++;
    if(l.ci===l.candidates.length){
     for(let a of l.candidates)a.score=a.results.reduce((s,x)=>s+x.score,0)/a.results.reduce((s,x)=>s+x.weight,0);
     l.winner=l.candidates.reduce((a,b)=>b.score>a.score+1e-9?b:a);l.done=true;
    }
   }
  }
  return l.done;
 }
 Object.assign(E,{NATURAL,ALL,METHODS,assignMethods,methodFor,methodLabel,rank,natural,emptyBank,entry,compare,archive,archiveGeneration,sources,lab,labStep});
})(globalThis.EvoMaus);
