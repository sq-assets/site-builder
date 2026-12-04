/* "How about?" heart buttons. Code Block:
   <div class="kv-howabout"><p>not boring your clients to death</p><p>...</p></div>
   data-label="how about?" changes the button text; data-single="on" closes the others when one opens. */
(()=>{
  const D="M50 88C20 66 2 49 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 21-18 38-48 60z";
  const H='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90"><path d="'+D+'"/></svg>')+'")';
  document.querySelectorAll('.kv-howabout').forEach(box=>{
    if(box.dataset.ready)return;box.dataset.ready=1;box.style.setProperty('--ha-heart',H);
    const label=box.dataset.label||'how about?',single=box.dataset.single==='on';
    const msgs=[...box.querySelectorAll(':scope>p')];
    msgs.forEach(m=>{
      const w=document.createElement('div');w.className='kv-ha';
      w.innerHTML='<button type="button" class="kv-ha-btn" aria-expanded="false"><svg viewBox="0 0 100 90" preserveAspectRatio="none"><path d="'+D+'"/></svg><span></span><div class="kv-ha-burst"></div></button><div class="kv-ha-msg"><div><p></p></div></div>';
      w.querySelector('span').textContent=label;w.querySelector('.kv-ha-msg p').innerHTML=m.innerHTML;
      const b=w.querySelector('.kv-ha-btn'),burst=w.querySelector('.kv-ha-burst');
      b.addEventListener('click',()=>{
        const on=!w.classList.contains('on');
        if(single&&on)box.querySelectorAll('.kv-ha.on').forEach(o=>{o.classList.remove('on');o.querySelector('.kv-ha-btn').setAttribute('aria-expanded','false')});
        w.classList.toggle('on',on);b.setAttribute('aria-expanded',on);
        w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');
        if(on){burst.innerHTML='';for(let i=0;i<9;i++){const a=i/9*Math.PI*2+Math.random()*.4,r=70+Math.random()*50,h=document.createElement('i');h.style.cssText='--x:'+Math.cos(a)*r+'px;--y:'+Math.sin(a)*r+'px;--r:'+(Math.random()*90-45)+'deg';burst.append(h)}setTimeout(()=>burst.innerHTML='',800)}
      });
      box.insertBefore(w,m);m.remove()});
  });
})();
