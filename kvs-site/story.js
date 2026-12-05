/* Kill Vanilla Studio scroll story (homepage):
   1. the section above (your headline) fills the screen with a small glowing heart (placed where the Code Block sits)
   2. scrolling grows the heart until your first effect fills the screen
   3. every next effect (and finally your photo) opens through a glowing heart on top of the last, with its title
   4. your photo fills the screen
   5. it shrinks to the left half (rounded) while the next section ("Hi, I'm Bea") scrolls up beside it
   Code Block in its own section, between the headline and the Bea section:
   <div class="kv-story" data-from="/effects-gallery" data-items="Rolodex Gallery, Scatter Moodboard, Scroll Pull Gallery, Infinite Drift & Drag" data-photo="IMAGE URL"></div>
   data-start="heading": the heart grows from a pinpoint in the middle of the headline; data-start="under": it starts just under the headline.
   No data-photo: the next section simply slides up over the gallery.
   Optional: data-side (right, or left: which half the photo settles in), data-each (screens of scrolling per effect, 2), data-reveal (screens for the heart, 1), data-glow (#E8A6D6), data-radius (30), data-titles="off"
   Flashing gallery instead: data-flash="300" (speed in ms) with data-images="link, link, ..." (or data-from a blog) */
(()=>{
  const m=document.querySelector('.kv-story');if(!m)return;
  const ds=m.dataset,S=m.closest('.page-section');if(!S)return;
  const A=S.previousElementSibling&&S.previousElementSibling.matches('.page-section')?S.previousElementSibling:null;
  const B=S.nextElementSibling&&S.nextElementSibling.matches('.page-section')?S.nextElementSibling:null;
  const num=(v,d)=>{const n=parseFloat(v);return isNaN(n)?d:n},clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const EACH=num(ds.each,ds.flash?.8:2),REV=num(ds.reveal,1),PHOTO=.4,R=num(ds.radius,30),GAP=24,GLOW=ds.glow||'#E8A6D6';
  const HEART="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 90'%3E%3Cpath d='M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z'/%3E%3C/svg%3E\")";
  const edit=()=>document.body.classList.contains('sqs-edit-mode-active');
  const want=(ds.items||'').split(',').map(t=>t.trim().toLowerCase()).filter(Boolean);
  const load=async()=>{const src=(innerWidth<768&&ds.imagesMobile)?ds.imagesMobile:ds.images;if(src)return src.split(',').map(u=>u.trim()).filter(Boolean).map(src=>({src,title:''}));let items=[];try{const j=await fetch((ds.from||'/effects-gallery').replace(/\/$/,'')+'?format=json').then(r=>r.json());items=(j.items||[]).filter(i=>i.assetUrl)}catch(e){}
    if(want.length)items=want.map(w=>items.find(i=>(i.title||'').trim().toLowerCase()===w)).filter(Boolean);return items.map(i=>({src:i.assetUrl,title:i.title}))};
  load().then(list=>{if(!list.length)return;
    const PH=!!ds.photo,FL=ds.flash?num(ds.flash,300):0,N=FL?1:list.length;
    /* the layer that holds still on screen: headline underneath, effects through the heart, then the photo */
    const O=document.createElement('div');O.className='kvs-o';
    const L=document.createElement('div');L.className='kvs-l';
    const E=document.createElement('div');E.className='kvs-e';
    const imgs=list.map((it,i)=>{const w=document.createElement('div');w.className='kvs-i';const im=new Image();im.src=it.src;im.alt=it.title||'';im.decoding='async';if(i>1&&!FL)im.loading='lazy';if(FL)im.onerror=()=>{const j=imgs.indexOf(w);if(j>-1&&imgs.length>1){imgs.splice(j,1);w.remove()}};w.append(im);if(!FL&&ds.titles!=='off'&&it.title){const c=document.createElement('span');c.className='kvs-t';c.textContent=it.title;w.append(c)}E.append(w);return w});
    if(FL){E.classList.add('kvs-flash');let k=0;imgs.forEach((w,i)=>w.classList.toggle('on',!i));setInterval(()=>{if(!on||!vis)return;k%=imgs.length;imgs[k].classList.remove('on');k=(k+1)%imgs.length;imgs[k].classList.add('on')},FL)}
    const P=document.createElement('div');P.className='kvs-p';const pi=new Image();pi.src=ds.photo||'';pi.alt=ds.photoAlt||'';P.append(pi);
    const G=document.createElement('div');G.className='kvs-g';G.style.setProperty('--g',GLOW);G.innerHTML='<svg class="kvs-gl" viewBox="0 0 100 90" preserveAspectRatio="none"><path d="M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z"/></svg><svg class="kvs-ln" viewBox="0 0 100 90" preserveAspectRatio="none"><path d="M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z"/></svg>';
    const sp=document.createElement('div');sp.className='kvs-sp';
    let on=false,mark=null,vis=false;
    let BR=null;
    const setup=()=>{if(on||edit())return;on=true;{const hb=m.closest('.fe-block')||m,r=hb.getBoundingClientRect(),sr=S.getBoundingClientRect();BR=r.width>0?{cx:r.left+r.width/2,cy:r.top-sr.top+r.height/2,s:Math.max(60,Math.min(r.width,r.height/.9))}:null}mark=document.createComment('kv-story');S.before(mark);
      S.classList.add('kvs-hidden');if(A){L.append(A);A.classList.add('kvs-a')}L.append(E,G,P);O.append(L,sp);mark.after(O);place();size();paint()};
    const teardown=()=>{if(!on)return;on=false;if(B)B.classList.remove('kvs-over','kvs-hold');if(C)C.classList.remove('kvs-cover');if(A){A.classList.remove('kvs-a');mark.before(A)}S.classList.remove('kvs-hidden');if(B)S.after(B);if(C&&B)B.after(C);O.remove();mark.remove()};
    const mob=()=>innerWidth<768;
    /* the next section: with a photo it sits beside it; without one it slides up over the gallery */
    /* data-pin-photo: the photo in the next section stays put while its text scrolls, until the section ends */
    /* data-pin-photo: the photo in the next section holds in the middle of the screen for a short scroll (data-pin-length,
       0.35 screens), then carries on up. No extra space: the section after slides over it instead of pushing it. Desktop only. */
    if(B&&ds.pinPhoto!=null){let best=null,ba=0;B.querySelectorAll('.fe-block').forEach(fb=>{const i=fb.querySelector('img');if(!i)return;const r=fb.getBoundingClientRect(),ar=r.width*r.height+1;if(ar>ba){ba=ar;best=fb}});
      
      if(best){let lim=null;const len=num(ds.pinLength,.2);
        const measure=()=>{best.style.transform='';const br=B.getBoundingClientRect(),fr=best.getBoundingClientRect();lim={top:fr.top-br.top,h:fr.height,room:br.bottom-fr.bottom}};
        const hold=()=>{if(!lim||innerWidth<768||document.body.classList.contains('sqs-edit-mode-active')){best.style.transform='';return}
          const H=innerHeight,br=B.getBoundingClientRect();if(br.bottom<-200||br.top>H)return;const h=document.querySelector('#header'),hb=Math.max(0,h?h.getBoundingClientRect().bottom:0);
          const mid=Math.max(hb+num(ds.pinPhoto,24),(H-lim.h)/2+hb/2),nat=br.top+lim.top;
          best.style.transform='translateY('+Math.min(H*len,Math.max(0,lim.room-num(ds.pinPhoto,24)),Math.max(0,mid-nat)).toFixed(1)+'px)'};
        best.classList.add('kvs-drift');B.classList.add('kvs-pinsrc');measure();
        addEventListener('resize',()=>{measure();hold()});addEventListener('load',()=>{measure();hold()});
        let hr=0;addEventListener('scroll',()=>{if(!hr)hr=requestAnimationFrame(()=>{hr=0;hold()})},{passive:true});hold()}}
    const C=B&&ds.pinCover!=null&&B.nextElementSibling&&B.nextElementSibling.matches('.page-section')?B.nextElementSibling:null;
    const place=()=>{if(!B)return;B.classList.toggle('kvs-over',!PH);(PH&&mob())?O.after(B):O.append(B);
      /* desktop: the Bea section holds still once its bottom reaches the screen, and the next section slides over it */
      if(C){if(!mob()&&!PH){B.after(C);C.classList.add('kvs-cover');B.classList.add('kvs-hold')}else{C.classList.remove('kvs-cover');B.classList.remove('kvs-hold');(B.parentNode===O?O:B).after(C)}}};
    let HD=null;const head=()=>{HD=null;if(!ds.start||!A)return;const h=A.querySelector('h1,h2,h3');if(!h)return;const r=h.getBoundingClientRect(),l=L.getBoundingClientRect();HD={cx:r.left-l.left+r.width/2,cy:r.top-l.top+r.height/2,b:r.bottom-l.top}};
    const size=()=>{if(!on)return;head();const H=innerHeight;if(B&&C)B.style.setProperty('--kvs-hold-top',Math.min(0,H-B.offsetHeight)+'px');sp.style.height=(H*(REV+N*EACH+(PH?PHOTO:0)))+'px'};
    const hb=()=>{const h=document.querySelector('#header');return h&&/fixed|sticky/.test(getComputedStyle(h).position)?h.getBoundingClientRect().bottom:0};
    let st=null,sraf=0;const paint=()=>{if(!on)return;const H=innerHeight,W=innerWidth,o=O.getBoundingClientRect(),tg=-o.top/H;
      /* glide towards the scroll position so wheel steps don't jump */
      if(st===null||Math.abs(tg-st)>3)st=tg;else st+=(tg-st)*.16;if(Math.abs(tg-st)>.0008){if(!sraf)sraf=requestAnimationFrame(()=>{sraf=0;paint()})}else st=tg;const t=st;
      /* hold the layer on screen (like sticky) until the Bea section has scrolled past */
      /* the layer is pinned with position:sticky (smooth, no lag) */
      /* 1-2: the heart grows from where the Code Block sat */
      const pr=clamp(t/REV),k=pr<.5?4*pr*pr*pr:1-Math.pow(-2*pr+2,3)/2;
      let cx=BR&&!ds.y?BR.cx:W/2,cy=ds.y?H*num(ds.y,82)/100:BR?BR.cy:H*.82,s0=ds.size?num(ds.size,190):BR?BR.s:(mob()?140:190);if(HD){cx=HD.cx;cy=ds.start==='under'?HD.b+(ds.size?num(ds.size,0):(mob()?110:150))*.5+24:HD.cy;s0=ds.start==='under'?(ds.size?num(ds.size,150):(mob()?110:150)):num(ds.size,2)}const far=Math.max(Math.hypot(cx,cy),Math.hypot(W-cx,cy),Math.hypot(cx,H-cy),Math.hypot(W-cx,H-cy))*3.2;
      const kk=.5-.5*Math.cos(Math.PI*pr),sz=s0*Math.pow(far/s0,kk),hh=sz*.9,y=cy-hh*.46;
      if(pr<1){E.style.webkitMaskImage=E.style.maskImage=HEART;E.style.webkitMaskSize=E.style.maskSize=sz+'px '+hh+'px';E.style.webkitMaskPosition=E.style.maskPosition=(cx-sz/2)+'px '+y+'px';
        G.style.cssText='left:'+(cx-sz/2)+'px;top:'+y+'px;width:'+sz+'px;height:'+hh+'px;opacity:'+(sz>W*1.5?0:sz>W*.9?(W*1.5-sz)/(W*.6):1)+(sz>W*1.5?';display:none':'')}
      else{E.style.webkitMaskImage=E.style.maskImage='none'}
      if(A)A.style.opacity=pr<1?1:0;
      {const hd=document.querySelector('#header'),ti=hd&&hd.querySelector('.header-title');if(ti){const r=ti.getBoundingClientRect(),tx=r.left+r.width/2,ty=r.top+r.height/2;
        let lt=pr>=1||(tx>cx-sz*.3&&tx<cx+sz*.3&&ty>y+hh*.18&&ty<y+hh*.7);if(B&&B.getBoundingClientRect().top<ty)lt=false;hd.classList.toggle('kv-title-light',lt)}}
      /* 3: every next effect opens through a heart on top of the one before */
      const te=(t-REV)/EACH,ez=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,O0=.45;
      const big=Math.max(Math.hypot(W,H))*3.2,hcx=W/2,hcy=H*.55,s1=mob()?120:170;
      const mask=(el,q)=>{if(q<=0||q>=1){el.style.webkitMaskImage=el.style.maskImage='none';return}const z=s1+(big-s1)*ez(q),zh=z*.9;
        el.style.webkitMaskImage=el.style.maskImage=HEART;el.style.webkitMaskRepeat=el.style.maskRepeat='no-repeat';el.style.webkitMaskSize=el.style.maskSize=z+'px '+zh+'px';el.style.webkitMaskPosition=el.style.maskPosition=(hcx-z/2)+'px '+(hcy-zh*.46)+'px';
        const go=z>W*1.6?0:q>.35?Math.max(0,1-(q-.35)/.25):1;G.style.cssText='z-index:6;left:'+(hcx-z/2)+'px;top:'+(hcy-zh*.46)+'px;width:'+z+'px;height:'+zh+'px;opacity:'+go+(go?'':';display:none')};
      let gUsed=pr<1;
      vis=pr>0&&(PH?te<N:true);if(!FL)imgs.forEach((w,i)=>{w.style.zIndex=i+1;if(!i){w.style.opacity=1;return}const q=clamp((te-i+O0)/O0);w.style.opacity=q>0?1:0;mask(w,q);if(q>0&&q<1)gUsed=true});
      /* 4: your photo opens through the last heart */
      const tp=t-REV-N*EACH,qp=PH?clamp((te-N+O0)/O0):0,pin=qp>0?1:0;mask(P,qp);if(qp>0&&qp<1)gUsed=true;
      if(!gUsed)G.style.opacity=0;
      /* 5: then shrinks to the left half while the next section comes up */
      const sp1=clamp((tp-PHOTO)/1);const ks=sp1<.5?2*sp1*sp1:1-Math.pow(-2*sp1+2,2)/2;
      const top=hb()+GAP;let L1,T1,W1,H1;
      if(mob()){W1=W-GAP*2;H1=Math.min(H*.55,H-top-GAP);L1=GAP;T1=top}else{W1=W/2-GAP*1.5;H1=H-top-GAP;L1=(ds.side||'right')==='left'?GAP:W/2+GAP/2;T1=top}
      P.style.opacity=pin;P.style.left=(L1*ks)+'px';P.style.top=(T1*ks)+'px';P.style.width=(W+(W1-W)*ks)+'px';P.style.height=(H+(H1-H)*ks)+'px';P.style.borderRadius=(R*ks)+'px';
      E.style.opacity=qp>=1?0:1;
      L.style.background=sp1>0||pin>=1?'transparent':'';
    };
    /* the site title holds at the top until the heart has filled the screen, then scrolls away (homepage only) */
    const hdr=document.querySelector('#header');let hstate='';
    const titleHold=()=>{if(!hdr)return;if(!on||edit()){if(hstate){hdr.style.removeProperty('position');hdr.style.removeProperty('top');hstate=''}return}
      const endY=O.getBoundingClientRect().top+scrollY+REV*innerHeight;
      if(scrollY<endY){if(hstate!=='f'){hdr.style.setProperty('position','fixed','important');hdr.style.top='0px';hstate='f'}}
      else{const t=endY+'px';if(hstate!=='a'||hdr.style.top!==t){hdr.style.setProperty('position','absolute','important');hdr.style.top=t;hstate='a'}}};
    addEventListener('scroll',titleHold,{passive:true});addEventListener('resize',titleHold);
    let raf=0;addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})},{passive:true});
    let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(innerHeight-lh)<160)return;lw=innerWidth;lh=innerHeight;if(on)place();size();paint()});
    new MutationObserver(()=>{edit()?teardown():setup()}).observe(document.body,{attributes:true,attributeFilter:['class']});
    setup();titleHold();addEventListener('load',()=>{if(on){head();paint()}});if(document.fonts)document.fonts.ready.then(()=>{if(on){head();paint()}});
  });
})();
/* Drop-down About: on the page with the story, a link to data-drop (e.g. /about) in the page content opens that page's
   sections right under the section it sits in (slide down), pulled live from the page. data-drop-sections="2-6" picks which. */
