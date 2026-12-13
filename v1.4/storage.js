"use strict";(function storageModule(E){
 const NAME="evomaus-v14",STORE="checkpoints";let dbPromise,queue=Promise.resolve();
 function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{let q=indexedDB.open(NAME,1);q.onupgradeneeded=()=>q.result.createObjectStore(STORE);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});return dbPromise}
 async function transact(mode,fn){let d=await db();return new Promise((resolve,reject)=>{let t=d.transaction(STORE,mode),q=fn(t.objectStore(STORE));t.oncomplete=()=>resolve(q.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error("Storage transaction cancelled"))})}
 function save(s){let data=structuredClone(E.snapshot(s));queue=queue.catch(()=>{}).then(()=>transact("readwrite",o=>o.put(data,"current")));return queue}
 async function load(){let data=await transact("readonly",o=>o.get("current"));return data?E.restore(data):null}
 function clear(){queue=queue.catch(()=>{}).then(()=>transact("readwrite",o=>o.delete("current")));return queue}
 function legacy(s){try{let d=JSON.parse(localStorage.getItem("evomaus-v1-maze")||"null");if(!d)return s;const types={wall:E.W,cheese:E.C,danger:E.D};s.maze=E.decode({start:E.key(d.start.x,d.start.y),goal:d.goal?E.key(d.goal.x,d.goal.y):null,cells:d.cells.filter(a=>types[a[1]]).map(([k,t])=>{let [x,y]=k.split(",").map(Number);return [E.key(x,y),types[t]]})});s.count=Math.max(5,Math.min(125,Math.round((d.populationSize||75)/3)))}catch{}return s}
 function download(data,name,type="application/json"){let url=URL.createObjectURL(new Blob([typeof data==="string"?data:JSON.stringify(data)],{type}));let a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 function exportExperiment(s){download(E.snapshot(s),`EvoMaus-M${s.mazeId}-G${s.generation}.json`)}
 function exportHistory(s){let rows=["maze,revision,run,generation,lineage,breeding_method,population,solved,best_progress,fastest_steps,mean_wall_hits,danger,hunger,stagnation,timeout"];for(let h of s.history)for(let d of h.stats)rows.push([h.maze,h.revision,h.run,h.generation,d.lineage,d.method||"unknown",d.total,d.solved,d.best,d.fastest??"",d.wallAvg,...["danger","hunger","stagnation","timeout"].map(k=>d.deaths[k])].join(","));download(rows.join("\n"),"EvoMaus-history.csv","text/csv")}
 Object.assign(E,{storage:{save,load,clear,legacy,exportExperiment,exportHistory}});
})(globalThis.EvoMaus);
