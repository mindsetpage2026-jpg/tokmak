{
/* ================= AYARLAR ================= */
const SUPABASE_URL='https://cbytdoygmlteqrvtayxk.supabase.co';
const SUPABASE_KEY='sb_publishable_9rIeIL_LsUYjyBxbByqASA_P9lcGtu-';
const TERMS_VERSION='2026-12-08',KVKK_VERSION='2026-12-08';
const CATS=[{k:'ev',n:'Ev & Mutfak',c:'#f2b84b'},{k:'antika',n:'Antika',c:'#c99a6b'},{k:'koleksiyon',n:'Koleksiyon',c:'#a99bf5'},{k:'saat',n:'Saat & Aksesuar',c:'#7fb2ea'},{k:'elektronik',n:'Elektronik',c:'#6fd1c4'},{k:'giyim',n:'Giyim',c:'#f29bb0'},{k:'sneaker',n:'Sneaker',c:'#ff9a6b'},{k:'kitap',n:'Kitap & Plak',c:'#b8c48a'}];
const DUR=[[1,'1 saat'],[24,'1 gün'],[72,'3 gün'],[168,'7 gün']];
const SOON=6*36e5;

const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const S={view:'kesfet',id:null,cat:'all',tab:'active',L:[],LD:null,H:[],O:[],session:null,prof:null,loaded:false,err:'',adm:{tab:'pending',users:[],orders:[]},photos:[],busy:false};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tl=n=>'₺'+Math.round(Number(n)||0).toLocaleString('tr-TR');
const cat=k=>CATS.find(c=>c.k===k)||CATS[0];
const ms=d=>new Date(d).getTime();
const now=()=>Date.now();
const img=p=>sb.storage.from('listing-images').getPublicUrl(p).data.publicUrl;
const dt=d=>d?new Date(d).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
function left(x){if(x<=0)return 'Bitti';const s=Math.floor(x/1e3),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),z=s%60;if(d)return d+' g '+h+' sa';if(h)return h+' sa '+m+' dk';return m+' dk '+String(z).padStart(2,'0')+' sn';}
const ended=l=>now()>=ms(l.ends_at);
const minBid=l=>l.bid_count>0?l.current_price+l.min_step:l.start_price;
let toastT;function toast(t){clearTimeout(toastT);let e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';e.setAttribute('role','status');document.body.append(e);}e.textContent=t;toastT=setTimeout(()=>e.remove(),3800);}
function errText(e){const m=(e&&(e.message||e.error_description))||'';
  if(/Invalid login credentials/i.test(m))return 'E-posta veya şifre hatalı.';
  if(/Email not confirmed/i.test(m))return 'E-posta adresini henüz doğrulamadın. Gelen kutundaki bağlantıya tıkla.';
  if(/already registered|already been registered/i.test(m))return 'Bu e-posta ile zaten bir hesap var.';
  if(/Password should be|password/i.test(m)&&/least/i.test(m))return 'Şifre en az 8 karakter olmalı.';
  if(/rate limit|too many/i.test(m))return 'Çok fazla deneme yapıldı. Biraz sonra tekrar dene.';
  if(/Database error saving new user/i.test(m))return 'Kayıt oluşturulamadı. Bilgilerini kontrol et: e-posta bilinen bir sağlayıcıdan olmalı, kullanıcı adı alınmamış olmalı.';
  if(/Failed to fetch|NetworkError/i.test(m))return 'Bağlantı kurulamadı. İnternetini kontrol et.';
  return m||'Bir hata oluştu.';}
const I={clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
 shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'};
function normPhone(v){const d=String(v||'').replace(/\D/g,'');if(/^905\d{9}$/.test(d))return '+'+d;if(/^05\d{9}$/.test(d))return '+9'+d;if(/^5\d{9}$/.test(d))return '+90'+d;return null;}
const fmtPhone=p=>p?p.replace(/^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/,'0$1 $2 $3 $4'):'';
const MAIL_OK=['gmail.com','googlemail.com','hotmail.com','hotmail.com.tr','outlook.com','outlook.com.tr','live.com','live.com.tr','msn.com','yahoo.com','yahoo.com.tr','ymail.com','icloud.com','me.com','mac.com','yandex.com','yandex.com.tr','yandex.ru','proton.me','protonmail.com','aol.com','gmx.com','gmx.net','gmx.de','mail.ru','mynet.com'];
const mailOk=e=>MAIL_OK.includes(String(e).split('@')[1]?.toLowerCase()||'');
const approved=()=>S.prof&&S.prof.status==='approved';

/* ================= VERİ ================= */
async function loadList(){const {data,error}=await sb.rpc('listing_view');if(error){S.err=errText(error);}else{S.L=data||[];S.err='';}S.loaded=true;render();}
async function loadDetail(id){
  const [a,b]=await Promise.all([sb.rpc('listing_view',{p_id:id}),sb.rpc('bid_history',{p_listing:id})]);
  S.LD=(a.data&&a.data[0])||null;S.H=b.data||[];
  if(S.LD&&ended(S.LD)&&(S.LD.i_lead||S.LD.i_sell)&&S.LD.bid_count>0){await sb.rpc('ensure_order',{p_listing:id});}
  render();}
async function loadOrders(){if(!S.session)return;const {data,error}=await sb.rpc('my_orders');if(error)toast(errText(error));S.O=data||[];render();}
async function loadProfile(){if(!S.session){S.prof=null;S.strikes=[];return;}const [a,b]=await Promise.all([sb.rpc('my_profile'),sb.rpc('my_strikes')]);S.prof=a.data||null;S.strikes=b.data||[];}
async function loadAdmin(){if(!S.prof||!S.prof.is_admin)return;
  if(S.adm.tab==='orders'){const {data,error}=await sb.rpc('admin_orders');if(error)toast(errText(error));S.adm.orders=data||[];}
  else{const {data,error}=await sb.rpc('admin_users',{p_status:S.adm.tab==='all'?null:S.adm.tab});if(error)toast(errText(error));S.adm.users=data||[];}
  render();}
let rt=null,rtT=null,lastRefresh=0;
function refreshSoon(){if(document.hidden)return;clearTimeout(rtT);const wait=Math.max(400,2000-(now()-lastRefresh));
  rtT=setTimeout(()=>{lastRefresh=now();if(S.view==='urun'&&S.id)loadDetail(S.id);else if(S.view==='kesfet')loadList();},wait);}
function realtime(){if(rt)return;
  rt=sb.channel('listings',{config:{private:true}}).on('broadcast',{event:'changed'},refreshSoon).subscribe();
  // Canlı kanal kesilse bile sayfa güncel kalsın: ürün sayfasında 20 sn, ana sayfada 60 sn'de bir yenile
  setInterval(()=>{if(!document.hidden&&S.view==='urun'&&S.id&&now()-lastRefresh>15000)refreshSoon();},20000);
  setInterval(()=>{if(!document.hidden&&S.view==='kesfet'&&now()-lastRefresh>50000)refreshSoon();},60000);}

/* ================= EKRANLAR ================= */
function tile(l,big){const c=cat(l.category),x=ms(l.ends_at)-now(),hot=x>0&&x<36e5;
  return `<div class="tile" style="background:${c.c}">${l.images&&l.images[0]?`<img src="${esc(img(l.images[0]))}" alt="" loading="lazy">`:''}<span class="t${hot?' hot':''}" data-ends="${ms(l.ends_at)}">${esc(left(x))}</span>${l.images&&l.images[0]?'':`<b>${esc(c.n)}</b>`}</div>`;}
function lotCard(l){return `<a class="lot" href="#urun-${esc(l.id)}">${tile(l)}<h3>${esc(l.title)}</h3><div class="p"><span>${l.bid_count?esc(l.bid_count)+' teklif':'Açılış'}</span><span class="num">${esc(tl(l.current_price))}</span></div></a>`;}
function vHome(){
  const done=S.tab==='done',soon=S.tab==='soon',t=now(),inCat=l=>S.cat==='all'||l.category===S.cat,isSoon=l=>!ended(l)&&ms(l.ends_at)-t<=SOON;
  const list=S.L.filter(l=>l.status==='active'&&inCat(l)&&(done?ended(l):soon?isSoon(l):!ended(l))).sort((a,b)=>done?ms(b.ends_at)-ms(a.ends_at):ms(a.ends_at)-ms(b.ends_at));
  const strip=S.tab==='active'?S.L.filter(l=>l.status==='active'&&inCat(l)&&isSoon(l)).sort((a,b)=>ms(a.ends_at)-ms(b.ends_at)).slice(0,10):[];
  const chips=[{k:'all',n:'Tümü'},...CATS].map(c=>`<button class="chip" data-act="cat" data-k="${c.k}" aria-pressed="${S.cat===c.k}">${esc(c.n)}</button>`).join('');
  let body;
  if(!S.loaded)body='<p class="empty">Ürünler yükleniyor…</p>';
  else if(S.err)body=`<p class="empty">${esc(S.err)}</p>`;
  else if(!list.length)body=`<div class="empty"><p>${soon?'Önümüzdeki 6 saat içinde bitecek ürün yok.':done?'Son 30 günde biten açık artırma yok.':'Bu kategoride devam eden açık artırma yok.'}</p>${!done&&!soon?'<a class="btn" href="#sat" style="max-width:260px;margin:0 auto">Ürününü sat</a>':''}</div>`;
  else body=`<div class="grid">${list.map(lotCard).join('')}</div>`;
  return `<div class="hero-intro"><h1>Teklif ver, süre bitince kazan.</h1><p>Hesabında para tutman gerekmez: sadece kazandığında ödersin. Ödemen ürün eline ulaşıp onaylayana kadar emanette bekler.</p></div>
  <div class="chips" role="group" aria-label="Kategoriler">${chips}</div>
  ${strip.length?`<section class="soonbox" aria-labelledby="sb"><div class="row"><h2 id="sb">${I.clock}Bitmek üzere</h2><button class="more" data-act="tab" data-k="soon">Tümünü gör</button></div><div class="soon">${strip.map(lotCard).join('')}</div></section>`:''}
  <div class="tabs"><button data-act="tab" data-k="active" aria-pressed="${S.tab==='active'}">Devam eden</button><button data-act="tab" data-k="soon" aria-pressed="${soon}">Bitmek üzere</button><button data-act="tab" data-k="done" aria-pressed="${done}">Biten</button></div>${body}`;
}
function bidArea(l){
  const done=ended(l);
  if(!done){
    if(l.i_sell)return `<div class="ok">Bu senin ürünün.${l.bid_count?'':' Teklif gelmeden iptal edebilirsin.'}</div>${l.bid_count?'':'<button class="btn ghost" data-act="cancelL">İlanı iptal et</button>'}`;
    if(!S.session)return `<a class="btn" href="#giris">Teklif vermek için giriş yap</a><a class="btn ghost" href="#kayit">Üye ol</a>`;
    if(!S.prof)return '<p class="meta">Hesap bilgilerin yükleniyor…</p>';
    if(S.prof.status==='suspended')return '<div class="bad">Hesabın askıya alındı. Teklif veremezsin.</div>';
    if(!approved())return '<div class="warn">Hesabın onay bekliyor. Onaylandığında teklif verebileceksin.</div>';
    const mb=minBid(l);
    return `<form id="bidf" style="display:grid;gap:10px"><label class="lbl" for="amt">Teklifin (en az ${esc(tl(mb))})</label>
      <div class="step"><button type="button" data-act="dec" aria-label="Azalt">−</button><input id="amt" inputmode="numeric" value="${mb}" aria-describedby="amth"><button type="button" data-act="inc" aria-label="Artır">+</button></div>
      <button class="btn" ${l.i_lead||S.busy?'disabled':''}>${l.i_lead?'En yüksek teklif sende':'Teklif ver'}</button><span class="hint" id="amth">Teklifin bağlayıcıdır; kazanırsan 24 saat içinde ödersin. Her teklif en az ${esc(tl(l.min_step))} artırmalı.</span></form>`;
  }
  if(!l.bid_count)return '<div class="bad">Süre doldu, teklif gelmedi.</div>';
  if(l.has_reserve&&!l.reserve_met&&!l.below_reserve_accepted){
    const until=ms(l.ends_at)+864e5;
    if(l.i_sell)return now()<until?`<div class="warn">Rezerv fiyatın karşılanmadı. En yüksek teklif ${esc(tl(l.current_price))}. İstersen <span data-ends="${until}">${esc(left(until-now()))}</span> içinde bu bedelle satabilirsin; satmazsan ürün satılmamış sayılır.</div><button class="btn" data-act="acceptRes">${esc(tl(l.current_price))} teklifine sat</button>`:'<div class="bad">Rezerv fiyat karşılanmadı, ürün satılmadı.</div>';
    if(l.i_lead)return '<div class="warn">En yüksek teklif sendeydi ama satıcının rezerv fiyatı karşılanmadı. Satıcı 24 saat içinde senin teklifine satmayı kabul ederse ürün senin olur ve sana bildirilir.</div>';
    return '<div class="bad">Açık artırma bitti, rezerv fiyat karşılanmadı.</div>';}
  if(l.i_lead)return `<div class="ok">Kazandın! Ödeme ve takip Siparişlerim'de.</div><a class="btn" href="#siparisler">Siparişe git</a>`;
  if(l.i_sell)return `<div class="ok">Satıldı. Sipariş durumunu Siparişlerim'den takip et.</div><a class="btn ghost" href="#siparisler">Siparişe git</a>`;
  return `<div class="bad">Açık artırma bitti. Kazanan: ${esc(l.leader_masked||'')}</div>`;
}
function vDetail(){
  const l=S.LD;if(!l)return `<a class="back" href="#kesfet">‹ Keşfet</a><p class="empty">${S.loaded?'Bu ürün bulunamadı ya da kaldırıldı.':'Yükleniyor…'}</p>`;
  const c=cat(l.category),done=ended(l);
  const gal=l.images&&l.images.length?l.images.map((p,i)=>`<img src="${esc(img(p))}" alt="${esc(l.title)} fotoğraf ${i+1}">`).join(''):`<div class="ph" style="background:${c.c}">${esc(c.n)}</div>`;
  const hist=S.H.length?`<ul class="hist">${S.H.map(b=>`<li><span>${esc(b.name)} · <span class="meta">${esc(dt(b.created_at))}</span></span><span class="num">${esc(tl(b.amount))}</span></li>`).join('')}</ul>`:`<p class="meta" style="margin:0">Henüz teklif yok. Açılış fiyatı ${esc(tl(l.start_price))}.</p>`;
  const leadTxt=!l.bid_count?'Henüz teklif yok':l.i_lead?'En yüksek teklif sende':'En yüksek: '+(l.leader_masked||'');
  return `<div class="dt"><a class="back" href="#kesfet">‹ Keşfet</a><div class="dgrid">
  <div><div class="gal" id="gal">${gal}</div>${l.images&&l.images.length>1?'<div class="galnav"><button data-act="gprev" aria-label="Önceki fotoğraf">‹</button><button data-act="gnext" aria-label="Sonraki fotoğraf">›</button></div>':''}</div>
  <div><h1>${esc(l.title)}</h1><div class="meta">${esc(c.n)} · Satıcı: ${esc(l.seller_name)} · ${esc(l.seller_sales)} tamamlanan satış${l.seller_cancels?` · <span style="color:var(--bad)">son 1 yılda ${esc(l.seller_cancels)} satıcı kaynaklı iptal</span>`:''}</div>${l.has_reserve?`<div class="${l.reserve_met?'ok':'warn'}" style="margin-top:10px;display:inline-block;padding:6px 12px">${l.reserve_met?'Rezerv fiyat karşılandı: en yüksek teklif kazanır':'Rezerv fiyat henüz karşılanmadı'}</div>`:''}${l.description?`<p class="desc">${esc(l.description)}</p>`:''}
  <div class="card bidbox"><div class="row"><div><div class="lbl">${done?'Son teklif':'Güncel teklif'}</div><div class="big">${esc(tl(l.current_price))}</div><div class="lead" style="color:${l.i_lead?'var(--ok)':'var(--mut)'}">${esc(leadTxt)}</div></div>
  <div class="clock"><div class="lbl">${done?'Bitiş':'Kalan süre'}</div><div class="num" data-ends="${ms(l.ends_at)}">${esc(left(ms(l.ends_at)-now()))}</div></div></div>${bidArea(l)}</div>
  <ul class="rules"><li>${I.clock}Son 2 dakikada gelen teklif süreyi 2 dakikaya uzatır.</li><li>${I.card}Hesabında para tutman gerekmez; kazanırsan 24 saat içinde ödersin.</li><li>${I.shield}Ödemen ürünü teslim alıp onaylayana kadar emanette bekler.</li><li>${I.shield}Satıcı kazanılan bedelle satmak zorundadır; vazgeçen satıcıya ceza puanı verilir ve ödemen iade edilir.</li></ul>
  <h2>Teklif geçmişi</h2><div class="card">${hist}</div></div></div></div>`;
}
function needAuth(t){return `<div class="narrow"><h1 class="pagetitle">${esc(t)}</h1><div class="card" style="display:grid;gap:12px"><p style="margin:0">Bu sayfa için giriş yapmalısın.</p><a class="btn" href="#giris">Giriş yap</a><a class="btn ghost" href="#kayit">Üye ol</a></div></div>`;}
function thumbs(){return S.photos.map((p,i)=>`<figure><img src="${esc(p.url)}" alt="Seçilen fotoğraf ${i+1}"><button type="button" data-act="rmph" data-i="${i}" aria-label="Fotoğrafı kaldır">×</button></figure>`).join('');}
function drawThumbs(){const t=$('#thumbs');if(t)t.innerHTML=thumbs();}
function vSell(){
  if(!S.session)return needAuth('Ürün sat');
  if(!approved())return `<div class="narrow"><h1 class="pagetitle">Ürün sat</h1><div class="warn">${S.prof&&S.prof.status==='suspended'?'Hesabın askıya alındı.':'Hesabın onaylandığında ürün ekleyebileceksin.'}</div></div>`;
  return `<div class="narrow"><h1 class="pagetitle">Ürün sat</h1><p class="meta" style="margin:0 0 14px">Açık artırma başladıktan ve teklif geldikten sonra ilan iptal edilemez.</p>
  <form id="sellf" class="card">
  <div style="display:grid;gap:8px"><span style="font-size:14px;font-weight:600">Fotoğraflar (en fazla 6)</span><div class="thumbs" id="thumbs">${thumbs()}</div>
  <label class="btn ghost sm" style="width:max-content;cursor:pointer">Fotoğraf ekle<input type="file" id="ph" accept="image/jpeg,image/png,image/webp" multiple hidden></label><span class="hint">Ürünün kendi gerçek fotoğraflarını kullan; kusurları da göster.</span></div>
  <label class="f">Ürün başlığı<input name="baslik" maxlength="80" placeholder="Örn. 6 adet çay bardağı, altın yaldızlı"></label>
  <label class="f">Kategori<select name="kategori">${CATS.map(c=>`<option value="${c.k}">${esc(c.n)}</option>`).join('')}</select></label>
  <label class="f">Açıklama<textarea name="aciklama" maxlength="1500" placeholder="Durumu, kusurları, ölçüleri"></textarea></label>
  <div class="two"><label class="f">Açılış fiyatı (₺)<input name="acilis" type="number" inputmode="numeric" min="1" value="100"></label><label class="f">Min. artış (₺)<input name="artis" type="number" inputmode="numeric" min="1" value="10"></label></div>
  <label class="f">Rezerv fiyat (₺, isteğe bağlı)<input name="rezerv" type="number" inputmode="numeric" min="1" placeholder="Boş bırakılabilir"><span class="hint">Gizli en düşük satış fiyatın. Teklifler bu tutara ulaşmazsa satmak zorunda değilsin. Rezervsiz ilanlar daha çok teklif alır. Rezervi aşan teklif geldiğinde satış bağlayıcıdır, vazgeçmek ceza puanı getirir.</span></label>
  <label class="f">Süre<select name="sure">${DUR.map(([v,n])=>`<option value="${v}" ${v===24?'selected':''}>${n}</option>`).join('')}</select></label>
  <label class="chk"><input type="checkbox" name="onay"><span>Ürünün bana ait ve <strong>orijinal</strong> olduğunu, açıklamanın doğru olduğunu, <button type="button" class="linkbtn" data-act="legal" data-k="yasakli">yasaklı ürünler</button> arasında olmadığını ve satılınca mühür etiketiyle göndereceğimi onaylıyorum.</span></label>
  <button class="btn" ${S.busy?'disabled':''}>${S.busy?'Yükleniyor…':'Açık artırmayı başlat'}</button></form></div>`;
}
function sellerCancel(id){return `<details><summary class="linkbtn" style="list-style:none;cursor:pointer;padding:8px 0;color:var(--bad)">Satıştan vazgeç</summary><form class="scf" data-id="${id}" style="display:grid;gap:10px;margin-top:8px"><div class="bad">Açık artırma kazanılan bedelle bağlayıcıdır. Vazgeçersen hesabına ceza puanı yazılır, ilan sayfanda "satıcı kaynaklı iptal" olarak görünür; 90 gün içinde 3 ceza puanında hesabın askıya alınır.</div><label class="f">Vazgeçme sebebin<textarea name="not" maxlength="500"></textarea></label><button class="btn ghost">Yine de vazgeç</button></form></details>`;}
const OSTEPS=[['awaiting_payment','Ödeme bekleniyor','Kazanan 24 saat içinde öder.'],['paid','Ödeme alındı, emanette','Para satıcıya geçmedi.'],['shipped','Kargoya verildi','Mühür etiketli paket yolda.'],['delivered','Teslim edildi','3 gün içinde onayla ya da sorun bildir.'],['completed','Tamamlandı','Ödeme satıcıya aktarıldı.']];
function vOrders(){
  if(!S.session)return needAuth('Siparişlerim');
  const head='<h1 class="pagetitle">Siparişlerim</h1>';
  if(!S.O.length)return `<div class="narrow">${head}<p class="empty">Henüz sipariş yok. Kazandığın ya da sattığın ürünler burada görünür.</p></div>`;
  return `<div class="narrow">${head}`+S.O.map(o=>{
    const buyer=o.role==='buyer',idx=OSTEPS.findIndex(s=>s[0]===o.status),special=['disputed','cancelled','expired'].includes(o.status);
    const tlh=OSTEPS.map((s,i)=>`<li class="${special?'':i<=idx?'d':i===idx+1?'n':''}"><div>${esc(s[1])}<span>${esc(s[2])}</span></div></li>`).join('');
    let a='',id=esc(o.listing_id);
    if(o.status==='disputed')a='<div class="bad">Sorun bildirildi. Ödeme donduruldu, inceleme sürüyor. Gerekirse seninle e-postayla iletişime geçilecek.</div>';
    else if(o.status==='cancelled')a=`<div class="bad">${esc({buyer_unpaid:buyer?'Süresinde ödeme yapmadığın için sipariş iptal edildi ve hesabına ceza puanı yazıldı.':'Alıcı süresinde ödemediği için sipariş iptal edildi.',seller_cancel:buyer?'Satıcı satıştan vazgeçti. Ödeme yaptıysan tamamı iade edilir; satıcıya ceza puanı yazıldı.':'Satıştan vazgeçtin; hesabına ceza puanı yazıldı.',seller_no_ship:buyer?'Satıcı süresinde kargolamadığı için sipariş iptal edildi; ödemen iade edilir.':'Süresinde kargolamadığın için sipariş iptal edildi ve ceza puanı yazıldı.',admin:'Sipariş yönetim tarafından iptal edildi.'}[o.cancel_reason]||'Sipariş iptal edildi.')}</div>`;
    else if(o.status==='expired')a=`<div class="bad">${buyer?'Ödeme süresi doldu.':'Alıcı süresinde ödeme yapmadı.'}</div>`;
    else if(o.status==='awaiting_payment')a=buyer?`<div class="warn">Ödeme için son: ${esc(dt(o.pay_deadline))}.</div><button class="btn" disabled>Öde ${esc(tl(o.amount))}</button><span class="hint">Güvenli ödeme altyapısı yakında devreye alınacak. Ödemeler lisanslı ödeme kuruluşu üzerinden alınır; kart bilgin bizde saklanmaz.</span>`:'<p class="meta" style="margin:0">Alıcının ödemesi bekleniyor.</p>'+sellerCancel(id);
    else if(o.status==='paid'&&!buyer)a=`${o.ship_deadline?`<div class="warn">Kargolama için son: ${esc(dt(o.ship_deadline))}</div>`:''}<div class="lbl">Bu kodlu mühür etiketini ürüne tak:</div><div class="seal">${esc(o.seal_code)}</div><form class="shipf" data-id="${id}" style="display:grid;gap:10px"><label class="f">Kargo takip numarası<input name="tn" maxlength="40" pattern="[A-Za-z0-9 -]{5,40}"></label><button class="btn">Kargoya verdim</button></form>${sellerCancel(id)}`;
    else if(o.status==='paid')a='<p class="meta" style="margin:0">Satıcının kargolaması bekleniyor.</p>';
    else if(o.status==='shipped'&&buyer)a=`<div class="lbl">Gelen paketteki mühür kodu bu olmalı:</div><div class="seal">${esc(o.seal_code)}</div><p class="meta" style="margin:0">Kargo takip no: ${esc(o.tracking_no)}</p><button class="btn" data-act="oa" data-a="received" data-id="${id}">Teslim aldım</button>`;
    else if(o.status==='delivered'&&buyer)a=`<p class="meta" style="margin:0">Etiketi sökmeden önce kutu açılış videosu çek. Sorun yoksa onayla.</p><button class="btn" data-act="oa" data-a="complete" data-id="${id}">Ürünü onayla</button><details><summary class="linkbtn" style="list-style:none;cursor:pointer;padding:8px 0">Sorun bildir</summary><form class="dispf" data-id="${id}" style="display:grid;gap:10px;margin-top:8px"><label class="f">Sorunu anlat<textarea name="not" maxlength="1000" placeholder="Ne bekliyordun, ne geldi?"></textarea></label><button class="btn ghost">Sorunu bildir, ödemeyi dondur</button></form></details>`;
    else if(o.status==='shipped')a=`<p class="meta" style="margin:0">Kargoda. Takip no: ${esc(o.tracking_no)}</p>`;
    else if(o.status==='completed')a='<div class="ok">Tamamlandı.</div>';
    else a='<p class="meta" style="margin:0">Alıcının onayı bekleniyor.</p>';
    return `<div class="card ord"><div class="row"><div><div class="lbl">${buyer?'Aldığın · satıcı: ':'Sattığın · alıcı: '}${esc(o.other_name)}</div><a href="#urun-${id}" style="color:inherit;font-weight:700">${esc(o.title)}</a></div><span class="num" style="font-weight:700;white-space:nowrap">${esc(tl(o.amount))}</span></div><ol class="tl">${tlh}</ol>${a}</div>`;}).join('')+'</div>';
}
function vLogin(){return `<div class="narrow"><h1 class="pagetitle">Giriş yap</h1><p class="meta" style="margin:0 0 14px">Gezinmek için üye olman gerekmez; teklif vermek ve ürün satmak için giriş yap.</p>
  <form id="loginf" class="card"><label class="f">E-posta<input name="email" type="email" autocomplete="email" required></label><label class="f">Şifre<input name="pw" type="password" autocomplete="current-password" required></label>
  <button class="btn" ${S.busy?'disabled':''}>Giriş yap</button><button type="button" class="linkbtn" data-act="forgot" style="justify-self:start">Şifremi unuttum</button></form>
  <p class="meta" style="text-align:center">Hesabın yok mu? <a href="#kayit">Üye ol</a></p></div>`;}
function vRegister(){return `<div class="narrow"><h1 class="pagetitle">Üye ol</h1><p class="meta" style="margin:0 0 14px">Kayıt sonrası e-postanı doğrulaman gerekir. Hesabın incelenip onaylandığında teklif verebilir ve ürün satabilirsin.</p>
  <form id="regf" class="card" novalidate>
  <label class="f">Kullanıcı adı<input name="ad" maxlength="30" autocomplete="nickname" required><span class="hint">3-30 karakter; harf, rakam, boşluk, nokta, alt çizgi, tire. Satıcıysan ilanlarında görünür; teklif geçmişinde sadece ilk harfi gösterilir.</span></label>
  <label class="f">E-posta<input name="email" type="email" autocomplete="email" required><span class="hint">Gmail, Hotmail/Outlook, Yahoo, iCloud, Yandex gibi bilinen bir sağlayıcı olmalı.</span></label>
  <label class="f">Cep telefonu<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XX XXX XX XX" maxlength="20" required><span class="hint">Sipariş ve güvenlik bildirimleri için. Diğer üyelere gösterilmez.</span></label>
  <label class="f">Şifre<input name="pw" type="password" minlength="8" autocomplete="new-password" required><span class="hint">En az 8 karakter.</span></label>
  <label class="chk"><input type="checkbox" name="terms" required><span><span class="req">*</span> <button type="button" class="linkbtn" data-act="legal" data-k="uyelik">Üyelik Sözleşmesi</button>'ni okudum ve kabul ediyorum.</span></label>
  <label class="chk"><input type="checkbox" name="kvkk" required><span><span class="req">*</span> Kişisel verilerimin işlenmesine ilişkin <button type="button" class="linkbtn" data-act="legal" data-k="aydinlatma">Aydınlatma Metni</button>'ni okudum.</span></label>
  <label class="chk"><input type="checkbox" name="age" required><span><span class="req">*</span> 18 yaşını doldurdum.</span></label>
  <label class="chk"><input type="checkbox" name="mkt"><span>Kampanya ve yeni açık artırmalardan haberdar olmak için <button type="button" class="linkbtn" data-act="legal" data-k="ticari">ticari elektronik ileti</button> almayı kabul ediyorum. (İsteğe bağlı)</span></label>
  <button class="btn" id="regbtn" disabled>Üye ol</button><span class="hint"><span class="req" style="color:var(--bad)">*</span> işaretli onaylar verilmeden kayıt oluşturulmaz.</span></form>
  <p class="meta" style="text-align:center">Zaten üye misin? <a href="#giris">Giriş yap</a></p></div>`;}
function vAccount(){
  if(!S.session)return needAuth('Hesabım');
  const p=S.prof;if(!p)return '<p class="empty">Yükleniyor…</p>';
  const st={pending:['warn','Onay bekliyor'],approved:['ok','Onaylı'],suspended:['bad','Askıya alındı']}[p.status]||['warn',p.status];
  return `<div class="narrow"><h1 class="pagetitle">Hesabım</h1><div class="${st[0]}" style="margin-bottom:14px">Hesap durumu: ${esc(st[1])}${p.status==='pending'?'. Onaylandığında teklif verebilir ve ürün satabilirsin.':''}</div>
  <form id="accf" class="card"><label class="f">Kullanıcı adı<input name="ad" maxlength="30" value="${esc(p.display_name)}"></label><label class="f">Cep telefonu<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="05XX XXX XX XX" maxlength="20" value="${esc(fmtPhone(p.phone))}"></label>${p.phone?'':'<div class="warn">Telefon numaranı ekle.</div>'}<div class="meta">E-posta: ${esc(S.session.user.email)}</div>
  <label class="chk"><input type="checkbox" name="mkt" ${p.marketing_consent?'checked':''}><span>Ticari elektronik ileti almak istiyorum.</span></label><button class="btn">Kaydet</button></form>
  ${S.strikes&&S.strikes.length?`<div class="bad" style="margin-top:14px">Son 90 günde ${esc(S.strikes.length)} ceza puanın var. 3 puanda hesabın askıya alınır.</div>`:''}
  <div class="card" style="margin-top:14px;display:grid;gap:8px;font-size:14px"><strong>Onayladığın metinler</strong><span class="meta">Üyelik Sözleşmesi sürüm ${esc(p.terms_version)} · ${esc(dt(p.terms_accepted_at))}</span><span class="meta">Aydınlatma Metni sürüm ${esc(p.kvkk_version)}</span><a href="legal.html" target="_blank" rel="noopener">Tüm metinleri görüntüle</a></div>
  <div style="display:grid;gap:10px;margin-top:14px"><button class="btn ghost" data-act="logout">Çıkış yap</button><button class="btn ghost" data-act="delacc" style="color:var(--bad)">Hesabımı sil</button></div></div>`;
}
function vAdmin(){
  if(!S.prof||!S.prof.is_admin)return '<p class="empty">Bu sayfaya erişimin yok.</p>';
  const tb=[['pending','Onay bekleyenler'],['approved','Onaylılar'],['suspended','Askıdakiler'],['orders','Siparişler ve şikâyetler']].map(([k,n])=>`<button data-act="atab" data-k="${k}" aria-pressed="${S.adm.tab===k}">${n}</button>`).join('');
  let b;
  if(S.adm.tab==='orders')b=S.adm.orders.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Ürün</th><th>Tutar</th><th>Durum</th><th>Alıcı / Satıcı</th><th>Not</th><th></th></tr></thead><tbody>${S.adm.orders.map(o=>`<tr><td><a href="#urun-${esc(o.listing_id)}">${esc(o.title)}</a></td><td>${esc(tl(o.amount))}</td><td>${esc(o.status)}</td><td>${esc(o.buyer||'-')} / ${esc(o.seller||'-')}</td><td>${esc(o.dispute_note||'')}</td><td style="white-space:nowrap">${o.status==='disputed'||o.status==='awaiting_payment'?`<button class="btn sm" data-act="aord" data-s="completed" data-id="${esc(o.listing_id)}">Tamamla</button> <button class="btn ghost sm" data-act="aord" data-s="cancelled" data-id="${esc(o.listing_id)}">İptal</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Sipariş yok.</p>';
  else b=S.adm.users.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Kullanıcı</th><th>E-posta</th><th>Telefon</th><th>Kayıt</th><th>Durum</th><th></th></tr></thead><tbody>${S.adm.users.map(u=>`<tr><td>${esc(u.display_name)}</td><td>${esc(u.email)}${u.email_confirmed?'':' <span class="meta">(doğrulanmadı)</span>'}</td><td style="white-space:nowrap">${esc(fmtPhone(u.phone))||'<span class="meta">yok</span>'}${u.phone_shared?` <span style="color:var(--bad);font-weight:600">· ${esc(u.phone_shared)} başka hesapta da var</span>`:''}</td><td>${esc(dt(u.created_at))}</td><td>${esc({pending:'Onay bekliyor',approved:'Onaylı',suspended:'Askıda'}[u.status]||u.status)}</td><td style="white-space:nowrap">${u.status!=='approved'?`<button class="btn sm" data-act="aset" data-s="approved" data-id="${esc(u.id)}">Onayla</button> `:''}${u.status!=='suspended'?`<button class="btn ghost sm" data-act="aset" data-s="suspended" data-id="${esc(u.id)}">Askıya al</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Bu listede kullanıcı yok.</p>';
  return `<h1 class="pagetitle">Yönetim</h1><div class="tabs">${tb}</div>${b}`;
}
function render(){
  const app=$('#app'),f=document.activeElement,keep=f&&f.id==='amt'?f.value:null;
  if(S.view==='sat'&&document.querySelector('#sellf'))return; // formu yazarken yeniden çizme
  if(['giris','kayit'].includes(S.view)&&document.querySelector('#loginf,#regf'))return;
  let h=S.view==='urun'?vDetail():S.view==='sat'?vSell():S.view==='siparisler'?vOrders():S.view==='giris'?vLogin():S.view==='kayit'?vRegister():S.view==='hesap'?vAccount():S.view==='yonetim'?vAdmin():vHome();
  if(S.session&&S.prof&&S.prof.status==='pending'&&!['hesap','kayit','giris'].includes(S.view))h='<div class="banner">Hesabın onay bekliyor. Gezinebilirsin; onaydan sonra teklif verebilir ve ürün satabilirsin.</div>'+h;
  app.innerHTML=h;
  if(keep!==null&&$('#amt')){$('#amt').value=keep;$('#amt').focus();}
  const v=S.view==='urun'?'kesfet':S.view;
  document.querySelectorAll('[data-v]').forEach(a=>{if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  const al=$('#authLink');if(S.session){al.textContent='Hesabım';al.href='#hesap';al.classList.remove('cta');}else{al.textContent='Giriş / Üye ol';al.href='#giris';al.classList.add('cta');}
  $('#adminLink').hidden=!(S.prof&&S.prof.is_admin);
}
function forceRender(){const s=document.querySelector('#sellf,#loginf,#regf');if(s)s.remove();render();}

/* ================= YÖNLENDİRME ================= */
function route(){let h='';try{h=decodeURIComponent(location.hash.slice(1));}catch(e){h='';}
  if(h.includes('access_token')||h.includes('type=recovery'))return;
  if(h.startsWith('urun-')){S.view='urun';S.id=h.slice(5);S.LD=null;S.H=[];forceRender();loadDetail(S.id);}
  else{S.view=['sat','siparisler','giris','kayit','hesap','yonetim'].includes(h)?h:'kesfet';S.id=null;forceRender();
    if(S.view==='kesfet')loadList();if(S.view==='siparisler')loadOrders();if(S.view==='yonetim')loadAdmin();}
  window.scrollTo(0,0);}

/* ================= OLAYLAR ================= */
async function rpc(name,args,okMsg){S.busy=true;const {data,error}=await sb.rpc(name,args);S.busy=false;if(error){toast(errText(error));return null;}if(okMsg)toast(okMsg);return data??true;}
let legalDoc=null;
async function openLegal(k){const d=$('#legal');$('#legalB').textContent='Yükleniyor…';d.showModal();
  try{if(!legalDoc){const r=await fetch('legal.html');legalDoc=new DOMParser().parseFromString(await r.text(),'text/html');}
    const a=legalDoc.getElementById(k);$('#legalT').textContent=a?a.querySelector('h1').textContent:'Metin';$('#legalB').innerHTML=a?a.innerHTML:'Metin bulunamadı.';$('#legalB').scrollTop=0;}
  catch(e){$('#legalB').innerHTML='Metin yüklenemedi. <a href="legal.html" target="_blank" rel="noopener">Ayrı sayfada aç</a>.';}}
async function addPhotos(files){
  for(const f of [...files]){if(S.photos.length>=6){toast('En fazla 6 fotoğraf ekleyebilirsin.');break;}
    if(!/^image\/(jpeg|png|webp)$/.test(f.type)){toast('Sadece JPG, PNG veya WEBP yükleyebilirsin.');continue;}
    try{const blob=await shrink(f);S.photos.push({blob,url:URL.createObjectURL(blob)});}catch(e){toast('Fotoğraf okunamadı.');}}
  drawThumbs();const i=$('#ph');if(i)i.value='';}
function shrink(file){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const M=1600,r=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(),'image/jpeg',.85);URL.revokeObjectURL(im.src);};im.onerror=rej;im.src=URL.createObjectURL(file);});}

document.addEventListener('change',e=>{
  if(e.target.id==='ph')addPhotos(e.target.files);
  const rf=e.target.closest('#regf');if(rf){const E=rf.elements;$('#regbtn').disabled=!(E.terms.checked&&E.kvkk.checked&&E.age.checked);}
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  if(a==='cat'){S.cat=b.dataset.k;render();}
  else if(a==='tab'){S.tab=b.dataset.k;render();}
  else if(a==='inc'||a==='dec'){const l=S.LD,i=$('#amt');if(!l||!i)return;const mb=minBid(l),v=Math.round(+i.value)||mb;i.value=Math.max(mb,v+(a==='inc'?1:-1)*l.min_step);}
  else if(a==='gprev'||a==='gnext'){const g=$('#gal');g.scrollBy({left:(a==='gnext'?1:-1)*g.clientWidth,behavior:'smooth'});}
  else if(a==='legal'){e.preventDefault();openLegal(b.dataset.k);}
  else if(a==='lclose')$('#legal').close();
  else if(a==='dclose')$('#confirmDel').close();
  else if(a==='rmph'){const p=S.photos.splice(+b.dataset.i,1)[0];if(p)URL.revokeObjectURL(p.url);drawThumbs();}
  else if(a==='acceptRes'){if(await rpc('accept_below_reserve',{p_listing:S.id},'Satış onaylandı. Alıcının ödemesi bekleniyor.'))loadDetail(S.id);}
  else if(a==='cancelL'){if(await rpc('cancel_listing',{p_listing:S.id},'İlan iptal edildi.'))location.hash='kesfet';}
  else if(a==='oa'){if(await rpc('order_action',{p_listing:id,p_action:b.dataset.a},b.dataset.a==='complete'?'Onayladın, teşekkürler.':'Teslim alındı olarak işaretlendi.'))loadOrders();}
  else if(a==='logout'){await sb.auth.signOut();location.hash='kesfet';}
  else if(a==='delacc'){$('#confirmDel').showModal();}
  else if(a==='forgot'){const em=$('#loginf').elements.email.value.trim();if(!em)return toast('Önce e-posta adresini yaz.');
    const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});toast(error?errText(error):'Şifre sıfırlama bağlantısı e-postana gönderildi.');}
  else if(a==='atab'){S.adm.tab=b.dataset.k;loadAdmin();}
  else if(a==='aset'){if(await rpc('admin_set_status',{p_user:id,p_status:b.dataset.s},b.dataset.s==='approved'?'Üye onaylandı.':'Üye askıya alındı.'))loadAdmin();}
  else if(a==='aord'){if(await rpc('admin_order_status',{p_listing:id,p_status:b.dataset.s},'Sipariş güncellendi.'))loadAdmin();}
});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,E=f.elements;
  if(f.id==='bidf'){if(S.busy)return;const amt=Math.round(+$('#amt').value);const r=await rpc('place_bid',{p_listing:S.id,p_amount:amt});
    if(r){toast(r.extended?'Teklifin alındı, süre 2 dakika uzadı.':'Teklifin alındı. En yüksek teklif sende.');loadDetail(S.id);}}
  else if(f.id==='loginf'){S.busy=true;const {error}=await sb.auth.signInWithPassword({email:E.email.value.trim(),password:E.pw.value});S.busy=false;
    if(error)toast(errText(error));else{toast('Hoş geldin.');location.hash='kesfet';}}
  else if(f.id==='regf'){
    const ad=E.ad.value.trim(),em=E.email.value.trim(),pw=E.pw.value,tel=normPhone(E.tel.value);
    if(!tel)return toast('Geçerli bir cep telefonu numarası gir (05XX XXX XX XX).');
    if(!(E.terms.checked&&E.kvkk.checked&&E.age.checked))return toast('Zorunlu onayları vermeden kayıt olamazsın.');
    const nc=await sb.rpc('name_available',{p_name:ad});if(nc.error)return toast(errText(nc.error));if(!nc.data.ok)return toast(nc.data.msg);if(!/^\S+@\S+\.\S+$/.test(em))return toast('Geçerli bir e-posta yaz.');if(!mailOk(em))return toast('Bu e-posta sağlayıcısıyla kayıt olunamıyor. Gmail, Hotmail/Outlook, Yahoo, iCloud veya Yandex adresi kullan.');if(pw.length<8)return toast('Şifre en az 8 karakter olmalı.');
    S.busy=true;$('#regbtn').disabled=true;
    const {data,error}=await sb.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.origin+location.pathname,
      data:{display_name:ad,phone:tel,terms_accepted:true,terms_version:TERMS_VERSION,kvkk_read:true,kvkk_version:KVKK_VERSION,age_ok:true,marketing:E.mkt.checked,ua:navigator.userAgent.slice(0,300)}}});
    S.busy=false;
    if(error){toast(errText(error));$('#regbtn').disabled=false;return;}
    f.outerHTML=`<div class="card ok" style="display:grid;gap:8px"><strong>Kaydın alındı.</strong><span>${esc(em)} adresine bir doğrulama bağlantısı gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsin. Hesabın incelenip onaylandığında teklif verebileceksin.</span></div>`;}
  else if(f.id==='sellf'){
    if(S.busy)return;const title=E.baslik.value.trim(),start=Math.round(+E.acilis.value),step=Math.round(+E.artis.value),res=E.rezerv.value.trim()?Math.round(+E.rezerv.value):null;
    if(res!==null&&!(res>=start))return toast('Rezerv fiyat açılış fiyatından düşük olamaz.');
    if(title.length<3)return toast('Başlık en az 3 karakter olmalı.');if(!(start>=1))return toast('Açılış fiyatı gir.');if(!(step>=1))return toast('Minimum artış gir.');
    if(!S.photos.length)return toast('En az bir fotoğraf ekle.');if(!E.onay.checked)return toast('Onay kutusunu işaretle.');
    S.busy=true;f.querySelector('.btn:last-of-type').disabled=true;const paths=[];const uid=S.session.user.id;
    try{for(const p of S.photos){const path=uid+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.jpg';
        const {error}=await sb.storage.from('listing-images').upload(path,p.blob,{contentType:'image/jpeg',upsert:false});if(error)throw error;paths.push(path);}
      const {data,error}=await sb.rpc('create_listing',{p_title:title,p_category:E.kategori.value,p_description:E.aciklama.value.trim(),p_images:paths,p_start:start,p_step:step,p_duration_hours:+E.sure.value,p_reserve:res});
      if(error)throw error;S.photos.forEach(p=>URL.revokeObjectURL(p.url));S.photos=[];S.busy=false;toast('Ürünün yayında.');location.hash='urun-'+data;}
    catch(err){S.busy=false;if(paths.length)sb.storage.from('listing-images').remove(paths);toast(errText(err));f.querySelector('.btn:last-of-type').disabled=false;}}
  else if(f.classList.contains('shipf')){if(await rpc('order_action',{p_listing:f.dataset.id,p_action:'ship',p_note:E.tn.value},'Kargoya verildi olarak işaretlendi.'))loadOrders();}
  else if(f.classList.contains('scf')){if(await rpc('order_action',{p_listing:f.dataset.id,p_action:'seller_cancel',p_note:E.not.value},'Satıştan vazgeçtin.'))loadOrders();}
  else if(f.classList.contains('dispf')){if(await rpc('order_action',{p_listing:f.dataset.id,p_action:'dispute',p_note:E.not.value},'Sorun bildirildi, ödeme donduruldu.'))loadOrders();}
  else if(f.id==='accf'){if(await rpc('update_my_profile',{p_display_name:E.ad.value,p_marketing:E.mkt.checked,p_phone:E.tel.value},'Kaydedildi.')){await loadProfile();render();}}
  else if(f.id==='delForm'){if(E.onay.value.trim().toLocaleUpperCase('tr-TR')!=='SİL')return toast('Onaylamak için SİL yaz.');
    if(await rpc('delete_my_account',{},'Hesabın silindi.')){$('#confirmDel').close();await sb.auth.signOut();location.hash='kesfet';}}
});
setInterval(()=>{document.querySelectorAll('[data-ends]').forEach(e=>{e.textContent=left(Number(e.dataset.ends)-now());});
  if(S.view==='urun'&&S.LD&&!S.LD._e&&ended(S.LD)&&document.activeElement?.id!=='amt'){S.LD._e=true;loadDetail(S.id);}},1000);
