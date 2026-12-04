/* "How about?" scattered heart buttons.
   <div class="kv-howabout" data-collection="/how-about"></div>
   One blog post per heart: the post title is the message (use the excerpt instead for italics etc.),
   the thumbnail and any images in the post body are stickers that pop out round the heart.
   Without data-collection, <p> lines inside the block are used. data-label changes "how about?". */
(()=>{
  const D="M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z";
  const H='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90"><path d="'+D+'"/></svg>')+'")';
  const img=u=>/\.(gif|webp)$/i.test(u.split('?')[0])?u:u+'?format=500w';
  const rnd=(s=>()=>(s=(s*9301+49297)%233280)/233280)(7);
  const build=(box,list)=>{
    const label=box.dataset.label||'how about?',single=box.dataset.single==='on';box.innerHTML='';
    list.forEach((it,i)=>{
      const w=document.createElement('div');w.className='kv-ha';
      /* scatter: zigzag across the width, tilted, slightly overlapping the one above */
      const side=i%2?1:0;w.style.setProperty('--f',(side?.62+rnd()*.38:rnd()*.38).toFixed(2));w.style.setProperty('--rot',(rnd()*20-10).toFixed(1)+'deg');
      w.style.setProperty('--mt',(i?-(20+rnd()*30):0)+'px');if(innerWidth<768)w.style.setProperty('--hs',(130+rnd()*40).toFixed(0)+'px');
      w.innerHTML='<div class="kv-ha-hw"><button type="button" class="kv-ha-btn" aria-expanded="false"><svg viewBox="0 0 100 90" preserveAspectRatio="none"><path d="'+D+'"/></svg><span></span><div class="kv-ha-burst"></div></button></div><div class="kv-ha-msg"><div><p></p></div></div>';
      w.querySelector('span').textContent=label;w.querySelector('.kv-ha-msg p').innerHTML=it.msg;
      (it.stickers||[]).slice(0,4).forEach((u,k,a)=>{const s=document.createElement('div');s.className='kv-ha-stk';
        const ang=(side?Math.PI:0)+(k-(a.length-1)/2)*0.9+(rnd()-.5)*.5,r=110+rnd()*40;
        s.style.cssText='--sx:'+(Math.cos(ang)*r).toFixed(0)+'px;--sy:'+(-Math.abs(Math.sin(ang))*r*.7-25).toFixed(0)+'px;--sr:'+(rnd()*36-18).toFixed(0)+'deg;--sw:'+(90+rnd()*40).toFixed(0)+'px;transition-delay:'+(k*.08)+'s';
        s.innerHTML='<img alt="" loading="lazy" src="'+img(u)+'">';w.querySelector('.kv-ha-hw').append(s)});
      const b=w.querySelector('.kv-ha-btn'),burst=w.querySelector('.kv-ha-burst');
      b.addEventListener('click',()=>{
        const on=!w.classList.contains('on');
        if(single&&on)box.querySelectorAll('.kv-ha.on').forEach(o=>{o.classList.remove('on');o.querySelector('.kv-ha-btn').setAttribute('aria-expanded','false')});
        w.classList.toggle('on',on);b.setAttribute('aria-expanded',on);
        w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');
        if(on){burst.innerHTML='';for(let j=0;j<9;j++){const a=j/9*Math.PI*2+Math.random()*.4,r=60+Math.random()*50,h=document.createElement('i');h.style.cssText='--x:'+Math.cos(a)*r+'px;--y:'+Math.sin(a)*r+'px;--r:'+(Math.random()*90-45)+'deg';burst.append(h)}setTimeout(()=>burst.innerHTML='',800)}
      });
      box.append(w)});
  };
  document.querySelectorAll('.kv-howabout').forEach(box=>{
    if(box.dataset.ready)return;box.dataset.ready=1;box.style.setProperty('--ha-heart',H);
    const ps=[...box.querySelectorAll(':scope>p')].map(p=>({msg:p.innerHTML,stickers:[]}));
    const col=box.dataset.collection;
    if(!col){build(box,ps);return}
    fetch(col.replace(/\/$/,'')+'?format=json').then(r=>r.json()).then(j=>{
      const list=(j.items||[]).map(x=>{const t=document.createElement('div');t.innerHTML=x.body||'';
        const ex=(x.excerpt||'').replace(/<\/?p[^>]*>/g,'').trim();
        const st=[x.assetUrl,...[...t.querySelectorAll('img')].map(i=>i.getAttribute('data-src')||i.getAttribute('src'))].filter(u=>u&&!/\/static\/.*\/t\/.*\.svg/.test(u));
        return {msg:ex||x.title,stickers:[...new Set(st)]}});
      build(box,list.length?list:ps)}).catch(()=>build(box,ps));
  });
})();
