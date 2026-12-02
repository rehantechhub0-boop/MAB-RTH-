/* MZG Connect — shared helpers: icons, header, footer, media fallback, lightbox, reveal, status */
const ADMIN_WA='923427883728';
const P={
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  wa:'<path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M9 8.5c.2 2.4 2.6 5 5.6 5.5l1.4-1.3-1.9-1.1-.9.7a4 4 0 0 1-2-2l.7-.9L10.8 7.5z"/>',
  pin:'<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star:'<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  shield:'<path d="M12 3 4 6v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  cake:'<path d="M4 21h16v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16c2 1.5 4 1.5 8 0s6-1.5 8 0M12 11V7M12 3.5c.6 1 .6 1.8 0 2.5-.6-.7-.6-1.5 0-2.5z"/>',
  scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  bag:'<path d="M5 8h14l1 13H4z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  sparkles:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  mobile:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
  utensils:'<path d="M7 2v9M4 2v6a3 3 0 0 0 6 0V2M7 11v11M17 22V2c-2.5 1.5-4 4.5-4 8v3h4"/>',
  gem:'<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M10 3l-2 6 4 12 4-12-2-6"/>',
  medical:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>',
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  store:'<path d="M3 9 5 4h14l2 5M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v8h14v-8"/>',
  nav:'<path d="m3 11 18-8-8 18-2-8z"/>',
  map:'<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
  zoom:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>'
};
const icon=(n,c='')=>`<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
const CAT_ICON={
  'bakery':'cake',
  'restaurant':'utensils',
  'pharmacy':'medical',
  'books':'book',
  'jewelry':'gem',
  'garments-bags':'bag',
  'fabrics':'scissors',
  'home-living':'home',
  'beauty-parlour':'sparkles',
  'mobile':'mobile',
  'all':'grid'
};
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const img=p=>encodeURI(p||'images/brand/logo.webp');
const mediaHTML=(src,alt,catSlug='all',caption='Verified Item',eager=false)=>{
  if(src){
    return `<img src="${img(src)}" alt="${esc(alt)}" ${eager?'':'loading="lazy"'}>`;
  }
  const ic=CAT_ICON[catSlug]||'store';
  return `<div class="im-ph">${icon(ic)}<span>${esc(caption)}</span></div>`;
};
const waLink=(b,msg)=>`https://wa.me/${(b&&b.whatsapp)||ADMIN_WA}?text=${encodeURIComponent(msg)}`;
const telLink=b=>b.phoneDisplay?`tel:${b.phoneDisplay.replace(/[^0-9+]/g,'')}`:`https://wa.me/${ADMIN_WA}`;
const mapCoords=b=>(b&&typeof b.lat==='number'&&typeof b.lng==='number')?`${b.lat.toFixed(4)}° N, ${b.lng.toFixed(4)}° E`:'Muzaffargarh, PK';
function shopStatus(b){
  const n=new Date(Date.now()+new Date().getTimezoneOffset()*6e4+5*36e5), m=n.getHours()*60+n.getMinutes();
  const o=b.openHour*60+(b.openMinute||0); let c=b.closeHour*60+(b.closeMinute||0); if(c<=o)c+=1440;
  const mm=m<o?m+1440:m; const open=(m>=o&&m<c)||(mm>=o&&mm<c);
  return open?{open:true,label:(c-mm<=45)?'Closing soon':'Open now'}:{open:false,label:'Closed'};
}
const stt=(b,sty='')=>{const s=shopStatus(b);return `<span class="stt ${s.open?'open':'closed'}" style="${sty}"><i></i>${s.label}</span>`};

function openZoom(src,title='',sub=''){
  if(!src)return;
  let lb=document.getElementById('mzg-lb');
  if(!lb){
    document.body.insertAdjacentHTML('beforeend',`<div class="lb" id="mzg-lb" role="dialog" aria-modal="true" aria-label="Image preview"><button class="lb-x" id="lb-x" aria-label="Close preview">${icon('x')}</button><figure><img id="lb-img" src="" alt=""><figcaption id="lb-cap"></figcaption></figure></div>`);
    lb=document.getElementById('mzg-lb');
    const close=()=>{lb.classList.remove('open');if(!document.getElementById('drw')?.classList.contains('open'))document.body.style.overflow=''};
    lb.onclick=e=>{if(e.target===lb||e.target.closest('#lb-x'))close()};
    addEventListener('keydown',e=>{if(e.key==='Escape'&&lb.classList.contains('open'))close()});
  }
  const im=document.getElementById('lb-img'),cap=document.getElementById('lb-cap');
  im.src=img(src);im.alt=title||'Preview';
  cap.innerHTML=(title?`<b>${esc(title)}</b>`:'')+(sub?`<span>${esc(sub)}</span>`:'');
  cap.hidden=!(title||sub);
  lb.classList.add('open');
  document.body.style.overflow='hidden';
}