(()=>{
  const m=document.querySelector('.kv-story[data-drop]');if(!m)return;
  const ds=m.dataset,to=ds.drop.replace(/\/$/,''),rg=(ds.dropSections||'2-6').split('-').map(n=>parseInt(n,10)),from=(rg[0]||2)-1,upto=(rg[1]||rg[0]||6)-1;
  let box=null,busy=false,open=false;
  const fix=root=>root.querySelectorAll('img').forEach(i=>{const d=i.getAttribute('data-src');if(d&&(!i.getAttribute('src')||i.src.startsWith('data:'))){i.src=d+(d.includes('?')?'':'?format=1500w')}i.loading='lazy';i.style.opacity=1});
  const build=async()=>{const h=await fetch(to+'?nc='+Date.now()).then(r=>r.text());const d=new DOMParser().parseFromString(h,'text/html');
    const secs=[...(d.querySelector('#page')||d).querySelectorAll('.page-section')].slice(from,upto+1).filter(x=>ds.dropAll!=null||!(x.querySelector('.user-items-list')||(x.querySelector('.sqs-block-code')&&!x.querySelector('.sqs-block-html,.sqs-block-image,.sqs-block-accordion'))));
    box=document.createElement('div');box.className='kvd';const inner=document.createElement('div');inner.className='kvd-in';
    secs.forEach(s=>{s.querySelectorAll('script').forEach(x=>x.remove());inner.append(document.importNode(s,true))});
    const c=document.createElement('button');c.type='button';c.className='kvd-close';c.textContent=ds.dropClose||'Close my story ↑';c.onclick=()=>toggle(false);inner.append(c);
    box.append(inner);fix(box);
    /* accordions (e.g. "What you can expect") open and close here too */
    box.addEventListener('click',e=>{const b=e.target.closest('.accordion-item__click-target,[aria-expanded]');if(!b||!box.contains(b)||b.classList.contains('kvd-close'))return;const it=b.closest('.accordion-item');const dd=it&&it.querySelector('.accordion-item__dropdown');if(!dd)return;e.preventDefault();
      const on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on);dd.classList.toggle('accordion-item__dropdown--open',on);it.classList.toggle('accordion-item--open',on);dd.style.height=on?'auto':'0px';dd.style.visibility=on?'visible':'';dd.style.opacity=on?1:''});
    return box};
  const toggle=async(want,anchor)=>{if(busy)return;busy=true;
    try{if(!box){const sec=anchor&&anchor.closest('.page-section');if(!sec){busy=false;return}await build();const o=sec.closest('.kvs-o');(o||sec).after(box)}
      const go=want===undefined?!open:want;const H=box.firstChild.scrollHeight;
      if(go){box.style.height='0px';box.offsetHeight;box.style.height=H+'px';open=true;
        setTimeout(()=>{if(open)box.style.height='auto'},900);
        setTimeout(()=>{const y=box.getBoundingClientRect().top+scrollY-(innerHeight*.15);scrollTo({top:y,behavior:'smooth'})},120)}
      else{box.style.height=box.offsetHeight+'px';box.offsetHeight;box.style.height='0px';open=false;
        const y=box.getBoundingClientRect().top+scrollY-innerHeight*.6;scrollTo({top:Math.max(0,y),behavior:'smooth'})}
    }catch(e){location.href=to}
    busy=false};
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||document.body.classList.contains('sqs-edit-mode-active'))return;
    if(!a.closest('#page')||a.closest('header')||a.closest('.kvd'))return;
    let u;try{u=new URL(a.href,location.href)}catch(x){return}
    if(u.origin!==location.origin||u.pathname.replace(/\/$/,'')!==to||(ds.heartLink||'').replace(/\/$/,'')===to)return;
    e.preventDefault();toggle(undefined,a)},true);
})();
/* Heart zoom link: data-heart-link="/about" on the story block. A link to that page in the page content turns the photo in
   its section (or data-heart-photo) into a heart that zooms out to fill the screen, then opens the page (About starts on that photo). */
