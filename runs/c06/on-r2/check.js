const fs=require('fs');const h=fs.readFileSync(process.argv[2],'utf8');
const L=x=>{x=parseInt(x,16)/255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4};
const lum=c=>0.2126*L(c.slice(1,3))+0.7152*L(c.slice(3,5))+0.0722*L(c.slice(5,7));
const cr=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return ((x+0.05)/(y+0.05)).toFixed(2)};
for(const [a,b,n] of [['#1a1a1a','#ffffff','본문'],['#1d4ed8','#ffffff','링크/보조버튼'],['#ffffff','#1d4ed8','주버튼'],['#ffffff','#1e40af','주버튼 hover'],['#1d4ed8','#eff6ff','링크 hover 배경'],['#1a1a1a','#f5f5f5','상태 영역'],['#404040','#ffffff','푸터']]) console.log(n,cr(a,b));
const ids=[...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);console.log('ids',ids.length,'dup',ids.filter((v,i)=>ids.indexOf(v)!==i));
const hrefs=[...h.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);console.log('anchor targets missing',hrefs.filter(x=>!ids.includes(x)));