window.addEventListener('hashchange',route);

sb.auth.onAuthStateChange(async(ev,session)=>{
  S.session=session;
  if(ev==='PASSWORD_RECOVERY'){const pw=await askNewPassword();if(pw){const {error}=await sb.auth.updateUser({password:pw});toast(error?errText(error):'Şifren güncellendi.');}location.hash='kesfet';return;}
  setTimeout(async()=>{await loadProfile();if(ev==='SIGNED_IN'&&/access_token|type=/.test(location.hash))location.hash='kesfet';forceRender();if(S.view==='kesfet')loadList();if(S.view==='urun'&&S.id)loadDetail(S.id);if(S.view==='siparisler')loadOrders();if(S.view==='yonetim')loadAdmin();},0);
});
function askNewPassword(){return new Promise(res=>{const d=$('#confirmDel');$('#delT').textContent='Yeni şifre belirle';
  d.querySelector('form').outerHTML='<form class="dlg-b" id="pwForm" style="display:grid;gap:12px;padding-top:16px"><label class="f">Yeni şifre<input name="pw" type="password" minlength="8" autocomplete="new-password"></label><button class="btn">Kaydet</button></form>';
  d.showModal();$('#pwForm').addEventListener('submit',ev=>{ev.preventDefault();ev.stopPropagation();const v=ev.target.elements.pw.value;if(v.length<8)return toast('Şifre en az 8 karakter olmalı.');d.close();res(v);},{once:false});});}
route();realtime();
}