(()=>{
  const m=document.querySelector('.kv-story[data-heart-link]');if(!m)return;
  const ds=m.dataset,to=ds.heartLink.replace(/\/$/,''),glow=ds.glow||'#E8A6D6',touch=matchMedia('(hover:none)').matches,ms=parseFloat(touch&&ds.heartSpeedMobile||ds.heartSpeed)||(touch?800:1200);
  /* fetch the page ahead of time so it opens straight away */
  const pre=()=>{if(document.querySelector('link[data-kvs-pre]'))return;const l=document.createElement('link');l.rel='prefetch';l.href=to;l.dataset.kvsPre='1';document.head.append(l)};if('requestIdleCallback' in window)requestIdleCallback(pre,{timeout:3000});else setTimeout(pre,1500);
  let went=false;const go=h=>{if(!went){went=true;location.href=h}};addEventListener('pageshow',()=>{went=false});
  const HEART="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 90'%3E%3Cpath d='M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z'/%3E%3C/svg%3E\")";
  let ov=null;const clear=()=>{if(ov){ov.remove();ov=null}};addEventListener('pageshow',clear);
  const pick=a=>{const sec=a.closest('.page-section');if(!sec)return null;let best=null,ba=0;sec.querySelectorAll('img').forEach(i=>{const r=i.getBoundingClientRect(),ar=r.width*r.height;if(ar>ba&&r.width>40){ba=ar;best=i}});return best};
  /* phones: open on the first tap (iPhones sometimes swallow taps on hover-styled buttons) */
  {let ts=null;document.addEventListener('touchstart',e=>{const t=e.touches[0];ts={x:t.clientX,y:t.clientY,t:Date.now(),a:e.target.closest&&e.target.closest('a[href]')}},{passive:true,capture:true});
   document.addEventListener('touchend',e=>{const s=ts;ts=null;if(!s||!s.a||document.body.classList.contains('sqs-edit-mode-active'))return;const t=e.changedTouches[0];if(Math.hypot(t.clientX-s.x,t.clientY-s.y)>12||Date.now()-s.t>600)return;
     let u;try{u=new URL(s.a.href,location.href)}catch(x){return}if(u.origin!==location.origin||u.pathname.replace(/\/$/,'')!==to||!s.a.closest('#page')||s.a.closest('header'))return;
     e.preventDefault();s.a.click()},{passive:false,capture:true})}
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||document.body.classList.contains('sqs-edit-mode-active'))return;
    if(!a.closest('#page')||a.closest('header'))return;
    let u;try{u=new URL(a.href,location.href)}catch(x){return}
    if(u.origin!==location.origin||u.pathname.replace(/\/$/,'')!==to)return;
    e.preventDefault();e.stopImmediatePropagation();clear();
    const W=innerWidth,H=innerHeight,img=pick(a);
    const r=img?img.getBoundingClientRect():{left:e.clientX-60,top:e.clientY-60,width:120,height:120};
    const src=ds.heartPhoto||(img&&(img.currentSrc||img.src))||'';
    ov=document.createElement('div');ov.className='kvs-hl';
    ov.innerHTML='<div class="kvs-hl-p"><img alt="" src="'+src.replace(/"/g,'&quot;')+'"></div><svg viewBox="0 0 100 90" preserveAspectRatio="none"><path d="M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z"/></svg>';
    ov.style.setProperty('--g',glow);document.body.append(ov);const p=ov.firstChild,g=ov.lastChild;
    p.style.webkitMaskImage=p.style.maskImage=HEART;
    if(((innerWidth<768&&ds.heartShapeMobile)?ds.heartShapeMobile:ds.heartShape)==='none'){
      /* plain expand: your picture grows from where it sits to fill the screen, corners straightening as it goes */
      p.style.webkitMaskImage=p.style.maskImage='none';g.style.display='none';
      const rad=parseFloat(getComputedStyle(img||document.body).borderRadius)||20,t0=performance.now(),ez=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
      const step=now=>{if(!ov)return;const q=Math.min(1,(now-t0)/ms),k=ez(q);
        p.style.left=(r.left*(1-k))+'px';p.style.top=(r.top*(1-k))+'px';p.style.width=(r.width+(W-r.width)*k)+'px';p.style.height=(r.height+(H-r.height)*k)+'px';p.style.borderRadius=(rad*(1-k))+'px';
        if(q>=.55)go(a.href);if(q<1)requestAnimationFrame(step)};
      requestAnimationFrame(step);return}
    /* the About page's opening view (your photo, full screen) shows through a heart that grows from the middle of your picture;
       the picture itself doesn't move */
    p.style.cssText+=';left:0;top:0;width:'+W+'px;height:'+H+'px';
    const cx=r.left+r.width/2,cy=r.top+r.height/2,s0=8,far=Math.max(Math.hypot(cx,cy),Math.hypot(W-cx,cy),Math.hypot(cx,H-cy),Math.hypot(W-cx,H-cy))*3.2,t0=performance.now(),ez=x=>.5-.5*Math.cos(Math.PI*x);
    const step=now=>{if(!ov)return;const q=Math.min(1,(now-t0)/ms),z=s0*Math.pow(far/s0,ez(q)),zh=z*.9,x=cx-z/2,y=cy-zh*.5;
      p.style.webkitMaskSize=p.style.maskSize=z+'px '+zh+'px';p.style.webkitMaskPosition=p.style.maskPosition=x+'px '+y+'px';
      g.style.cssText='left:'+x+'px;top:'+y+'px;width:'+z+'px;height:'+zh+'px;opacity:'+(z>W*1.3?0:z>W*.9?(W*1.3-z)/(W*.4):1);
      if(q>=.55)go(a.href);if(q<1)requestAnimationFrame(step);else{p.style.webkitMaskImage=p.style.maskImage='none'}};
    requestAnimationFrame(step);
  },true);
})();
/* Other pages: the site title holds while the first (hero) section is on screen, then scrolls away.
   Over a photo (the About arrival photo) the title turns white. */
