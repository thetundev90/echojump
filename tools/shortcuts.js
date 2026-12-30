// Looks for solutions with fewer echoes than par: tries leaving echoes at every reachable place.
const src=require('./levels-src.js'),S=require('./solve.js'),E=S.E,i=+process.argv[2]-1,d=src[i],L=E.parse(d);
const f=e=>(E.ex(e,1e9)+.35).toFixed(1)+','+(E.ey(e,1e9)+.85).toFixed(1)+(e.died||''),t0=Date.now(),lim=+(process.argv[3]||600)*1000;
let found=0,tried=0;const rec=(es,k)=>{if(found>4||Date.now()-t0>lim)return;if(S.wins(L,es,{max:25000})){found++;console.log(i+1,d.name,'par',d.par,'WON with',es.length,'at',es.map(f).join(' | '));return}tried++;if(k>0)for(const p of S.places(L,es,1))rec([...es,p],k-1)};
if(d.par>0)rec([],d.par-1);console.log(i+1,d.name,'finished: ',found,'shortcuts, tried',tried,Date.now()-t0>lim?'(time limit)':'(all)');
