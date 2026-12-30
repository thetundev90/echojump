const src=require('./levels-src.js'),S=require('./solve.js');const only=process.argv.slice(2).filter(a=>/^\d+$/.test(a)).map(Number),deep=process.argv.includes('--deep');
src.forEach((d,i)=>{if(only.length&&!only.includes(i+1))return;let L;try{L=S.E.parse(d)}catch(e){console.log(i+1,d.name,'PARSE',e.message);return}
const a=S.solve(L,d.plan),b=S.solve(L,d.star);const f=r=>r.fail||('won '+r.won+' star '+r.shard+' '+r.secs.toFixed(1)+'s, '+r.echoes.length+' echoes');
let t=Date.now();const z=S.wins(L,[],{warn:1});let out='zero:'+(z?'WINS':'no');
if(deep){const P=S.places(L,[]);let n=0,ex='';for(const e of P){const w=S.wins(L,[e],{macro:8,max:60000});if(w){n++;if(n<4)ex+=' ('+S.E.ex(e,1e9).toFixed(1)+','+(S.E.ey(e,1e9)+.85).toFixed(1)+(e.died||'')+')'}}out+=' one:'+n+'/'+P.length+ex}
console.log(i+1,d.name,'| par',d.par,'|',f(a),'| star:',f(b),'|',out,Date.now()-t+'ms')})
