/* MZG Connect — add-only customer reviews (no edit / delete UI exists) */
document.addEventListener('DOMContentLoaded',()=>{
  const $=id=>document.getElementById(id);if(!$('tlist'))return;
  const KEY='mzg_reviews_v1',LAST='mzg_review_ts';let shown=6,remote=[];
  const mine=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}};
  const stars=n=>`<span class="stars" aria-label="${n} out of 5">${[1,2,3,4,5].map(i=>icon('star',i<=n?'fill':'')).join('')}</span>`;
  const toast=m=>{let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;requestAnimationFrame(()=>t.classList.add('show'));clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3800)};
  $('t-shop').insertAdjacentHTML('beforeend',businesses.map(b=>`<option value="${esc(b.name)}">${esc(b.name)}</option>`).join(''));

  // summary built from the real ratings already in the directory data
  const rv=businesses.reduce((n,b)=>n+b.reviewsCount,0),avg=businesses.reduce((n,b)=>n+b.rating*b.reviewsCount,0)/rv;
  const top=[...businesses].sort((a,b)=>b.rating-a.rating||b.reviewsCount-a.reviewsCount).slice(0,5);
  $('rsum').innerHTML=`<div style="position:relative;z-index:1"><div class="big">${avg.toFixed(1)}</div>${stars(Math.round(avg))}<p>Average across ${rv} customer ratings on ${businesses.length} verified shops</p></div>
   <div class="rbars">${top.map(b=>`<div class="rbar"><span>${esc(b.name)}</span><i><s data-w="${b.rating/5*100}"></s></i><b>${b.rating}</b></div>`).join('')}</div>`;
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll('s').forEach(s=>s.style.width=s.dataset.w+'%');o.unobserve(e.target)}}),{threshold:.3}).observe($('rsum'));

  function render(){
    const m=mine().map(x=>({...x,mine:true})),all=[...m,...remote.filter(r=>!m.some(x=>x.id===r.id))].sort((a,b)=>b.ts-a.ts);
    $('tlist').innerHTML=all.length?`<div class="tgrid">${all.slice(0,shown).map(t=>`<article class="tcard rv rv-z in"><span class="stars">${stars(t.rating)}</span><p>${esc(t.message)}</p><div class="tby"><div class="av">${esc((t.name||'?').trim()[0].toUpperCase())}</div><div><b>${esc(t.name)}</b><small>${t.shop?esc(t.shop)+' · ':''}${new Date(t.ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</small></div></div>${t.mine&&!TESTIMONIAL_ENDPOINT?'<span class="mine">Saved on this device</span>':''}</article>`).join('')}</div>`
      :`<div class="temp rv in"><h3 style="color:var(--ink);margin-bottom:.3rem">No reviews yet — be the first!</h3><p>Share your experience below and it will appear here.</p></div>`;
    $('tmore').hidden=all.length<=shown;
  }
  $('tmore').onclick=()=>{shown+=6;render()};
  $('t-msg').oninput=e=>$('t-chars').textContent=e.target.value.length+' / 300';

  async function load(){
    if(!TESTIMONIAL_ENDPOINT)return;
    try{const r=await fetch(TESTIMONIAL_ENDPOINT+'?t='+Date.now());const j=await r.json();remote=(j.reviews||[]).map(x=>({id:String(x.id),name:String(x.name||'').slice(0,40),shop:String(x.shop||'').slice(0,60),rating:Math.min(5,Math.max(1,+x.rating||5)),message:String(x.message||'').slice(0,300),ts:+x.ts||Date.now()}));render()}catch(e){}
  }

  $('tform').onsubmit=async e=>{
    e.preventDefault();
    if($('t-hp').value)return; // bot trap
    const name=$('t-name').value.trim(),msg=$('t-msg').value.trim(),rate=(document.querySelector('input[name=rate]:checked')||{}).value,shop=$('t-shop').value;
    if(name.length<2)return toast('Please enter your name'),$('t-name').focus();
    if(!rate)return toast('Please choose a star rating');
    if(msg.length<10)return toast('Review is too short (min 10 characters)'),$('t-msg').focus();
    if(Date.now()-(+localStorage.getItem(LAST)||0)<60000)return toast('Please wait a minute before posting again');
    const t={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,shop,rating:+rate,message:msg,ts:Date.now()};
    const l=mine();l.push(t);try{localStorage.setItem(KEY,JSON.stringify(l));localStorage.setItem(LAST,Date.now())}catch(_){}
    if(TESTIMONIAL_ENDPOINT){try{await fetch(TESTIMONIAL_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify(t)})}catch(_){}}
    e.target.reset();$('t-chars').textContent='0 / 300';render();toast('Thank you! Your review has been posted ✨');
    $('tlist').scrollIntoView({behavior:'smooth',block:'center'});
  };
  render();load();reveal();
});
