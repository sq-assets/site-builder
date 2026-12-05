/* "How about?" scattered heart buttons.
   <div class="kv-howabout" data-collection="/how-about"></div>
   One blog post per heart: the post title is the message (use the excerpt instead for italics etc.),
   the thumbnail and any images in the post body are stickers that pop out round the heart.
   data-glitter="url1, url2" uses your own glitter images (transparent PNG/GIF) for the burst; data-glitter-size (px, default 22).
   data-burst="URL" plays a real glitter burst (transparent animated WebP, plays once) where the heart explodes; data-burst-scale (x heart size, default 2.4).
   With data-burst, the coded shards and flecks are off (data-extras="on" brings them back).
   data-pop="grow": simple version, the heart glows and jitters on hover, grows on tap and the caption shows underneath (no explosion).
   data-labels="how about?|what about?" = the questions on the hearts (a new one after each pop).
   data-stars="url1, url2": your own star images burst out when a heart pops (instead of the drawn stars).
   Hearts relight after data-relight seconds (default 4, "off" to stay open) with a random new message; data-slots = hearts on screen (default 4, always one fewer than your posts so there's a new message to swap in).
   Without data-collection, <p> lines inside the block are used. data-label changes "how about?". */
(()=>{
  const D="M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z";
  const H='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90"><path d="'+D+'"/></svg>')+'")';
  const img=u=>/\.(gif|webp)$/i.test(u.split('?')[0])?u:u+'?format=500w';
  const BL=new Map();const burstBlob=box=>{const u=box.dataset.burst;if(!BL.has(u))BL.set(u,fetch(u).then(r=>r.ok?r.blob():null).catch(()=>null));return BL.get(u)};
  const rnd=(s=>()=>(s=(s*9301+49297)%233280)/233280)(7);
  const build=(box,list)=>{
    const fill=(w,it,side)=>{w.querySelector('.kv-ha-msg p').innerHTML=it.msg;const cp=w.querySelector('.kv-ha-cap');if(cp)cp.innerHTML=it.msg;w.querySelectorAll('.kv-ha-stk').forEach(s=>s.remove());
      (it.stickers||[]).slice(0,4).forEach((u,k,a)=>{const s=document.createElement('div');s.className='kv-ha-stk';
        const ang=(side?Math.PI:0)+(k-(a.length-1)/2)*0.9+(rnd()-.5)*.5,r=110+rnd()*40;
        s.style.cssText='--sx:'+(Math.cos(ang)*r).toFixed(0)+'px;--sy:'+(-Math.abs(Math.sin(ang))*r*.7-25).toFixed(0)+'px;--sr:'+(rnd()*36-18).toFixed(0)+'deg;--sw:'+(90+rnd()*40).toFixed(0)+'px;--sd:'+(k*.08)+'s';
        s.innerHTML='<img alt="" loading="lazy" src="'+img(u)+'">';w.querySelector('.kv-ha-hw').append(s)})};
    
    const labels=(box.dataset.labels||box.dataset.label||'how about?|what about?').split('|').map(s=>s.trim()).filter(Boolean),label=labels[0],single=box.dataset.single==='on';box.innerHTML='';
    const slots=Math.max(1,Math.min(list.length,+(box.dataset.slots||Math.min(4,list.length-1)))),relight=box.dataset.relight==='off'?0:(+(box.dataset.relight)||(box.dataset.pop==='grow'?2.6:4))*1000;
    let deck=[],shown=new Set(),kept=new Set(),pile=null,ktop=0;const keep=box.dataset.keep==='on';const draw=()=>{deck=deck.filter(k=>!kept.has(k));if(!deck.length)deck=list.map((_,k)=>k).filter(k=>!shown.has(k)&&!kept.has(k)).sort(()=>Math.random()-.5);if(!deck.length)deck=list.map((_,k)=>k).filter(k=>!shown.has(k)).sort(()=>Math.random()-.5);if(!deck.length)deck=list.map((_,k)=>k).sort(()=>Math.random()-.5);return deck.shift()};
    /* keep mode: an opened heart shrinks down into a pile under the hearts, so every reason stays on screen, layered */
    const toPile=(b,it)=>{const mob=innerWidth<768,base=+(box.dataset.keepSize||(mob?132:165)),len=String(it.msg).replace(/<[^>]+>/g,'').length,s=Math.round(base*Math.min(1.3,Math.max(.92,.85+len/220)));
      if(!pile){pile=document.createElement('div');pile.className='kv-ha-pile';GRID?box.prepend(pile):box.append(pile)}
      /* relaxed layout: hearts fill the space row by row (brick pattern), only just overlapping, so the reasons add up down the screen */
      const W=pile.clientWidth||box.clientWidth,n=pile.children.length,cols=Math.max(2,Math.floor((W-base*.15)/(base*.78))),row=GRID?Math.floor(n/cols)%Math.max(1,Math.floor(((box.clientHeight||400)-s*.9)/(base*.76))+1):Math.floor(n/cols),col=n%cols,step=cols>1?(W-base)/(cols-1):0,rh=base*.76,
        shift=row%2&&cols>2?step*.5*(col===cols-1?-1:1):0,x=Math.min(W-s,Math.max(0,col*step+shift-(s-base)/2+(Math.random()*16-8))),y=row*rh+(Math.random()*14-7)+(col%2?base*.12:0)-(s-base)*.4;
      const k=document.createElement('button');k.type='button';k.className='kv-ha-kept';const r=(Math.random()*20-10).toFixed(1);
      const oc=b.closest('.kv-ha').style.getPropertyValue('--ha-open');k.style.cssText=(oc?'--ha-open:'+oc+';':'')+'left:'+x.toFixed(0)+'px;top:'+Math.max(0,y).toFixed(0)+'px;width:'+s+'px;--kr:'+r+'deg;z-index:'+(++ktop);
      k.innerHTML='<svg viewBox="0 0 100 90" preserveAspectRatio="none"><path d="'+D+'"/></svg><span>'+it.msg+'</span>';pile.append(k);if(!GRID)pile.style.height=Math.max(parseFloat(pile.style.height)||0,row*rh+base*.12+s*.9-(s-base)*.4+14).toFixed(0)+'px';
      k.addEventListener('click',()=>{k.style.zIndex=++ktop;k.animate([{transform:'rotate('+r+'deg) scale(1)'},{transform:'rotate('+r+'deg) scale(1.12)'},{transform:'rotate('+r+'deg) scale(1)'}],{duration:350,easing:'ease-out'})});
      const a=b.getBoundingClientRect(),c=k.getBoundingClientRect();
      k.animate([{transform:'translate('+(a.left+a.width/2-c.left-c.width/2).toFixed(0)+'px,'+(a.top+a.height/2-c.top-c.height/2).toFixed(0)+'px) scale('+(a.width/c.width).toFixed(2)+') rotate(0deg)'},{transform:'translate(0,0) scale(1) rotate('+r+'deg)'}],{duration:700,easing:'cubic-bezier(.3,1.2,.5,1)'})};
    const order=list.map((_,k)=>k).sort(()=>Math.random()-.5);deck=order.slice(slots);
    const GRID=box.dataset.scatter==='grid',GC=innerWidth<768?3:5,gf=c=>Math.min(1,Math.max(0,(c+.08+Math.random()*.84)/GC*1.1-.05));const SPOT=(()=>{const h=Math.ceil(slots/2),L=[...Array(h).keys()].sort(()=>Math.random()-.5),R=[...Array(slots-h).keys()].map(k=>k+h).sort(()=>Math.random()-.5),o=[],a=Math.random()<.5;for(let k=0;k<slots;k++){const s=(k%2===0)===a?L:R;o.push((s.length?s:(s===L?R:L)).shift())}return o})();order.slice(0,slots).forEach((idx,i)=>{const it=list[idx];shown.add(idx);let cur=idx;
      const w=document.createElement('div');w.className='kv-ha';
      /* scatter: zigzag across the width, tilted, slightly overlapping the one above */
      const side=i%2?1:0;w.style.setProperty('--f',Math.min(1,(SPOT[i]+Math.random()*.9)/slots).toFixed(2));w.style.setProperty('--rot',(rnd()*20-10).toFixed(1)+'deg');
      w.style.setProperty('--mt',(i?-(58+Math.random()*10):0).toFixed(0)+'px');if(innerWidth<768)w.style.setProperty('--hs',(Math.random()<.4?46+Math.random()*20:68+Math.random()*44).toFixed(0)+'px');w.style.setProperty('--big','min('+(64+Math.random()*18).toFixed(0)+'vw,'+(300+Math.random()*80).toFixed(0)+'px)');w.style.setProperty('--rot',(Math.random()*28-14).toFixed(1)+'deg');
      w.innerHTML='<div class="kv-ha-hw"><button type="button" class="kv-ha-btn" aria-expanded="false"><svg viewBox="0 0 100 90" preserveAspectRatio="none"><path d="'+D+'"/></svg><span></span><em class="kv-ha-cap"></em><div class="kv-ha-burst"></div></button><div class="kv-ha-fx"></div></div><div class="kv-ha-msg"><div><p></p></div></div>';
      w.querySelector('span').textContent=label;
      fill(w,it,side);;
      const b=w.querySelector('.kv-ha-btn'),burst=w.querySelector('.kv-ha-burst');
      const fx=w.querySelector('.kv-ha-fx'),msg=w.querySelector('.kv-ha-msg');w.style.setProperty('--mr',(Math.random()*6-3).toFixed(1)+'deg');
      const boom=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;fx.innerHTML='';const hs=b.offsetWidth,hh=hs*.9,A=(el,k,o)=>el.animate(k,o).onfinish=()=>el.remove();
        if(box.dataset.burst&&+box.dataset.burstFrames>1){/* sprite sheet: plays the same on every phone (iPhones don't replay animated images reliably) */
          const n=+box.dataset.burstFrames,ms=+(box.dataset.burstMs||n*55),z=hs*(+(box.dataset.burstScale||3)),sp=document.createElement('div');sp.className='kv-ha-real kv-ha-sprite';
          sp.style.cssText='width:'+z+'px;height:'+z+'px;left:'+(-z/2)+'px;top:'+(-z/2)+'px;background-image:url("'+box.dataset.burst+'");background-size:'+(n*100)+'% 100%;animation:kvHaSprite '+ms+'ms steps('+n+',end) forwards;--end:'+(n/(n-1)*100).toFixed(3)+'%';
          fx.append(sp);setTimeout(()=>sp.remove(),ms+50)}
        else if(box.dataset.burst){const im=document.createElement('img');im.className='kv-ha-real';im.alt='';const go=u=>{im.src=u;fx.append(im);setTimeout(()=>{im.remove();if(u.startsWith('blob:'))URL.revokeObjectURL(u)},+(box.dataset.burstMs||1500))};const z=hs*(+(box.dataset.burstScale||3));im.style.cssText='width:'+z+'px;height:'+z+'px;left:'+(-z/2)+'px;top:'+(-z/2)+'px';
          burstBlob(box).then(bl=>go(bl?URL.createObjectURL(bl):box.dataset.burst))}
        if(box.dataset.burst&&box.dataset.extras!=='on'){if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}return}
        const ring=document.createElement('i');ring.className='kv-ha-ring';fx.append(ring);A(ring,[{transform:'scale(1)',opacity:1},{transform:'scale('+(hs/7)+')',opacity:0}],{duration:600,easing:'cubic-bezier(.2,.8,.3,1)'});
        /* shards of the heart fly apart */
        const N=7;for(let i=0;i<N;i++){const a0=i/N*360-90,a1=(i+1)/N*360-90,p=(a)=>{const r=a*Math.PI/180;return (50+Math.cos(r)*90).toFixed(1)+'% '+(45+Math.sin(r)*90).toFixed(1)+'%'};
          const f=document.createElement('div');f.className='kv-ha-frag';f.style.cssText='--w:'+hs+'px;--h:'+hh+'px;clip-path:polygon(50% 45%,'+p(a0)+','+p((a0+a1)/2)+','+p(a1)+')';
          f.innerHTML='<svg viewBox="0 0 100 90" preserveAspectRatio="none"><path d="'+D+'"/></svg>';fx.append(f);
          const m=((a0+a1)/2)*Math.PI/180,d=90+Math.random()*80,rot=Math.random()*240-120;
          A(f,[{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+(Math.cos(m)*d*.6)+'px,'+(Math.sin(m)*d*.6-20)+'px) rotate('+rot*.5+'deg)',opacity:1,offset:.45},{transform:'translate('+Math.cos(m)*d+'px,'+(Math.sin(m)*d+120)+'px) rotate('+rot+'deg) scale(.6)',opacity:0}],{duration:900,easing:'cubic-bezier(.15,.7,.4,1)'})}
        /* glitter */
        const C=['#ED6A5E','#E8A6D6','#FFD3EE','#F6C453','#FFFFFF','#FF8FC7'],T=['st','st','ht','dt',''];
        const GL=(box.dataset.glitter||'').split(',').map(s=>s.trim()).filter(Boolean),GS=+(box.dataset.glitterSize||22);
        for(let i=0;i<(box.dataset.burst?22:70);i++){const g=document.createElement('i'),t=T[i%T.length];let s=t==='st'?8+Math.random()*10:t==='ht'?8+Math.random()*8:3+Math.random()*5;
          if(GL.length){s=GS*(.5+Math.random()*.9);g.className='kv-ha-gl kv-ha-img';g.style.cssText='--s:'+s.toFixed(1)+'px;background:url("'+GL[i%GL.length]+'") center/contain no-repeat'}
          else{g.className='kv-ha-gl '+t;g.style.cssText='--s:'+s.toFixed(1)+'px;--c:'+C[i%C.length]+';box-shadow:0 0 6px '+C[i%C.length]}fx.append(g);
          const a=Math.random()*Math.PI*2,v=80+Math.random()*170,x=Math.cos(a)*v,y=Math.sin(a)*v-60,fall=140+Math.random()*160,rot=Math.random()*720-360,dur=1100+Math.random()*900;
          A(g,[{transform:'translate(0,0) rotate(0) scale(.4)',opacity:1},{transform:'translate('+x*.75+'px,'+y*.75+'px) rotate('+rot*.4+'deg) scale(1)',opacity:1,offset:.3},{transform:'translate('+x+'px,'+(y+fall)+'px) rotate('+rot+'deg) scale(.8)',opacity:0}],{duration:dur,easing:'cubic-bezier(.1,.6,.4,1)',delay:Math.random()*80})}
        if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}};
      const set=on=>{if(single&&on)box.querySelectorAll('.kv-ha.on').forEach(o=>{o.classList.remove('on');o.querySelector('.kv-ha-btn').setAttribute('aria-expanded','false')});
        w.classList.toggle('on',on);b.setAttribute('aria-expanded',on);
        clearTimeout(w._t);
        if(on){const OC=(box.dataset.openColors||'').split(',').map(x=>x.trim()).filter(Boolean);if(OC.length)w.style.setProperty('--ha-open',OC[Math.floor(Math.random()*OC.length)]);if(box.dataset.pop!=='grow')boom();burst.innerHTML='';if(relight)w._t=setTimeout(()=>set(false),relight+600)}
        else if(box.dataset.pop==='grow'&&!w._popping){/* grow version: the big heart pops and vanishes, then a new heart (new question, new caption) appears */
          w._popping=1;if(keep){kept.add(cur);toPile(b,list[cur]);w.classList.add('kv-ha-keepout')}w.style.setProperty('--dx',(w._dir||(side?1:-1))*60+'px');w._dir=0;w.classList.add('on','kv-ha-out');
          {const big=b.offsetWidth,bx=document.createElement('div');bx.className='kv-ha-burst kv-ha-pophearts';fx.append(bx);/* stars (like the timeline stars): coral and pink with a thin dark outline, spring out, twinkle and fade */
            const STI=(box.dataset.stars||'').split(',').map(x=>x.trim()).filter(Boolean).sort(()=>Math.random()-.5),SP='M12 1.5l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.6l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z',SC=['#ED6A5E','#E8A6D6','#ED6A5E','#F6C453'];
            for(let q=0;q<(STI.length?26:16);q++){const st=document.createElement('i'),s=STI.length?12+Math.random()*16:12+Math.random()*18,ang=q/16*Math.PI*2+Math.random()*.35,v=big*(.6+Math.random()*.55),x=Math.cos(ang)*v,y=Math.sin(ang)*v*.8;
              st.className='kv-ha-star';st.style.cssText='width:'+s.toFixed(0)+'px;height:'+s.toFixed(0)+'px';st.innerHTML=STI.length?'<img alt="" src="'+STI[q%STI.length]+'">':'<svg viewBox="0 0 24 24"><path d="'+SP+'" fill="'+SC[q%SC.length]+'"/></svg>';bx.append(st);
              const rot=Math.random()*300-150,fall=big*(.35+Math.random()*.35);st.animate([{transform:'translate(0,0) scale(.2) rotate(0deg)',opacity:1},{transform:'translate('+x*.9+'px,'+y*.9+'px) scale(1.15) rotate('+rot*.3+'deg)',opacity:1,offset:.18},{transform:'translate('+x+'px,'+(y+fall*.35)+'px) scale(1) rotate('+rot*.6+'deg)',opacity:1,offset:.6},{transform:'translate('+x*1.05+'px,'+(y+fall*.75)+'px) scale(.9) rotate('+rot*.85+'deg)',opacity:.55,offset:.8},{transform:'translate('+x*1.08+'px,'+(y+fall)+'px) scale(.75) rotate('+rot+'deg)',opacity:0}],{duration:1600+Math.random()*600,easing:'cubic-bezier(.2,.8,.4,1)'})}
            setTimeout(()=>bx.remove(),3100)}setTimeout(()=>{w.classList.remove('on','kv-ha-out','kv-ha-keepout');w._popping=0;
            const L=labels.length>1?labels.filter(x=>x!==w.querySelector('span').textContent):labels;w.querySelector('span').textContent=L[Math.floor(Math.random()*L.length)];
            if(list.length>slots||keep){const n=draw();shown.delete(cur);shown.add(n);cur=n;fill(w,list[n],side)}
            /* the new heart lands somewhere new */w.style.setProperty('--f',(GRID&&w._col!=null?gf(w._col):Math.random()).toFixed(2));w.style.setProperty('--rot',(Math.random()*28-14).toFixed(1)+'deg');if(innerWidth<768)w.style.setProperty('--hs',(Math.random()<.4?46+Math.random()*20:68+Math.random()*44).toFixed(0)+'px');w.style.setProperty('--big','min('+(64+Math.random()*18).toFixed(0)+'vw,'+(300+Math.random()*80).toFixed(0)+'px)');
            w.classList.remove('relit');void w.offsetWidth;w.classList.add('relit')},270)}
        else if(!w._popping){/* the heart relights, usually with a different message behind it */
          w.classList.remove('pop','relit');void w.offsetWidth;w.classList.add('relit');
          if(list.length>slots){const n=draw();shown.delete(cur);shown.add(n);cur=n;setTimeout(()=>{if(!w.classList.contains('on'))fill(w,list[n],side)},560)}}};
      b.addEventListener('click',()=>set(box.dataset.pop==='grow'?!w.classList.contains('on'):true));
      if(box.dataset.pop==='grow'){let sx=null;b.addEventListener('touchstart',e=>{sx=w.classList.contains('on')?e.touches[0].clientX:null},{passive:true});
        b.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>40){w._dir=dx>0?1:-1;w._swiped=Date.now();set(false)}},{passive:true});
        b.addEventListener('click',e=>{if(w._swiped&&Date.now()-w._swiped<500)e.stopImmediatePropagation()},true)}msg.addEventListener('click',()=>set(false));
      box.append(w)});
    /* grid scatter: about GC hearts per row, each dropped somewhere random inside its own cell, so it looks scattered but even */
    if(GRID){box.classList.add('kv-ha-gridmode');const ws=[...box.querySelectorAll(':scope>.kv-ha')],rh=innerWidth<768?112:150,rows=Math.ceil(ws.length/GC);
      ws.forEach((w,i)=>{const r=Math.floor(i/GC),c=(i%GC+(r%2?1:0))%GC;w._col=c;w.style.setProperty('--f',gf(c).toFixed(2));w.style.top=(r*rh+Math.random()*rh*.3).toFixed(0)+'px'});
      box.style.setProperty('--gh',(rows*rh+rh*.55).toFixed(0)+'px')}
  };
  document.querySelectorAll('.kv-howabout').forEach(box=>{
    if(box.dataset.ready)return;box.dataset.ready=1;box.style.setProperty('--ha-heart',H);box.style.setProperty('--ha-star','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M10 0l2.2 7.8L20 10l-7.8 2.2L10 20l-2.2-7.8L0 10l7.8-2.2z"/></svg>')+'")');
    const ps=[...box.querySelectorAll(':scope>p')].map(p=>({msg:p.innerHTML,stickers:[]}));
    if(box.dataset.pop==='grow')box.classList.add('kv-ha-grow');
    if(box.dataset.burst)setTimeout(()=>{if(+box.dataset.burstFrames>1)(new Image).src=box.dataset.burst;else burstBlob(box)},1200);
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
