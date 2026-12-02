/* MZG Connect — products catalog */
document.addEventListener('DOMContentLoaded',()=>{
  chrome('products');
  const $=id=>document.getElementById(id);
  const items=[];
  businesses.forEach(b=>{
    (b.products||[]).forEach((p,i)=>items.push({
      uid:b.id+'-'+i,
      shop:b,
      name:p.name,
      desc:p.description||'',
      price:p.price||'Ask price',
      num:parseInt(String(p.price||'').replace(/[^0-9]/g,''))||Infinity,
      image:p.image||null
    }));
  });
  const urlShop=new URLSearchParams(location.search).get('shop');
  const st={shop:urlShop&&businesses.some(b=>b.id==urlShop)?urlShop:'all',cat:'all',q:'',sort:'def',n:24,sel:new Map()};
  const withProducts=businesses.filter(b=>(b.products||[]).length);
  $('tabs').innerHTML=`<button class="chip" data-s="all">All shops <small style="opacity:.65">${items.length}</small></button>`+
    withProducts.map(b=>`<button class="chip" data-s="${b.id}">${esc(b.name)} <small style="opacity:.65">${b.products.length}</small></button>`).join('');
  const cats=directoryCategories.filter(c=>c.slug!=='all'&&withProducts.some(b=>b.categorySlug===c.slug));
  $('chips').innerHTML=`<button class="chip" data-c="all">All categories</button>`+cats.map(c=>`<button class="chip" data-c="${c.slug}">${esc(c.label)}</button>`).join('');

  const sync=()=>{
    document.querySelectorAll('#tabs .chip').forEach(x=>x.classList.toggle('on',x.dataset.s==st.shop));
    document.querySelectorAll('#chips .chip').forEach(x=>x.classList.toggle('on',x.dataset.c==st.cat));
    const sb=$('shop-banner');
    if(sb){
      const cur=st.shop!=='all'?businesses.find(b=>b.id==st.shop):null;
      if(cur){
        const s=shopStatus(cur);
        sb.hidden=false;
        sb.innerHTML=`<div><b>${esc(cur.name)}</b><span>${esc(cur.address)} · ${esc(cur.timingsDisplay)} (${s.label})</span></div>
        <div class="sb-act"><a class="btn btn-o btn-sm" target="_blank" rel="noopener" href="${esc(cur.googleMapsUrl)}">${icon('pin')} Map location</a>
        <a class="btn btn-y btn-sm" target="_blank" rel="noopener" href="${waLink(cur,'Hello '+cur.name+', I am browsing your catalog on MZG Connect.')}">${icon('wa')} ${cur.hasUnconfirmedContact?'Ask Admin':'WhatsApp'}</a></div>`;
      }else{
        sb.hidden=true;
      }
    }
  };

  $('tabs').onclick=e=>{const b=e.target.closest('.chip');if(b){st.shop=b.dataset.s;st.cat='all';st.n=24;render()}};
  $('chips').onclick=e=>{const b=e.target.closest('.chip');if(b){st.cat=b.dataset.c;st.shop='all';st.n=24;render()}};
  $('q').oninput=e=>{st.q=e.target.value.trim().toLowerCase();st.n=24;render()};
  $('sort').onchange=e=>{st.sort=e.target.value;render()};
  $('more').onclick=()=>{st.n+=24;render()};

  function render(){
    sync();
    let l=items.filter(p=>
      (st.shop==='all'||p.shop.id==st.shop)&&
      (st.cat==='all'||p.shop.categorySlug===st.cat)&&
      (!st.q||(p.name+' '+p.desc+' '+p.shop.name+' '+(p.shop.area||'')+' '+p.shop.category).toLowerCase().includes(st.q))
    );
    if(st.sort==='lo')l.sort((a,b)=>a.num-b.num);
    if(st.sort==='hi')l.sort((a,b)=>(b.num===Infinity?-1:b.num)-(a.num===Infinity?-1:a.num));
    $('count').textContent=`${l.length} ${l.length===1?'product':'products'}`;
    $('pgrid').innerHTML=l.slice(0,st.n).map(p=>{
      const waMsg=p.shop.hasUnconfirmedContact
        ?`Hello MZG Connect, I want to ask about ${p.name} (${p.price}) at ${p.shop.name}.`
        :`Hello ${p.shop.name}, I want to order: ${p.name} (${p.price})`;
      return `<article class="pc ${st.sel.has(p.uid)?'sel':''}" data-u="${p.uid}">
        <button class="tick" aria-label="Select item">${icon('check')}</button>
        <div class="im">${mediaHTML(p.image,p.name,p.shop.categorySlug,p.shop.name)}${p.image?`<button class="zbadge" type="button" data-z="${esc(p.image)}" data-zt="${esc(p.name)}" data-zs="${esc(p.shop.name+' · '+p.price)}" aria-label="Zoom image">${icon('zoom')}</button>`:''}</div>
        <div class="bd"><small>${esc(p.shop.name)} · ${esc(p.shop.area||'Muzaffargarh')}</small><h4>${esc(p.name)}</h4><div class="pr">${esc(p.price)}</div><a class="btn btn-o btn-sm" target="_blank" rel="noopener" href="${waLink(p.shop,waMsg)}">${icon('wa')} ${p.shop.hasUnconfirmedContact?'Ask Admin':'Order'}</a></div>
      </article>`;
    }).join('')||'<div class="empty"><h3>No products found</h3><p>Try clearing your search or selecting All shops.</p><button class="btn btn-o btn-sm" id="p-reset" style="margin-top:1rem">Show all products</button></div>';
    $('more').hidden=l.length<=st.n;
    const pr=$('p-reset');
    if(pr)pr.onclick=()=>{st.shop='all';st.cat='all';st.q='';$('q').value='';st.n=24;render()};
  }

  $('pgrid').onclick=e=>{
    const z=e.target.closest('[data-z]');
    if(z){e.stopPropagation();openZoom(z.dataset.z,z.dataset.zt,z.dataset.zs);return}
    const c=e.target.closest('.pc');if(!c||e.target.closest('a'))return;
    const p=items.find(x=>x.uid===c.dataset.u);
    if(st.sel.size&&[...st.sel.values()][0].shop.id!==p.shop.id)st.sel.clear();
    st.sel.has(p.uid)?st.sel.delete(p.uid):st.sel.set(p.uid,p);render();cart();
  };

  function cart(){
    const a=[...st.sel.values()],box=$('cart');
    box.classList.toggle('show',a.length>0);
    document.body.classList.toggle('has-cart',a.length>0);
    if(!a.length)return;
    const shop=a[0].shop;$('cn').textContent=a.length;$('cs').textContent=shop.name;
    const msg=`Hello ${shop.name}, I'd like to ask about:\n\n`+a.map((p,i)=>`${i+1}. ${p.name} — ${p.price}`).join('\n')+`\n\n(Sent via MZG Connect)`;
    $('csend').href=waLink(shop,msg);
  }
  $('cclr').onclick=()=>{st.sel.clear();render();cart()};
  render();
});