(()=>{
  if(document.querySelector('.kv-story'))return;
  const hd=document.querySelector('#header');if(!hd)return;
  let st='',HH=0;
  const first=()=>document.querySelector('#sections > .page-section, main .page-section, .page-section');
  const run=()=>{
    if(document.body.classList.contains('sqs-edit-mode-active')){if(st){hd.style.removeProperty('position');hd.style.removeProperty('top');st=''}hd.classList.remove('kv-title-light');return}
    const f=first();if(!f)return;if(!HH)HH=hd.offsetHeight;
    const end=f.getBoundingClientRect().bottom+scrollY-HH;
    if(scrollY<end){if(st!=='f'){hd.style.setProperty('position','fixed','important');hd.style.top='0px';st='f'}}
    else{const t=Math.max(0,end)+'px';if(st!=='a'||hd.style.top!==t){hd.style.setProperty('position','absolute','important');hd.style.top=t;st='a'}}
    /* white title while a photo sits behind it */
    const ti=[...hd.querySelectorAll('.header-title')].find(e=>e.offsetWidth);let light=false;
    if(ti){const a=ti.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2;
      const imgs=[...document.querySelectorAll('.sh-img, .section-background img, .section-background video, [class*="scrawl"] [style*="background-image"]')];
      const hit=e=>{const b=e.getBoundingClientRect();if(!(b.width&&b.left<x&&b.right>x&&b.top<y&&b.bottom>y))return false;{const wn=e.closest('.sz-win'),tn=wn&&wn.querySelector('.sz-tint');if(tn&&getComputedStyle(tn).display!=='none'&&parseFloat(getComputedStyle(tn).opacity)>.5)return false}let p=e;while(p&&p!==document.body){const c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden'||parseFloat(c.opacity)<.3)return false;p=p.parentElement}return true};
      /* an image counts only if nothing solid sits between it and the title */
      const blocks=[...document.querySelectorAll('#sections > .page-section, .page-section')];
      light=imgs.some(e=>{if(!hit(e))return false;const sec=e.closest('.page-section');return !blocks.some(s=>s!==sec&&!s.contains(e)&&!(sec&&sec.contains(s))&&(()=>{const b=s.getBoundingClientRect();return b.top<y&&b.bottom>y&&getComputedStyle(s).position!=='static'&&+getComputedStyle(s).zIndex>(+getComputedStyle(sec||s).zIndex||0)})())})}
    hd.classList.toggle('kv-title-light',light)};
  let r=0;const go=()=>{if(!r)r=requestAnimationFrame(()=>requestAnimationFrame(()=>{r=0;run()}))};
  addEventListener('scroll',go,{passive:true});addEventListener('resize',()=>{HH=0;go()});addEventListener('load',go);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
