/* Kill Vanilla Studio: site code that used to sit in the Footer. Each part runs on its own, so one can never stop another. */

/* ---- Bounce + flip offering cards ---- */
try{
(function(){
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var go=function(w){
    var fit=function(){if(w.dataset.full==='off')return;w.style.marginLeft='0';w.style.width=document.documentElement.clientWidth+'px';w.style.marginLeft=(-w.getBoundingClientRect().left)+'px'};fit();addEventListener('resize',fit);
    var cards=w.querySelectorAll('.kv-card'),tilts=(w.dataset.tilts||'-6,4,-3,5,-4,3').split(',');
    cards.forEach(function(c,i){
      c.style.setProperty('--r',(c.dataset.tilt||tilts[i%tilts.length])+'deg');c.style.setProperty('--d',(i*.18)+'s');
      c.addEventListener('click',function(e){if(matchMedia('(hover:none)').matches&&!c.classList.contains('kv-flipped')){e.preventDefault();cards.forEach(function(o){o.classList.remove('kv-flipped')});c.classList.add('kv-flipped')}});
    });
    if(!window.IntersectionObserver){w.classList.add('kv-go');return}
    new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){w.classList.add('kv-go');o.disconnect()}})},{threshold:.2}).observe(w);
  };
  document.querySelectorAll('.kv-flip').forEach(function(w){
    if(!w.dataset.collection){go(w);return}
    fetch(w.dataset.collection.replace(/\/$/,'')+'?format=json').then(function(r){return r.json()}).then(function(j){
      var more=w.dataset.more||'Find out more';
      w.innerHTML=(j.items||[]).slice(0,+(w.dataset.limit||6)).map(function(x){
        var ex=(x.excerpt||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),href=x.sourceUrl||x.fullUrl;
        if(ex.length>260)ex=ex.slice(0,ex.lastIndexOf(' ',255))+'…';
        if(href&&!/^(https?:|\/)/.test(href))href='/'+href;
        return '<a class="kv-card" href="'+esc(href)+'"><div class="kv-in"><div class="kv-front"><h3>'+esc(x.title)+'</h3>'+(x.assetUrl&&w.dataset.images!=='off'?'<img src="'+esc(x.assetUrl)+'" alt="'+esc(x.title)+' website on a laptop" loading="lazy">':'')+'</div><div class="kv-back"><h3>'+esc(x.title)+'</h3><p>'+esc(ex)+'</p><span class="kv-btn">'+esc(more)+' →</span></div></div></a>';
      }).join('');
      w.classList.toggle('kv-n2',w.children.length<=2);
      go(w);
    }).catch(function(){});
  });
})();

}catch(e){console.error("kvs: Bounce + flip offering cards",e)}

/* ---- Mobile video autoplay (sections with --video-autoplay:1) ---- */
try{
(()=>{
  const sections=()=>[...document.querySelectorAll('section.page-section')].filter(s=>getComputedStyle(s).getPropertyValue('--video-autoplay').trim()==='1');
  const seen=new WeakSet(),inView=new Set();
  const prep=v=>{v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.autoplay=true;
    ['muted','playsinline','webkit-playsinline','autoplay','loop'].forEach(a=>v.setAttribute(a,''));if(v.preload==='none')v.preload='metadata'};
  const play=v=>{prep(v);const p=v.play();if(p&&p.catch)p.catch(()=>{})};
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){inView.add(v);play(v)}else{inView.delete(v);v.pause()}}),{threshold:.15});
  const scan=()=>sections().forEach(s=>s.querySelectorAll('video').forEach(v=>{if(seen.has(v))return;seen.add(v);prep(v);io.observe(v);
    v.addEventListener('pause',()=>{if(inView.has(v)&&!document.hidden)setTimeout(()=>play(v),300)})}));
  const kick=()=>inView.forEach(play);
  ['touchend','click','keydown'].forEach(ev=>addEventListener(ev,kick,{passive:true}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
  scan();addEventListener('load',scan);
  let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(scan,250)}).observe(document.body,{childList:true,subtree:true});
})();

}catch(e){console.error("kvs: Mobile video autoplay (sections with --video-autoplay:1)",e)}

