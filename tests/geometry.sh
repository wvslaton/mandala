#!/bin/bash
# Checks every pattern of one style (ST=celtic tests/geometry.sh): shapes must cover the
# whole disc, and each pattern should generate in under 400 ms.
cd "$(dirname "$0")/.."
python3 -c "
s=open('index.html').read(); a=s.index('<script>')+8; b=s.index('</script>'); s=s[a:b]; b=s.index('/* ====', 200)
open('/tmp/geom.js','w').write(s[:b]+'\nmodule.exports={generate};')"
node -e "const ST=process.env.ST||'mixed';
const {generate}=require('/tmp/geom.js');
let bad=0;
for (const n of [6,8,10,12,16]) for (let c=1;c<=10;c++) for (const sd of [1,2,3,7,42]) {
  const t=Date.now(); const g=generate(n,c,sd,ST); let a=0,h=0; for(const f of g.faces){a+=f.area; h+=f.holes.length;}
  const cov=a/(Math.PI*500*500); const ms=Date.now()-t;
  if (Math.abs(cov-1)>0.002 || ms>400 || isNaN(cov)) { bad++; console.log('BAD',n,c,sd,g.faces.length,cov.toFixed(4),'holes',h,ms+'ms'); }
}
console.log('bad',bad,'of 250');"
