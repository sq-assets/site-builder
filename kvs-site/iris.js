/* Kill Vanilla Studio heart iris: clicking a reel image or a menu link grows a pink heart from the click until it fills the screen,
   then the new page opens with the heart shrinking away to reveal it. Load this in the HEADER so the reveal starts on the first frame.
   Settings on the script tag: data-links (which links use it), data-color, data-glow, data-speed (ms). */
(()=>{
  const me=document.currentScript,ds=(me&&me.dataset)||{};
  /* data-preview="on": only runs for someone who opened the site with ?iris-preview (turn off again with ?iris-preview=off) */
  if(ds.preview==='on'){try{const q=new URLSearchParams(location.search);if(q.has('iris-preview'))q.get('iris-preview')==='off'?localStorage.removeItem('kv-iris-preview'):localStorage.setItem('kv-iris-preview','1');if(!localStorage.getItem('kv-iris-preview'))return}catch(e){return}}
  const SEL=ds.links||'.kv-hpanel a,.rl-item a',COL=ds.color||'#E8A6D6',GLOW=ds.glow||'#ED6A5E',MS=parseFloat(ds.speed)||650,KEY='kv-iris';
  const st=document.createElement('style');
  st.textContent='.kv-iris{position:fixed;z-index:2147483600;left:0;top:0;width:120px;height:108px;margin:-54px 0 0 -60px;pointer-events:none;transform:scale(0);transition:transform '+MS+'ms cubic-bezier(.7,0,.25,1);will-change:transform}'+
    '.kv-iris svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 18px '+GLOW+')}.kv-iris path{fill:'+COL+'}';
  document.head.append(st);
  const cover=()=>Math.hypot(innerWidth,innerHeight)/42;
  const make=(x,y,s)=>{const h=document.createElement('div');h.className='kv-iris';h.setAttribute('aria-hidden','true');
    h.innerHTML='<svg viewBox="0 0 100 90"><path d="M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z"/></svg>';
    h.style.left=x+'px';h.style.top=y+'px';h.style.transition='none';h.style.transform='scale('+s+')';document.documentElement.append(h);return h};
  /* arriving: the page starts under a full heart, which shrinks away once the page is ready */
  let a=null;try{a=JSON.parse(sessionStorage.getItem(KEY)||'null');sessionStorage.removeItem(KEY)}catch(e){}
  if(a&&Date.now()-a.t<10000){const h=make(innerWidth/2,innerHeight/2,cover());
    const open=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{h.style.transition='';h.style.transform='scale(0)';setTimeout(()=>h.remove(),MS+80)}));
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',open);else open()}
  /* leaving: the heart grows from the click, then the next page opens */
  let going=0;
  document.addEventListener('click',e=>{
    const l=e.target.closest&&e.target.closest(SEL);
    if(!l||going||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||l.target==='_blank'||document.body.classList.contains('sqs-edit-mode-active'))return;
    let u;try{u=new URL(l.href,location.href)}catch(x){return}
    if(u.origin!==location.origin||(u.pathname===location.pathname&&u.search===location.search))return;
    e.preventDefault();e.stopPropagation();going=1;document.documentElement.classList.remove('kv-hopen');
    const h=make(e.clientX||innerWidth/2,e.clientY||innerHeight/2,0);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{h.style.transition='';h.style.transform='scale('+cover()+')'}));
    try{sessionStorage.setItem(KEY,JSON.stringify({t:Date.now()}))}catch(x){}
    setTimeout(()=>{(window.kvIrisGo||(x=>{location.href=x}))(u.href)},MS+30);
  },true); /* runs first, so it replaces the reel's own opening */
  /* coming back with the browser's back button: clear any heart left over */
  addEventListener('pageshow',ev=>{if(ev.persisted){going=0;document.querySelectorAll('.kv-iris').forEach(x=>x.remove())}});
})();
