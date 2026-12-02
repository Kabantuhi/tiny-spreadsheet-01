import{execFileSync}from'node:child_process';
import{readFileSync,existsSync}from'node:fs';
const man=JSON.parse(readFileSync('/home/hatch/workspace/makefun/tiny-spreadsheet-01-run-20261201-kit/practice/reference/manifest.json','utf8'));
const t0=Date.now();
execFileSync('node',['/home/hatch/workspace/makefun/tiny-spreadsheet-01-build/main.ts'],{env:{...process.env,MAKEFUN_INPUT_DIR:'/home/hatch/workspace/makefun/tiny-spreadsheet-01-run-20261201-kit/practice/input',MAKEFUN_OUTPUT_DIR:'/tmp/tiny-out'},stdio:'pipe'});
const ms=Date.now()-t0;
const isNum=s=>/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(s);
let total=0;
for(const inst of man.instances){
  const id=inst.id;
  const got=existsSync('/tmp/tiny-out/'+id+'/values.txt')?readFileSync('/tmp/tiny-out/'+id+'/values.txt','utf8'):'';
  const gm=new Map(got.split('\n').filter(Boolean).map(l=>{const i=l.indexOf('\t');return[l.slice(0,i),l.slice(i+1)]}));
  let bad=0,first=null;
  for(const[ref,ev]of inst.key.cells){
    const gv=gm.get(ref);
    let ok=gv!==undefined;
    if(ok&&isNum(ev)&&isNum(gv)){const a=+ev,b=+gv;ok=Math.abs(a-b)<=Math.max(1,Math.abs(a)*1e-9)}
    else ok=gv===ev;
    if(!ok){bad++;if(!first)first=ref+' expected '+ev+' got '+JSON.stringify(gv)}
  }
  const score=bad==0?100000:0;
  total+=score;
  console.log(id,'fams',JSON.stringify(inst.key.families),'cells',inst.key.cells.length,'bad',bad,score,first||'');
}
console.log('TOTAL',total,'of 1000000 in',ms,'ms');
