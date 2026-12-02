/* MZG Connect — homepage logic with interactive Muzaffargarh map */
document.addEventListener('DOMContentLoaded',()=>{
  chrome('home');
  const $=id=>document.getElementById(id);
  const st={cat:'all',area:'all',q:'',sort:'top',open:false};
  const total=businesses.reduce((n,b)=>n+(b.products||[]).length,0);
  const avg=(businesses.reduce((n,b)=>n+b.rating*b.reviewsCount,0)/Math.max(1,businesses.reduce((n,b)=>n+b.reviewsCount,0))).toFixed(1);

  $('hero-eyebrow').innerHTML=icon('shield')+` Muzaffargarh City · ${businesses.length} verified shops`;
  [['stat-shops',businesses.length],['ab-shops',businesses.length],['stat-prods',total],['ab-prods',total]].forEach(([id,val])=>{
    const el=$(id);if(el)el.dataset.to=val;
  });

  // Hero collage: 3 standout real photos across Bakery, Restaurant, Jewelry
  const pick=[1,4,2].map(i=>businesses.find(b=>b.id===i)).filter(Boolean);
  $('collage').innerHTML=pick.map((b,i)=>`<div class="ph p${i+1}">${mediaHTML(b.image,b.name,b.categorySlug,b.name,true)}</div>`).join('')+
   `<div class="badge-f b1"><i>${icon('star','fill')}</i><div>${avg} average<small>Verified ratings</small></div></div>
    <div class="badge-f b2"><i>${icon('wa')}</i><div>Order on WhatsApp<small>Direct to the shop</small></div></div>`;

  // Marquee
  const names=businesses.map(b=>`<span>${esc(b.name)}</span>`).join('');
  $('marq').innerHTML=names+names+names+names;

  // Categories + List Form sync
  const cats=directoryCategories.filter(c=>c.slug!=='all'&&c.count>0);
  $('cats').innerHTML=cats.map((c,i)=>`<button class="cat rv d${i%4}" data-c="${c.slug}"><div class="ci">${icon(CAT_ICON[c.slug]||'store')}</div><h3>${esc(c.label)}</h3><p>${c.count} ${c.count>1?'shops':'shop'}</p></button>`).join('');
  $('chips').innerHTML=directoryCategories.filter(c=>c.slug==='all'||c.count>0).map(c=>`<button class="chip ${c.slug==='all'?'on':''}" data-c="${c.slug}">${esc(c.label)} <small style="opacity:.65">${c.count}</small></button>`).join('');
  const fCat=$('f-cat');
  if(fCat){
    fCat.innerHTML='<option value="">Select…</option>'+cats.map(c=>`<option value="${esc(c.label)}">${esc(c.label)}</option>`).join('')+'<option value="Other">Other</option>';
  }

  // Map Area Quick Pills
  const areas=[...new Set(businesses.map(b=>b.area).filter(Boolean))];
  const areaBar=$('map-areas');
  if(areaBar){
    areaBar.innerHTML=`<button class="chip on" data-a="all">All areas <small style="opacity:.65">${businesses.length}</small></button>`+
      areas.map(a=>`<button class="chip" data-a="${esc(a)}">${esc(a)}</button>`).join('');
  }

  const setCat=(c,scroll)=>{
    st.cat=c;
    document.querySelectorAll('#chips .chip').forEach(x=>x.classList.toggle('on',x.dataset.c===c));
    document.querySelectorAll('.cat').forEach(x=>x.classList.toggle('on',x.dataset.c===c));
    render();
    if(scroll)$('shops').scrollIntoView({behavior:'smooth'});
  };
  $('cats').onclick=e=>{const b=e.target.closest('.cat');if(b)setCat(b.dataset.c===st.cat?'all':b.dataset.c,true)};
  $('chips').onclick=e=>{const b=e.target.closest('.chip');if(b)setCat(b.dataset.c)};
  if(areaBar){
    areaBar.onclick=e=>{
      const b=e.target.closest('.chip');if(!b)return;
      st.area=b.dataset.a;
      areaBar.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.a===st.area));
      render();
    };
  }

  function card(b,i){
    const waText=b.hasUnconfirmedContact?'Ask Admin':'WhatsApp';
    const waMsg=b.hasUnconfirmedContact
      ?`Hello MZG Connect, please confirm current contact details for ${b.name} (${b.address}).`
      :`Hello ${b.name}, I found you on MZG Connect.`;
    return `<article class="card rv d${i%3}">
      <div class="im" data-v="${b.id}" style="cursor:pointer">${mediaHTML(b.image,b.name,b.categorySlug,b.area+' · Photo Updating')}<span class="tag">${esc(b.category)}</span>${stt(b)}</div>
      <div class="bd">
        <div class="card-top-row"><h3>${esc(b.name)}</h3><span class="pcount">${(b.products||[]).length} items</span></div>
        <div class="rate">${icon('star','fill')}${b.rating}<span>(${b.reviewsCount} reviews)</span>${b.area?`<span class="area-pill">${esc(b.area)}</span>`:''}</div>
        <div class="meta">${icon('pin')}<span>${esc(b.landmark)}</span></div>
        <div class="meta">${icon('clock')}<span>${esc(b.timingsDisplay)}</span></div>
        <p class="desc">${esc(b.description)}</p>
        <div class="act">
          <button class="btn btn-p btn-sm" data-v="${b.id}">Details</button>
          <a class="btn btn-o btn-sm btn-ico" target="_blank" rel="noopener" href="${esc(b.googleMapsUrl)}" title="Open map location" aria-label="Map location for ${esc(b.name)}">${icon('pin')} Map</a>
          <a class="btn btn-y btn-sm" target="_blank" rel="noopener" href="${waLink(b,waMsg)}">${icon('wa')} ${waText}</a>
        </div>
      </div>
    </article>`;
  }

  function addTiles(map){
    let switched=false;
    const primary=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{
      attribution:'© Esri, OpenStreetMap contributors',
      maxZoom:19
    }).addTo(map);
    primary.on('tileerror',()=>{
      if(switched)return;switched=true;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
        attribution:'© OpenStreetMap contributors',
        maxZoom:19
      }).addTo(map);
    });
  }

  // City Interactive Map (Leaflet + graceful fallback)
  let cityMap=null, cityLayer=null, markerById=new Map();
  function renderCityMap(list){
    const box=$('city-map');if(!box)return;
    if(typeof L==='undefined'){
      box.innerHTML=`<div class="map-fallback">${list.map(b=>`<a class="mf-item" target="_blank" rel="noopener" href="${esc(b.googleMapsUrl)}"><b>${esc(b.name)}</b><span>${esc(b.area||'Muzaffargarh')} · ${mapCoords(b)}</span><small>${icon('nav')} Open in Google Maps</small></a>`).join('')}</div>`;
      return;
    }
    if(!cityMap){
      cityMap=L.map(box,{scrollWheelZoom:false}).setView([30.0718,71.1888],15);
      addTiles(cityMap);
      cityLayer=L.layerGroup().addTo(cityMap);
    }
    cityLayer.clearLayers();
    markerById.clear();
    const bounds=[];
    list.forEach(b=>{
      if(typeof b.lat!=='number'||typeof b.lng!=='number')return;
      const st=shopStatus(b);
      const pin=L.divIcon({
        className:'mzg-pin-wrap',
        html:`<div class="mzg-pin ${st.open?'open':'closed'}"><span>${b.id}</span></div>`,
        iconSize:[32,32],
        iconAnchor:[16,32],
        popupAnchor:[0,-28]
      });
      const m=L.marker([b.lat,b.lng],{icon:pin}).addTo(cityLayer);
      m.bindTooltip(`<b>${esc(b.name)}</b> · ${esc(b.area||'')}`,{direction:'top',offset:[0,-24]});
      m.bindPopup(`<div class="mpop">
        ${b.image?`<img src="${img(b.image)}" alt="${esc(b.name)}">`:''}
        <div class="mpop-bd">
          <small>${esc(b.category)} · ${st.label}</small>
          <h4>${esc(b.name)}</h4>
          <p>${esc(b.address)}</p>
          <div class="mpop-act">
            <button type="button" class="btn btn-p btn-sm" onclick="window.__mzgOpen(${b.id})">Details</button>
            <a class="btn btn-y btn-sm" target="_blank" rel="noopener" href="${esc(b.googleMapsUrl)}">Directions</a>
          </div>
        </div>
      </div>`,{maxWidth:250});
      markerById.set(b.id,m);
      bounds.push([b.lat,b.lng]);
    });
    if(bounds.length===1){
      cityMap.setView(bounds[0],16);
    }else if(bounds.length>1){
      cityMap.fitBounds(bounds,{padding:[34,34],maxZoom:16});
    }
  }

  const mapToggle=$('map-toggle'), mapWrap=$('city-map-wrap');
  if(mapToggle&&mapWrap){
    mapToggle.onclick=()=>{
      const hidden=mapWrap.classList.toggle('collapsed');
      mapToggle.innerHTML=`${icon('map')} ${hidden?'Show Muzaffargarh map':'Hide map'}`;
      if(!hidden&&cityMap)setTimeout(()=>cityMap.invalidateSize(),260);
    };
  }

  function filtered(){
    let l=businesses.filter(b=>
      (st.cat==='all'||b.categorySlug===st.cat)&&
      (st.area==='all'||b.area===st.area)&&
      (!st.open||shopStatus(b).open)&&
      (!st.q||(b.name+' '+b.category+' '+(b.area||'')+' '+b.landmark+' '+b.address+' '+(b.contactPerson||'')+' '+b.description+' '+(b.services||[]).join(' ')+' '+(b.products||[]).map(p=>p.name).join(' ')).toLowerCase().includes(st.q))
    );
    l.sort((a,b)=>st.sort==='az'?a.name.localeCompare(b.name):st.sort==='rev'?b.reviewsCount-a.reviewsCount:b.rating-a.rating||b.reviewsCount-a.reviewsCount);
    return l;
  }

  function render(){
    const l=filtered();
    $('count').textContent=`${l.length} ${l.length===1?'business':'businesses'} found`;
    $('shops-grid').innerHTML=l.length?l.map(card).join(''):'<div class="empty"><h3>No shops match</h3><p>Try clearing your search or selecting All categories.</p><button class="btn btn-o btn-sm" id="reset-filters" style="margin-top:1rem">Reset filters</button></div>';
    const rst=$('reset-filters');
    if(rst)rst.onclick=()=>{st.cat='all';st.area='all';st.q='';st.open=false;$('q').value='';$('openNow').classList.remove('on');if(areaBar)areaBar.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.a==='all'));setCat('all')};
    renderCityMap(l);
    reveal($('shops-grid'));
  }

  $('q').oninput=e=>{st.q=e.target.value.trim().toLowerCase();render()};
  $('sort').onchange=e=>{st.sort=e.target.value;render()};
  $('openNow').onclick=e=>{st.open=!st.open;e.currentTarget.classList.toggle('on',st.open);render()};
  $('hero-search').onsubmit=e=>{e.preventDefault();const v=$('hero-q').value.trim().toLowerCase();$('q').value=v;st.q=v;setCat('all',true)};

  // Popular products: prioritize diverse shops with genuine photos first
  const all=[];businesses.forEach(b=>(b.products||[]).forEach(p=>all.push({...p,shop:b})));
  const withPhotos=all.filter(p=>p.image);
  const per={};const pop=[];
  withPhotos.forEach(p=>{per[p.shop.id]=(per[p.shop.id]||0)+1;if(per[p.shop.id]<=1&&pop.length<8)pop.push(p)});
  withPhotos.forEach(p=>{if(pop.length<8&&!pop.includes(p))pop.push(p)});
  $('pgrid').innerHTML=pop.map((p,i)=>`<article class="pc rv d${i%4}">
    <div class="im zoomable" data-z="${esc(p.image)}" data-zt="${esc(p.name)}" data-zs="${esc(p.shop.name+' · '+p.price)}">${mediaHTML(p.image,p.name,p.shop.categorySlug,p.shop.name)}<span class="zbadge">${icon('zoom')}</span></div>
    <div class="bd"><small>${esc(p.shop.name)}</small><h4>${esc(p.name)}</h4><div class="pr">${esc(p.price)}</div><a class="btn btn-o btn-sm" target="_blank" rel="noopener" href="${waLink(p.shop,'Hello '+p.shop.name+', I want to order: '+p.name+' ('+p.price+')')}">${icon('wa')} Order</a></div>
  </article>`).join('');
  $('pgrid').onclick=e=>{const z=e.target.closest('[data-z]');if(z)openZoom(z.dataset.z,z.dataset.zt,z.dataset.zs)};

  // Shop Details Drawer with Mini-Map & Zoomable Gallery
  const drw=$('drw'),ov=$('ov');
  let drwMap=null;
  const closeD=()=>{
    if(drwMap){drwMap.remove();drwMap=null}
    drw.classList.remove('open');ov.classList.remove('open');drw.setAttribute('aria-hidden','true');document.body.style.overflow='';
  };
  function openD(id){
    const b=businesses.find(x=>x.id===+id);if(!b)return;
    if(drwMap){drwMap.remove();drwMap=null}
    const pr=(b.products||[]).slice(0,6);
    const phones=[b.phoneDisplay,b.secondaryPhone].filter(Boolean).join(' · ');
    const waLabel=b.hasUnconfirmedContact?'Ask Admin on WhatsApp':'Chat on WhatsApp';
    const waMsg=b.hasUnconfirmedContact
      ?`Hello MZG Connect, please confirm contact details for ${b.name} (${b.address}).`
      :`Hello ${b.name}, I found you on MZG Connect.`;
    drw.innerHTML=`<div class="top ${b.image?'zoomable':''}" ${b.image?`data-z="${esc(b.image)}" data-zt="${esc(b.name)}" data-zs="${esc(b.address)}"`:''}>
      ${mediaHTML(b.image,b.name,b.categorySlug,b.name+' · Verified Listing',true)}
      <span class="tag">${esc(b.category)}</span>
      ${b.image?`<span class="zbadge">${icon('zoom')}</span>`:''}
      <button class="x" id="dx" aria-label="Close">${icon('x')}</button>
    </div>
    <div class="body">
      <div style="display:flex;justify-content:space-between;gap:.6rem;align-items:center;flex-wrap:wrap"><div class="rate">${icon('star','fill')}${b.rating}<span>(${b.reviewsCount} reviews)</span></div>${stt(b,'position:static;background:var(--g)')}</div>
      <h2>${esc(b.name)}</h2>
      <p style="color:var(--mute)">${esc(b.description)}</p>
      <div class="info">
        <div class="meta">${icon('clock')}<span>${esc(b.timingsDisplay)}</span></div>
        <div class="meta">${icon('phone')}<span>${esc(phones||'Phone confirming — message admin for latest number')}</span></div>
        ${b.contactPerson?`<div class="meta">${icon('shield')}<span>Contact: ${esc(b.contactPerson)}</span></div>`:''}
        <div class="meta">${icon('pin')}<span>${esc(b.address)}<br><small>${esc(b.landmark)} · ${mapCoords(b)}</small></span></div>
        ${b.verifiedDate?`<div class="meta">${icon('check')}<span>${esc(b.verifiedDate)}</span></div>`:''}
      </div>
      <div class="drw-map-box">
        <div class="drw-map-head"><span>${icon('map')} Exact Map Pin (${esc(b.area||'Muzaffargarh')})</span><a target="_blank" rel="noopener" href="${esc(b.googleMapsUrl)}">Open Google Maps ↗</a></div>
        <div id="drw-map" class="drw-map"></div>
      </div>
      ${(b.services||[]).length?`<div><h4 style="margin-bottom:.6rem">Services &amp; Specialties</h4><div class="svc">${b.services.map(s=>`<span>${esc(s)}</span>`).join('')}</div></div>`:''}
      ${pr.length?`<div><h4 style="margin-bottom:.6rem">Catalog &amp; Gallery (${b.products.length})</h4><div class="mini">${pr.map(p=>`<div class="mini-c">
        <div class="mini-im ${p.image?'zoomable':''}" ${p.image?`data-z="${esc(p.image)}" data-zt="${esc(p.name)}" data-zs="${esc(b.name+' · '+p.price)}"`:''}>${mediaHTML(p.image,p.name,b.categorySlug,p.name)}</div>
        <a href="products.html?shop=${b.id}">${esc(p.name)}<b>${esc(p.price)}</b></a>
      </div>`).join('')}</div></div>`:''}
      <div style="display:grid;gap:.6rem">
        <a class="btn btn-y btn-block" target="_blank" rel="noopener" href="${waLink(b,waMsg)}">${icon('wa')} ${waLabel}</a>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">
          <a class="btn btn-p" href="${telLink(b)}">${icon('phone')} ${b.phoneDisplay?'Call':'Admin'}</a>
          <a class="btn btn-o" target="_blank" rel="noopener" href="${esc(b.googleMapsUrl)}">${icon('nav')} Directions</a>
        </div>
        ${b.products&&b.products.length?`<a class="btn btn-o btn-block" href="products.html?shop=${b.id}">View all ${b.products.length} items</a>`:''}
      </div>
    </div>`;
    drw.classList.add('open');ov.classList.add('open');drw.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';drw.scrollTop=0;
    $('dx').onclick=e=>{e.stopPropagation();closeD()};
    drw.querySelectorAll('[data-z]').forEach(el=>el.onclick=e=>{if(e.target.closest('#dx'))return;openZoom(el.dataset.z,el.dataset.zt,el.dataset.zs)});

    // Render embedded mini-map inside drawer
    const dm=$('drw-map');
    if(dm&&typeof b.lat==='number'&&typeof b.lng==='number'){
      if(typeof L!=='undefined'){
        setTimeout(()=>{
          if(!drw.classList.contains('open'))return;
          drwMap=L.map(dm,{zoomControl:true,attributionControl:false,scrollWheelZoom:false}).setView([b.lat,b.lng],16);
          addTiles(drwMap);
          const pin=L.divIcon({className:'mzg-pin-wrap',html:`<div class="mzg-pin open"><span>${b.id}</span></div>`,iconSize:[32,32],iconAnchor:[16,32]});
          L.marker([b.lat,b.lng],{icon:pin}).addTo(drwMap).bindPopup(`<b>${esc(b.name)}</b><br>${esc(b.landmark)}`).openPopup();
        },180);
      }else{
        dm.innerHTML=`<iframe title="${esc(b.name)} map" src="https://maps.google.com/maps?q=${b.lat},${b.lng}&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:100%;border:0"></iframe>`;
      }
    }
  }
  window.__mzgOpen=openD;
  $('shops-grid').onclick=e=>{
    if(e.target.closest('a'))return;
    const b=e.target.closest('[data-v]');if(b)openD(b.dataset.v);
  };
  ov.onclick=closeD;addEventListener('keydown',e=>{if(e.key==='Escape'&&drw.classList.contains('open'))closeD()});

  // Project Team Members
  const tg=$('team-grid');
  if(tg&&typeof projectTeam!=='undefined'){
    tg.innerHTML=projectTeam.map((m,idx)=>`<article class="tmember rv d${idx%4}">
      <div class="tm-im ${m.image?'zoomable':''}" ${m.image?`data-z="${esc(m.image)}" data-zt="${esc(m.name)}" data-zs="${esc(m.role+' · '+m.phoneDisplay)}"`:''}>
        ${m.image?`<img src="${img(m.image)}" alt="${esc(m.name)}" loading="lazy"><span class="zbadge">${icon('zoom')}</span>`:`<div class="tm-ph"><b>${esc(m.initials)}</b><span>${esc(m.role)}</span></div>`}
        <span class="tm-role">${esc(m.role)}</span>
      </div>
      <div class="tm-bd">
        <h3>${esc(m.name)}</h3>
        <div class="tm-num">${icon('phone')}<span>${esc(m.phoneDisplay)}</span></div>
        <p>${esc(m.bio)}</p>
        <div class="tm-act">
          <a class="btn btn-p btn-sm" href="tel:${esc(m.phoneDisplay.replace(/[^0-9+]/g,''))}">${icon('phone')} Call</a>
          <a class="btn btn-y btn-sm" target="_blank" rel="noopener" href="https://wa.me/${esc(m.whatsapp)}?text=${encodeURIComponent('Hello '+m.name+', I saw your profile on MZG Connect.')}">${icon('wa')} WhatsApp</a>
        </div>
      </div>
    </article>`).join('');
    tg.onclick=e=>{const z=e.target.closest('[data-z]');if(z)openZoom(z.dataset.z,z.dataset.zt,z.dataset.zs)};
  }

  // FAQ
  const F=[
    ['How are shops verified?','Every business is visited in person. We check the storefront, photograph the shop and real items, confirm ownership and test the working WhatsApp or phone number before publishing.'],
    ['Is it really free with 0% commission?','Yes. We never add markups to prices and never charge shopkeepers listing fees or per-order commissions. You deal and pay directly with the shop.'],
    ['How do I find a shop’s exact location?','Every business includes an interactive map pin inside our Muzaffargarh Live Map, an embedded mini-map inside its details drawer, and a direct Google Maps Directions button.'],
    ['How does the “Open now” badge work?','It compares live Pakistan time (UTC+5) with each shop’s confirmed schedule (including late-night hours past midnight) and shows Open now, Closing soon, or Closed.'],
    ['How do I order or list my business?','Tap WhatsApp on any shop or item to message them directly, or fill out the free listing form below to send your shop details straight to our verification team.']
  ];
  $('faq-list').innerHTML=F.map(f=>`<div class="fq rv"><button aria-expanded="false"><span>${f[0]}</span><span class="pl">${icon('plus')}</span></button><div class="an"><div><p>${f[1]}</p></div></div></div>`).join('');
  $('faq-list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const f=b.parentElement,o=f.classList.toggle('open');b.setAttribute('aria-expanded',o)};

  // List form -> WhatsApp
  $('list-form').onsubmit=e=>{
    e.preventDefault();
    const v=id=>$(id).value.trim();const req=['f-name','f-owner','f-cat','f-wa','f-loc'];let ok=true;
    req.forEach(id=>{const bad=!v(id);$(id).style.borderColor=bad?'var(--y-d)':'transparent';if(bad)ok=false});if(!ok)return $(req.find(id=>!v(id))).focus();
    const m=`Hello MZG Connect, I want to list my business.\n\nShop: ${v('f-name')}\nOwner: ${v('f-owner')}\nCategory: ${v('f-cat')}\nWhatsApp: ${v('f-wa')}\nLocation: ${v('f-loc')}\nDetails: ${v('f-more')||'-'}`;
    open(`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(m)}`,'_blank');
  };

  // Nav highlight
  const secs=['home','categories','shops','about','reviews','faq'].map(id=>$(id)),map={home:'home',categories:'cat',shops:'shops',about:'about',faq:'faq',reviews:'reviews'};
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('on',a.dataset.k===map[e.target.id]))}),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>s&&so.observe(s));

  // Hero headline word-by-word entrance
  const h1=document.querySelector('.hero h1');let i=0;const out=[];
  h1.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent.split(/\s+/).filter(Boolean).forEach(w=>out.push(`<span class="w" style="--i:${i++}">${w}</span> `));else out.push(`<span class="w" style="--i:${i++}">${n.outerHTML}</span> `)});
  h1.classList.remove('rv');h1.innerHTML=out.join('');
  $('dots').innerHTML=Array.from({length:14},(_,k)=>`<i style="left:${(k*7+5)%100}%;top:${40+(k*13)%55}%;animation-delay:${(k*.7)%9}s;animation-duration:${7+k%5*2}s"></i>`).join('');
  if(matchMedia('(hover:hover)').matches)$('shops-grid').addEventListener('mousemove',e=>{const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*7+'deg');c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*7+'deg')});
  $('shops-grid').addEventListener('mouseout',e=>{const c=e.target.closest('.card');if(c){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
  render();reveal();initCounters();
});