function chrome(active){
  const links=[['index.html','Home','home'],['index.html#categories','Categories','cat'],['index.html#shops','Businesses','shops'],['products.html','Products','products'],['index.html#about','About','about'],['index.html#reviews','Reviews','reviews'],['index.html#faq','FAQ','faq']];
  const nav=links.map(l=>`<a href="${l[0]}" data-k="${l[2]}" class="${l[2]===active?'on':''}">${l[1]}</a>`).join('');
  document.body.insertAdjacentHTML('afterbegin',`<div class="prog" id="prog"></div>
  <div class="topbar"><div class="container"><span class="tb-l">${icon('shield')} Physically verified shops · 0% commission</span><span class="tb-r"><a href="https://wa.me/${ADMIN_WA}" target="_blank" rel="noopener">${icon('wa')} +92 342 7883728</a><span>${icon('pin')} Muzaffargarh, Punjab</span></span></div></div>
  <header class="hdr" id="hdr"><div class="container in">
    <a class="brand" href="index.html" aria-label="MZG Connect home"><span class="lg"><img src="images/brand/logo-clear.png" alt="MZG logo"></span><span><b>MZG Connect</b><small>Digital Muzaffargarh</small></span></a>
    <nav class="nav" aria-label="Main">${nav}</nav>
    <div class="hdr-cta"><a class="wa-i" href="https://wa.me/${ADMIN_WA}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('wa')}</a><a class="btn btn-y btn-sm" href="index.html#list">List your business</a><button class="burger" id="burger" aria-label="Menu">${icon('menu')}</button></div>
  </div></header>
  <nav class="mnav" id="mnav" aria-label="Mobile">${nav}<a class="btn btn-p" href="index.html#list" style="color:#fff">List your business</a></nav>`);
  document.body.insertAdjacentHTML('beforeend',`<footer class="ftr"><div class="container"><div class="ftr-g">
    <div><a class="brand" href="index.html"><span class="lg"><img src="images/brand/logo-clear.png" alt=""></span><span>MZG Connect</span></a><p style="max-width:320px;font-size:.92rem">Muzaffargarh's physically verified business directory. Direct WhatsApp ordering, exact map pins, live shop timings and zero middleman fees.</p></div>
    <div><h4>Explore</h4><ul><li><a href="index.html">Home</a></li><li><a href="index.html#shops">All businesses</a></li><li><a href="index.html#city-map-wrap">City map</a></li><li><a href="products.html">Products catalog</a></li><li><a href="index.html#about">About us</a></li><li><a href="index.html#faq">FAQ</a></li></ul></div>
    <div><h4>Markets</h4><ul><li>Qinwan Chowk</li><li>Hassan Plaza</li><li>Main &amp; Sarafa Bazar</li><li>Alipur Road</li><li>Jhang More</li><li>Kameti Chowk</li><li>Model Bazar</li></ul></div>
    <div><h4>Contact</h4><div class="ct">${icon('wa')}<a href="https://wa.me/${ADMIN_WA}" target="_blank" rel="noopener">+92 342 7883728</a></div><div class="ct">${icon('pin')}<span>Muzaffargarh Main City, Punjab, Pakistan</span></div><a class="btn btn-y btn-sm" style="margin-top:.5rem" href="index.html#list">List your business</a></div>
  </div><div class="ftr-b"><span>© 2026 MZG Connect — A Digital Muzaffargarh initiative</span><span>Developed under the guidance of Sir Mudassir Altaf</span></div></div></footer>
  <a class="wa-fab" href="https://wa.me/${ADMIN_WA}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon('wa')}</a>
  <button class="totop" id="totop" aria-label="Back to top">${icon('up')}</button>`);
  const hdr=document.getElementById('hdr'),mn=document.getElementById('mnav'),bg=document.getElementById('burger'),tt=document.getElementById('totop'),pr=document.getElementById('prog');
  const syncMnav=()=>{mn.style.top=Math.max(64,hdr.getBoundingClientRect().bottom)+'px'};
  bg.onclick=()=>{syncMnav();const o=mn.classList.toggle('open');bg.innerHTML=icon(o?'x':'menu');document.body.style.overflow=o?'hidden':''};
  mn.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mn.classList.remove('open');bg.innerHTML=icon('menu');document.body.style.overflow=''}));
  tt.onclick=()=>scrollTo({top:0,behavior:'smooth'});
  addEventListener('scroll',()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;hdr.classList.toggle('scrolled',y>10);tt.classList.toggle('show',y>700);pr.style.width=(h>0?y/h*100:0)+'%'},{passive:true});
}
function reveal(root=document){
  const els=root.querySelectorAll('.rv:not(.in)');
  if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(e=>io.observe(e));
}
function countUp(el){const t=+el.dataset.to,suf=el.dataset.s||'',dec=+el.dataset.d||0;let s=null;const f=ts=>{s=s||ts;const p=Math.min((ts-s)/1400,1),v=t*(1-Math.pow(1-p,3));el.textContent=v.toFixed(dec)+suf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function initCounters(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){countUp(e.target);io.unobserve(e.target)}}),{threshold:.6});document.querySelectorAll('[data-to]').forEach(e=>io.observe(e))}
