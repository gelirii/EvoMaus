"use strict";(function mazeModule(E){
 const N=256,S=N*N,DIR=[[0,-1],[1,0],[0,1],[-1,0]],W=1,C=2,D=3,G=4;
 const key=(x,y)=>y*N+x, xOf=k=>k%N,yOf=k=>Math.floor(k/N);
 function neighbor(k,d){const x=xOf(k)+DIR[d][0],y=yOf(k)+DIR[d][1];return x>=0&&x<N&&y>=0&&y<N?key(x,y):-1}
 function rng(seed=Date.now()){let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};f.state=()=>a;return f}
 function shuffle(a,r){for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function flood(maze,structural=false){const dist=new Int32Array(S).fill(-1),q=new Int32Array(S);if(maze.goal==null)return dist;let h=0,t=0;q[t++]=maze.goal;dist[maze.goal]=0;while(h<t){let k=q[h++];for(let d=0;d<4;d++){let n=neighbor(k,d);if(n<0||dist[n]>=0||maze.tiles[n]===W||(!structural&&maze.tiles[n]===D))continue;dist[n]=dist[k]+1;q[t++]=n}}return dist}
 function route(maze,dist=flood(maze,true)){let k=maze.start,p=[k];if(dist[k]<0)return [];while(k!==maze.goal){let n=-1;for(let d=0;d<4;d++){let j=neighbor(k,d);if(j>=0&&dist[j]===dist[k]-1&&maze.tiles[j]!==W){n=j;break}}if(n<0)return [];p.push(n);k=n}return p}
 function signature(m){return m.start+"|"+m.goal+"|"+route(m).join(",")}
 function encode(m){let cells=[];for(let i=0;i<S;i++)if(m.tiles[i])cells.push([i,m.tiles[i]]);return {start:m.start,goal:m.goal,cells}}
 function decode(o){if(!o||!Number.isInteger(o.start)||o.start<0||o.start>=S||o.goal!=null&&(!Number.isInteger(o.goal)||o.goal<0||o.goal>=S||o.goal===o.start)||!Array.isArray(o.cells)||o.cells.length>S)throw Error("Invalid maze");let tiles=new Uint8Array(S);for(let [k,t] of o.cells){if(!Number.isInteger(k)||k<0||k>=S||![W,C,D].includes(t))throw Error("Invalid tile");tiles[k]=t}tiles[o.start]=0;if(o.goal!=null)tiles[o.goal]=0;return {start:o.start,goal:o.goal,tiles}}
 function blank(){return {start:key(128,128),goal:null,tiles:new Uint8Array(S)}}
 function generate(r,difficulty="normal",training=false){let n=training?11:difficulty==="easy"?21:difficulty==="hard"?39:29;let m=blank(),o=128-(n>>1),k=(x,y)=>key(o+x,o+y);for(let y=0;y<n;y++)for(let x=0;x<n;x++)m.tiles[k(x,y)]=W;const seen=new Set(),stack=[[1,1]];m.tiles[k(1,1)]=0;seen.add(k(1,1));while(stack.length){let [x,y]=stack.at(-1),choices=shuffle(DIR.map(([dx,dy])=>[x+dx*2,y+dy*2]).filter(([a,b])=>a>0&&a<n-1&&b>0&&b<n-1&&!seen.has(k(a,b))),r);if(!choices.length){stack.pop();continue}let [a,b]=choices[0];m.tiles[k((x+a)/2,(y+b)/2)]=m.tiles[k(a,b)]=0;seen.add(k(a,b));stack.push([a,b])}
 let loops=training?2:Math.floor(n*n*(difficulty==="hard"?.035:.07));for(let i=0;i<loops;i++){let x=1+Math.floor(r()*(n-2)),y=1+Math.floor(r()*(n-2));if((x%2)!==(y%2))m.tiles[k(x,y)]=0}
 m.start=k(1,1);m.goal=m.start;let dist=flood(m,true),far=m.start;for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){let j=k(x,y);if(dist[j]>dist[far])far=j}m.goal=far;let protectedPath=new Set(route(m)),floors=[];for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){let j=k(x,y);if(!m.tiles[j]&&j!==m.start&&j!==m.goal)floors.push(j)}shuffle(floors,r);let cheese=training?3:Math.max(8,Math.round(n/3)),danger=training?1:difficulty==="hard"?9:4;for(let j of floors){if(cheese>0){m.tiles[j]=C;cheese--}else if(danger>0&&!protectedPath.has(j)){m.tiles[j]=D;danger--}}return m}
 function world(maze){const dist=flood(maze);if(maze.goal==null||dist[maze.start]<=0)throw Error("Place a reachable goal before starting.");return {maze,dist,shortest:dist[maze.start],visibility:new Map(),sectors:new Map(),maxSteps:Math.max(450,Math.min(3600,dist[maze.start]*10+320))}}
 function code(m,k){return k===m.goal?G:m.tiles[k]}
 function visible(w,origin){let a=w.visibility.get(origin);if(a)return a;let m=w.maze,ox=xOf(origin),oy=yOf(origin),out=new Set([origin]);function cast(row,start,end,xx,xy,yx,yy){if(start<end)return;let next=start;for(let distance=row;distance<=16;distance++){let blocked=false,dy=-distance;for(let dx=-distance;dx<=0;dx++){let x=ox+dx*xx+dy*xy,y=oy+dx*yx+dy*yy,l=(dx-.5)/(dy+.5),rr=(dx+.5)/(dy-.5);if(start<rr)continue;if(end>l)break;let inside=x>=0&&x<N&&y>=0&&y<N,k=inside?key(x,y):-1,wall=!inside||m.tiles[k]===W;if(inside&&dx*dx+dy*dy<=256)out.add(k);if(blocked){if(wall){next=rr;continue}blocked=false;start=next}else if(wall&&distance<16){blocked=true;cast(distance+1,start,l,xx,xy,yx,yy);next=rr}}if(blocked)break}}
 for(let transform of [[1,0,0,1],[0,1,1,0],[0,-1,1,0],[-1,0,0,1],[-1,0,0,-1],[0,-1,-1,0],[0,1,-1,0],[1,0,0,-1]])cast(1,1,0,...transform);if(w.visibility.size>=384)w.visibility.delete(w.visibility.keys().next().value);w.visibility.set(origin,out);return out}
 // Every visible tile belongs to one of 32 angular sectors centred on compass bearings.
 function sectorIndex(dx,dy){return (Math.round((Math.atan2(dy,dx)+Math.PI/2)*16/Math.PI)+32)%32}
 function sectorData(w,origin){
  let cached=w.sectors.get(origin);if(cached)return cached;
  let x=xOf(origin),y=yOf(origin),sectors=Array.from({length:32},()=>[]);
  for(let k of visible(w,origin)){
   if(k===origin)continue;
   let c=code(w.maze,k);if(!c)continue;
   let dx=xOf(k)-x,dy=yOf(k)-y,distance=Math.hypot(dx,dy);
   sectors[sectorIndex(dx,dy)].push([k,c,Math.max(0,(17-distance)/16)]);
  }
  // The edge of the world is an obstacle, just like a wall.
  for(let d=0;d<4;d++)if(neighbor(origin,d)<0)sectors[d*8].push([-1,W,1]);
  if(w.sectors.size>=384)w.sectors.delete(w.sectors.keys().next().value);
  w.sectors.set(origin,sectors);return sectors;
 }
 Object.assign(E,{N,S,DIR,W,C,D,G,key,xOf,yOf,neighbor,rng,shuffle,flood,route,signature,encode,decode,blank,generate,world,code,visible,sectorIndex,sectorData});
})(globalThis.EvoMaus=globalThis.EvoMaus||{});