/* ---- Show more gallery on effects pages ---- */
try{
(function(){
  const POST_GALLERY={on:true,source:'/effects-gallery',title:'Show more',scroll:2,style:'--ip-img-w:520px;--ip-img-h:324px;--ip-img-w-mobile:300px;--ip-img-h-mobile:187px;--ip-height:80vh;--ip-height-mobile:55vh;--ip-name-color:#383838;--ip-max-scale:1.15;--ip-min-scale:.75'};
  let g=document.getElementById('ips-gallery'),own=null;
  const src0=POST_GALLERY.source.replace(/\/$/,'');
  if(!g&&POST_GALLERY.on&&location.pathname.startsWith(src0+'/')){
    const host=document.querySelector('main article.sections')||document.querySelector('main');
    if(host){own=document.createElement('div');own.className='ips-postwrap';g=document.createElement('div');g.id='ips-gallery';g.dataset.source=src0;g.dataset.scroll=POST_GALLERY.scroll;g.dataset.exclude='current';g.setAttribute('style',POST_GALLERY.style);if(POST_GALLERY.title){const h=document.createElement('h2');h.className='ips-more';h.textContent=POST_GALLERY.title;own.append(h)}own.append(g);host.append(own)}}
  if(!g)return;
  const cs=getComputedStyle(g),v=(n,d)=>{const x=parseFloat(cs.getPropertyValue(n));return isNaN(x)?d:x};
  const MIN=v('--ip-min-scale',.75),MAX=v('--ip-max-scale',1.35),GREY=v('--ip-grayscale-intensity',0),FADE=v('--ip-opacity-fade',0),FALL=v('--ip-falloff',420);
  const ds=g.dataset,SRC=(ds.source||'/blog').trim(),LIMIT=parseInt(ds.limit,10)||0;
  const V=ds.direction==='vertical',SCROLL=parseFloat(ds.scroll)||3,TRAVEL=parseFloat(ds.travel)||1,SMOOTH=.1,clamp=x=>Math.min(Math.max(x,0),1);
  const load=async()=>{let urls=[],off=null;for(let i=0;i<20;i++){const j=await (await fetch(SRC+'?format=json'+(off?'&offset='+off:''))).json();urls.push(...(j.items||[]).filter(t=>t.assetUrl).map(t=>({u:t.assetUrl,name:t.title||'',url:t.fullUrl||''})));if(!(j.pagination&&j.pagination.nextPage))break;off=j.pagination.nextPageOffset}if(ds.exclude==='current')urls=urls.filter(x=>x.url.replace(/\/$/,'')!==location.pathname.replace(/\/$/,''));return LIMIT?urls.slice(0,LIMIT):urls};
  load().then(urls=>{if(!urls.length)return;
    const track=document.createElement('div');track.className='ips-track';g.append(track);
    const sec=own||g.closest('.page-section');
    const lab=document.createElement('span');lab.className='ips-name';if(ds.names!=='off')g.append(lab);
    let mx=-1,my=-1;const OX=v('--ip-name-x',16),OY=v('--ip-name-y',16);
    const label=()=>{if(!lab.isConnected||mx<0)return;const el=document.elementFromPoint(mx,my),it=el&&el.closest&&el.closest('#ips-gallery .ips-item');
      if(it&&it.dataset.name){const r=g.getBoundingClientRect();lab.textContent=it.dataset.name;lab.style.transform='translate('+(mx-r.left+OX)+'px,'+(my-r.top+OY)+'px)';lab.classList.add('on')}else lab.classList.remove('on')};
    g.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;label()});
    g.addEventListener('pointerleave',()=>{mx=-1;lab.classList.remove('on')});
    let items=[],setW=0,W=0,cur=0,tgt=0,raf=null,start=0;
    const build=()=>{
      track.innerHTML='';items=[];
      const one=()=>urls.forEach(({u,name,url})=>{const d=document.createElement('div');d.className='ips-item';d.dataset.url=url;const im=document.createElement('img');im.src=u+(u.includes('?')||/\.(gif|webp)$/i.test(u)?'':'?format=750w');im.alt=name;d.dataset.name=name;d.append(im);track.append(d);items.push(d)});
      one();W=V?g.clientHeight:g.clientWidth;const gap=parseFloat(getComputedStyle(track)[V?'rowGap':'columnGap'])||0;
      setW=(V?track.scrollHeight:track.scrollWidth)+gap;
      const copies=Math.ceil((W*2+setW*TRAVEL)/setW)+1;for(let i=1;i<copies;i++)one();
      const first=items[0];start=W/2-(V?first.offsetHeight:first.offsetWidth)/2-setW;
    };
    const paint=()=>{
      const x=(start-cur*setW*TRAVEL).toFixed(1)+'px';track.style.transform=V?'translate(-50%,'+x+')':'translate('+x+',-50%)';
      const gr=g.getBoundingClientRect(),mid=(V?gr.top:gr.left)+W/2;
      items.forEach(it=>{const r=it.getBoundingClientRect(),lo=V?r.top-gr.top:r.left-gr.left,len=V?r.height:r.width;if(lo+len<-200||lo>W+200)return;
        const a=Math.min(1,Math.abs((V?r.top:r.left)+len/2-mid)/FALL);
        it.style.transform='scale('+(MAX-a*(MAX-MIN)).toFixed(3)+')';it.style.zIndex=Math.round(100*(1-a));
        if(GREY)it.style.filter='grayscale('+(a*GREY).toFixed(0)+'%)';if(FADE)it.style.opacity=(1-a*FADE).toFixed(3)});label();
    };
    const OPEN=(ds.open||'grow').toLowerCase(),GMS=parseFloat(ds.growSpeed)||1400;let growing=0;
    if(OPEN==='grow'&&!document.getElementById('ips-vt')){const st=document.createElement('style');st.id='ips-vt';st.textContent='@view-transition{navigation:auto}::view-transition-group(root){animation-duration:.6s}';document.head.append(st)}
    g.addEventListener('click',e=>{const it=e.target.closest('.ips-item');if(!it||!it.dataset.url||OPEN==='off'||growing||document.body.classList.contains('sqs-edit-mode-active'))return;
      const url=it.dataset.url;if(OPEN!=='grow'){location.href=url;return}growing=1;
      const im=it.querySelector('img'),r=it.getBoundingClientRect(),big=/\.(gif|webp)$/i.test(im.src.split('?')[0])?im.src.split('?')[0]:im.src.split('?')[0]+'?format=2500w';
      try{sessionStorage.setItem('rl-arrive',JSON.stringify({url:new URL(url,location.href).pathname,src:big,pos:'50% 50%',t:Date.now()}))}catch(x){}
      const gw=document.createElement('div'),gi=new Image();gw.className='ips-grow';gi.src=im.currentSrc||im.src;gw.append(gi);
      gw.style.cssText='top:'+r.top+'px;left:'+r.left+'px;width:'+r.width+'px;height:'+r.height+'px;border-radius:'+getComputedStyle(it).borderRadius+';--ips-gms:'+GMS+'ms';
      document.body.append(gw);const pre=new Image();pre.onload=()=>{gi.src=big};pre.src=big;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{gw.style.top=gw.style.left='0px';gw.style.width=innerWidth+'px';gw.style.height=innerHeight+'px';gw.style.borderRadius='0px'}));
      let done=0;const go=()=>{if(!done){done=1;location.href=url}};gw.addEventListener('transitionend',ev=>{if(ev.propertyName==='height')go()});setTimeout(go,GMS+400)});
    addEventListener('pageshow',ev=>{if(ev.persisted){growing=0;document.querySelectorAll('.ips-grow').forEach(x=>x.remove())}});
    const scene=document.createElement('div');scene.className='ips-scene';
    const size=()=>{if(scene.isConnected)scene.style.height=(sec.offsetHeight+innerHeight*SCROLL)+'px'};
    const tick=()=>{cur+=(tgt-cur)*SMOOTH;if(Math.abs(tgt-cur)<.0005)cur=tgt;paint();raf=cur!==tgt?requestAnimationFrame(tick):null};
    const update=()=>{tgt=scene.isConnected?clamp(-scene.getBoundingClientRect().top/(innerHeight*SCROLL)):0;if(!raf)raf=requestAnimationFrame(tick)};
    const check=()=>{if(!sec)return;const edit=document.body.classList.contains('sqs-edit-mode-active');
      if(edit&&scene.isConnected){scene.replaceWith(sec);update()}
      if(!edit&&!scene.isConnected){sec.classList.add('ips-sec');sec.before(scene);scene.append(sec);size();update()}};
    build();new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']});check();paint();
    addEventListener('scroll',update,{passive:true});
    addEventListener('resize',()=>{build();size();update();paint()});
  });
})();

}catch(e){console.error("kvs: Show more gallery on effects pages",e)}

