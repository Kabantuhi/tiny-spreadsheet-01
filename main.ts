import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR,O=process.env.MAKEFUN_OUTPUT_DIR;
const E={d:{e:'#DIV/0!'},v:{e:'#VALUE!'},r:{e:'#REF!'},n:{e:'#NAME?'},a:{e:'#N/A'},u:{e:'#NUM!'},c:{e:'#CIRC!'}};
const isE=v=>v&&v.e;
const AR={IF:23,VLOOKUP:34,INDEX:23,MATCH:23,LEFT:12,RIGHT:12,LEN:11,DATE:33,YEAR:11,MONTH:11,DAY:11};
const tok=s=>[...s.matchAll(/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|([<>=]{1,2}|[-+*/^&%(),]))/g)];
const cr=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const rc=s=>{const p=s.replaceAll('$','').split(':'),A=cr(p[0]),B=p[1]?cr(p[1]):A;return[Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1])]};
const toN=v=>{
  if(typeof v=='number')return v;
  if(v==null)return 0;
  if(isE(v))return v;
  if(typeof v=='boolean')return v?1:0;
  const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);
  return m?m[2]=='%'?+m[1]/100:+m[1]:E.v;
};
const toT=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??E.v;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=(v,o)=>v==null?(typeof o=='number'?0:typeof o=='string'?'':false):v;
const ord=(a,b)=>{
  a=bl(a,b);b=bl(b,a);
  const x=rk(a),y=rk(b);
  if(x!==y)return (x>y)-(x<y);
  if(x==1){a=a.toLowerCase();b=b.toLowerCase()}
  return a<b?-1:a>b?1:0;
};
const fin=x=>isFinite(x)?x:E.u;
const cn=v=>v!=null&&!isE(toN(v));
const D0=-2209161600000;
const dt=n=>new Date(D0+n*864e5).toJSON().slice(0,10).split('-').map(Number);
function bn(o,a,b){
  if(o=='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
  if('<=>'.includes(o[0])){
    if(isE(a))return a;if(isE(b))return b;
    const r=ord(a,b);
    return{'=':r==0,'<>':r!=0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o];
  }
  const x=toN(a);if(isE(x))return x;
  const y=toN(b);if(isE(y))return y;
  if(o=='/')return y==0?E.d:fin(x/y);
  if(o=='^'){if(x==0&&y<=0)return y==0?E.u:E.d;return fin(Math.pow(x,y))}
  return fin({'+':x+y,'-':x-y,'*':x*y}[o]);
}
const wb=text=>{
  const M=new Map();
  for(const ln of text.split('\n')){
    if(!ln)continue;
    const q=ln.split('\t'),s=q[1],[c,r]=cr(q[0]),x={c,r,k:q[0]};
    if(s[0]=='=')x.t=tok(s.slice(1));
    else x.v=s[0]=="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
    M.set(r*32+c,x);
  }
  const L=[...M.values()].filter(x=>x.t);
  for(const f of L){
    f.d=new Set();
    for(const t of f.t){
      if(!t[3])continue;
      const q=rc(t[3]);
      for(const g of L)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])f.d.add(g);
    }
  }
  const circ=new Set();
  for(const f of L){
    const sn=new Set(),st=[...f.d];
    while(st.length){const g=st.pop();if(g===f){circ.add(f);break}if(!sn.has(g)){sn.add(g);st.push(...g.d)}}
  }
  const val=(c,r)=>{
    const x=M.get(r*32+c);
    if(!x||!x.t)return x?x.v:null;
    if(circ.has(x))return E.c;
    if(x.w!==undefined)return x.w;
    const v=parse(x.t);
    return x.w=v==null?0:v;
  };
  const V=d=>Array.isArray(d)?d[0]==d[2]&&d[1]==d[3]?val(d[0],d[1]):E.v:d;
  const cells=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(val(c,r));return o};
  const W2=x=>{const v=toN(V(x));return isE(v)?v:Math.trunc(v)};
  const fmt=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v??0);
  const parse=ts=>{
    let i=0;
    const isOp=v=>ts[i]?.[5]==v;
    const nums=a=>{
      const o=[];
      for(const d of a)for(const v of Array.isArray(d)?cells(d):[toN(V(d))]){if(isE(v))return v;if(typeof v=='number')o.push(v)}
      return o;
    };
    const nz=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)};
    const side=(a,l)=>{
      const t=toT(V(a[0]));if(isE(t))return t;
      const n=a.length==2?W2(a[1]):1;if(isE(n))return n;
      if(n<0)return E.v;
      return l?t.slice(0,n):n==0?'':t.slice(-n);
    };
    const part=(a,k)=>{
      const n=W2(a[0]);if(isE(n))return n;
      if(n<61||n>2958465)return E.u;
      return dt(n)[k];
    };
    const F={
      SUM:a=>nz(a,x=>fin(x.reduce((s,n)=>s+n,0))),
      AVERAGE:a=>nz(a,x=>x.length?fin(x.reduce((s,n)=>s+n,0)/x.length):E.d),
      MIN:a=>nz(a,x=>x.length?Math.min(...x):0),
      MAX:a=>nz(a,x=>x.length?Math.max(...x):0),
      COUNT:a=>a.reduce((n,d)=>n+(Array.isArray(d)?cells(d).reduce((m,v)=>m+(typeof v=='number'),0):cn(V(d))),0),
      IF:a=>{
        const c=toB(V(a[0]));if(isE(c))return c;
        return c?V(a[1]):a.length==3?V(a[2]):false;
      },
      VLOOKUP:a=>{
        const v=V(a[0]);if(isE(v))return v;if(v==null)return E.a;
        const d=a[1];if(!Array.isArray(d))return E.v;
        const p=a.length==4?toB(V(a[3])):true;if(isE(p))return p;
        const m=F.MATCH([a[0],[d[0],d[1],d[0],d[3]],p?1:0]);
        if(isE(m))return m;
        return F.INDEX([d,m,a[2]]);
      },
      INDEX:a=>{
        const d=a[0];if(!Array.isArray(d))return E.v;
        let r=W2(a[1]);if(isE(r))return r;
        let c=a.length==3?W2(a[2]):1;if(isE(c))return c;
        if(a.length<3&&d[1]==d[3]&&d[2]>d[0]){c=r;r=1}
        if(r<1||c<1)return E.v;
        if(r>d[3]-d[1]+1||c>d[2]-d[0]+1)return E.r;
        return val(d[0]+c-1,d[1]+r-1);
      },
      MATCH:a=>{
        const v=V(a[0]);if(isE(v))return v;if(v==null)return E.a;
        const d=a[1];if(!Array.isArray(d))return E.v;
        let t=1;
        if(a.length==3){t=W2(a[2]);if(isE(t))return t;t=(t>0)-(t<0)}
        if(d[1]!=d[3]&&d[0]!=d[2])return E.a;
        const l=cells(d),y=rk(v);let f=-1;
        for(let k=0;k<l.length;k++){
          const x=l[k];
          if(x==null||isE(x)||rk(x)!=y)continue;
          const o=ord(x,v);
          if(t==0){if(o==0)return k+1}
          else if(t>0?o<=0:o>=0)f=k;
          else break;
        }
        return f<0?E.a:f+1;
      },
      CONCAT:a=>{let s='';for(const d of a)for(const v of Array.isArray(d)?cells(d):[V(d)]){const t=toT(v);if(isE(t))return t;s+=t}return s},
      LEFT:a=>side(a,1),
      RIGHT:a=>side(a,0),
      LEN:a=>{const t=toT(V(a[0]));return isE(t)?t:t.length},
      DATE:a=>{
        const p=a.map(W2),e=p.find(isE);
        if(e)return e;
        const s=(Date.UTC(p[0],p[1]-1,p[2])-D0)/864e5;
        return s<61||s>2958465?E.u:s;
      },
      YEAR:a=>part(a,0),
      MONTH:a=>part(a,1),
      DAY:a=>part(a,2),
    };
    const bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=bn(ts[i++][5],V(a),V(nx()));return a};
    const un=()=>{
      if(isOp('-')||isOp('+')){const o=ts[i++][5],v=V(un());if(o=='+')return v;const x=toN(v);return isE(x)?x:-x+0}
      return prim();
    };
    const pc=()=>{let a=un();while(isOp('%')){i++;const x=toN(V(a));a=isE(x)?x:x/100}return a};
    const prim=()=>{
      const t=ts[i++];
      if(t[1])return +t[1];
      if(t[2])return t[2].slice(1,-1).replaceAll('""','"');
      if(t[3])return rc(t[3]);
      if(t[4]){
        const w=t[4];
        if(isOp('(')){i++;const a=[];while(!isOp(')')){a.push(cmp());if(isOp(','))i++}i++;const r=AR[w];return r&&!(a.length>=(r/10|0)&&a.length<=r%10)?E.v:F[w]?F[w](a):E.n}
        return{TRUE:true,FALSE:false}[w]??E.n;
      }
      const e=cmp();i++;return V(e);
    };
    const pw=bin(pc,'^'),pr=bin(pw,'*/'),sm=bin(pr,'+-'),cc=bin(sm,'&'),cmp=bin(cc,'<>= <=');
    return V(cmp());
  }
  return L.map(f=>f.k+'\t'+fmt(val(f.c,f.r))+'\n').join('');
}
for(const id of fs.readdirSync(I)){
  const p=O+'/'+id;
  fs.mkdirSync(p,{recursive:true});
  fs.writeFileSync(p+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
