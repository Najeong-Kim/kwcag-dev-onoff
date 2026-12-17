import { launch, openPage } from './cdp.mjs';
const b = await launch({ port: 9481 });
for (const f of ['c11/on-r2/index.html','c11/on/index.html','c11/on-r3/index.html']) {
  const pg = await openPage(b, 'http://127.0.0.1:8765/runs/' + f);
  console.log(f, JSON.stringify(await pg.eval(`(()=>{const c=[...document.querySelectorAll('li')].slice(0,2).map(li=>{const el=li.querySelector('article,.card')||li;const cs=getComputedStyle(el);return {tag:el.tagName+'.'+el.className,border:cs.borderTopWidth+' '+cs.borderTopStyle+' '+cs.borderTopColor,bg:cs.backgroundColor,radius:cs.borderTopLeftRadius}});const ul=document.querySelector('li').parentElement;return {cards:c,gap:getComputedStyle(ul).gap,pageBg:getComputedStyle(document.body).backgroundColor}})()`)));
  await pg.close();
}
process.exit(0);