/* ---- Credit line at the bottom of every page ---- */
try{(()=>{const put=()=>{if(document.getElementById('kvs-credit'))return;const c=document.createElement('div');c.id='kvs-credit';c.innerHTML='Website design &amp; development by Kill Vanilla Studio &nbsp;»&nbsp; <a href="mailto:bea@killvanillastudio.com">Contact</a>';(document.querySelector('footer')||document.body).append(c)};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',put):put()})();
}catch(e){console.error("kvs: Credit line at the bottom of every page",e)}

/* ---- Portfolio page: Show more buttons go to their effect pages ---- */
try{(()=>{const M={'b4374ed3b6912a429249':'infinite-drift-and-drag','bb45d42ca96a4506d669':'background-colour-scroll','701386539e0501b8ed6c':'navigation-colour-glow','5dcb96610afe6864c2bf':'alternative-gallery-scroll','298270bba53a9ab298d1':'wheel-menu','7ee8e78d11e55f1833ef':'flying-image-gallery','07ec2f416febd5403f57':'cursor-collage','9fa52aa632295d530841':'drag-and-drop','76676392276d41565f0a':'scroll-pull-gallery','b58890f6acad8c5d2807':'rolodex-gallery','21ca362398632b442ecf':'scatter-moodboard'};const go=()=>Object.entries(M).forEach(([id,s])=>{const a=document.querySelector('#block-'+id+' a');if(a){a.href='/effects-gallery/'+s;a.removeAttribute('target')}});document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()})();
}catch(e){console.error("kvs: Portfolio page: Show more buttons go to their effect pages",e)}

/* ---- Portfolio page, phones: blocks in row order ---- */
try{(()=>{const go=()=>{const s=document.querySelector('section[data-section-id="6afee9f555bc3e340be83b4a"]');if(!s)return;s.querySelectorAll('.fluid-engine>.fe-block').forEach(b=>{b.style.order=parseInt(getComputedStyle(b).gridRowStart,10)||0})};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go();addEventListener('resize',go)})();
}catch(e){console.error("kvs: Portfolio page, phones: blocks in row order",e)}

/* ---- Effects pages, phones: header height for the opening image ---- */
try{(()=>{const set=()=>{const h=document.querySelector('#header');if(h)document.documentElement.style.setProperty('--kv-hh',h.getBoundingClientRect().height+'px')};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',set):set();addEventListener('resize',set);addEventListener('load',set)})();
}catch(e){console.error("kvs: Effects pages, phones: header height for the opening image",e)}
