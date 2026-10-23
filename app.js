import {
  createChatIdentity,
  decryptChatMessage,
  encryptChatMessage,
  unlockChatIdentity,
} from './chat-crypto.mjs';

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
  const API_BASE_URL = window.MLE_CONFIG?.API_BASE_URL || '';
  const GOOGLE_CLIENT_ID = window.MLE_CONFIG?.GOOGLE_CLIENT_ID || '';
  const PREVIEW_MODE = window.MLE_CONFIG?.APP_MODE === 'preview';
  const GOOGLE_ONLY_AUTH = window.MLE_CONFIG?.AUTH_MODE === 'google-only';
  const DISABLE_CHECKOUT = window.MLE_CONFIG?.DISABLE_CHECKOUT === true;
  const COMMUNITY_FEATURES_ENABLED = window.MLE_CONFIG?.COMMUNITY_FEATURES_ENABLED === true;
  const THEME_KEY = 'mle-product-store-theme';
  let currentTheme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  let csrfToken = null;
  let chatIdentity = null;
  let googleScriptPromise = null;
  let categories = [];
  const categoryIcons = { food:'◒', textiles:'▧', home:'⌂', fresh:'❋', bike:'↗', beauty:'✿', 'wall-art':'▤', 'fan-art':'★' };
  const categoryCodeByType = { Food:'food', Textiles:'textiles', Home:'home', Fresh:'fresh', Bike:'bike', Beauty:'beauty', 'Wall art':'wall-art', 'Fan art':'fan-art' };
  const previewCategories = [
    { code:'food', name:'Food & pantry' },
    { code:'textiles', name:'Wear & weave' },
    { code:'home', name:'Home & living' },
    { code:'fresh', name:'Fresh picks' },
    { code:'bike', name:'Bike & ride' },
    { code:'beauty', name:'Beauty & care' },
    { code:'wall-art', name:'Wall stickers' },
    { code:'fan-art', name:'Fan stickers' },
  ];
  const previewDistricts = ['Ariyalur','Chengalpattu','Chennai','Coimbatore','Cuddalore','Dharmapuri','Dindigul','Erode','Kallakurichi','Kancheepuram','Kanniyakumari','Karur','Krishnagiri','Madurai','Mayiladuthurai','Nagapattinam','Namakkal','Nilgiris','Perambalur','Pudukkottai','Ramanathapuram','Ranipet','Salem','Sivaganga','Tenkasi','Thanjavur','Theni','Thoothukudi','Tiruchirappalli','Tirunelveli','Tirupathur','Tiruppur','Tiruvallur','Tiruvannamalai','Tiruvarur','Vellore','Viluppuram','Virudhunagar'];
  let districts = PREVIEW_MODE ? previewDistricts : [];

  const plans = [
    { id:'local-free', name:'Local seller', label:'FREE AT LAUNCH', range:'Tamil Nadu marketplace', fee:'No subscription fee', cut:'No per-order fee published', detail:'Sellers manage packing and delivery directly with buyers.', icon:'⌂', color:'mint', features:['Create a seller account and apply for approval','Publish products after seller approval','Manage order packing and delivery yourself'] },
  ];
  const defaultProducts = [
    { id:'p1', sellerId:'maker-muthu', seller:'Muthu’s Pantry', category:'Small batch · Madurai', type:'Food', name:'Madurai filter coffee', price:320, oldPrice:380, unit:'250 g', image:'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:128 },
    { id:'p2', sellerId:'maker-nila', seller:'Nila Handloom', category:'Handwoven · Kanchipuram', type:'Textiles', name:'Everyday cotton saree', price:1890, oldPrice:2200, unit:'1 piece', image:'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:96 },
    { id:'p3', sellerId:'maker-ooru', seller:'Ooru Clay Studio', category:'Made by hand · Chennai', type:'Home', name:'Sunday tableware set', price:1240, oldPrice:1480, unit:'4 pieces', image:'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=900&q=85', rating:'5.0', likes:84 },
    { id:'p4', sellerId:'maker-ammu', seller:'Ammu’s Garden', category:'Fresh today · Coimbatore', type:'Fresh', name:'Garden greens box', price:280, oldPrice:340, unit:'Seasonal box', image:'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:63 },
    { id:'p5', sellerId:'maker-nila', seller:'Nila Handloom', category:'Handwoven · Kanchipuram', type:'Textiles', name:'Kanchi handloom tote bag', price:2650, oldPrice:2990, unit:'1 bag', image:'/products/handloom-tote.svg', rating:'4.9', likes:112 },
    { id:'p6', sellerId:'maker-muthu', seller:'Muthu’s Pantry', category:'Small batch · Madurai', type:'Food', name:'Wildflower honey', price:460, oldPrice:520, unit:'350 g', image:'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:52 },
    { id:'p7', sellerId:'maker-thendral', seller:'Thendral Moto', category:'Ride-ready · Coimbatore', type:'Bike', name:'Everyday brake pad set', price:680, oldPrice:780, unit:'Front pair', image:'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:46 },
    { id:'p8', sellerId:'maker-thendral', seller:'Thendral Moto', category:'Road essentials · Chennai', type:'Bike', name:'All-weather riding gloves', price:990, oldPrice:1190, unit:'1 pair', image:'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85', rating:'4.7', likes:38 },
    { id:'p9', sellerId:'maker-aazhi', seller:'Aazhi Beauty', category:'Beauty essentials · Chennai', type:'Beauty', name:'Everyday colour lipstick', price:399, oldPrice:499, unit:'3.5 g', image:'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:73 },
    { id:'p10', sellerId:'maker-aazhi', seller:'Aazhi Beauty', category:'Small rituals · Madurai', type:'Beauty', name:'Soft glow essentials kit', price:740, oldPrice:890, unit:'3 pieces', image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:57 },
    { id:'p11', sellerId:'maker-wallflower', seller:'Wallflower Studio', category:'Creative wall art · Chennai', type:'Wall art', name:'Indigo garden wall decals', price:560, oldPrice:690, unit:'Set of 12', image:'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:41 },
    { id:'p12', sellerId:'maker-frame', seller:'Frame by Frame', category:'Tamil cinema fan art · Chennai', type:'Fan art', name:'Rajinikanth · Superstar fan sticker', price:180, oldPrice:220, unit:'Weatherproof vinyl', image:'/stickers/rajinikanth.svg', rating:'New', likes:0 },
    { id:'p13', sellerId:'maker-frame', seller:'Frame by Frame', category:'Master fan art · Chennai', type:'Fan art', name:'Vijay · Master fan sticker', price:180, oldPrice:220, unit:'Weatherproof vinyl', image:'/stickers/vijay-master.svg', rating:'New', likes:0 },
    { id:'p14', sellerId:'maker-frame', seller:'Frame by Frame', category:'Tamil cinema fan art · Madurai', type:'Fan art', name:'Ajith · Ultimate fan sticker', price:180, oldPrice:220, unit:'Weatherproof vinyl', image:'/stickers/ajith.svg', rating:'New', likes:0 },
  ];
  const defaultMakers = [
    { id:'maker-nila', name:'Nila Handloom', type:'Textiles', place:'Kanchipuram', initials:'NH', color:'rose', note:'Woven slowly, worn forever' },
    { id:'maker-ooru', name:'Ooru Clay Studio', type:'Home & living', place:'Chennai', initials:'OC', color:'terracotta', note:'Objects for everyday rituals' },
    { id:'maker-muthu', name:'Muthu’s Pantry', type:'Food & pantry', place:'Madurai', initials:'MP', color:'olive', note:'The taste of home, packed fresh' },
    { id:'maker-ammu', name:'Ammu’s Garden', type:'Fresh produce', place:'Coimbatore', initials:'AG', color:'sage', note:'Grown close. Picked this morning.' },
    { id:'maker-thendral', name:'Thendral Moto', type:'Bike parts & accessories', place:'Coimbatore', initials:'TM', color:'olive', note:'Useful gear for everyday rides' },
    { id:'maker-aazhi', name:'Aazhi Beauty', type:'Beauty & essentials', place:'Chennai', initials:'AB', color:'rose', note:'Little rituals, thoughtfully made' },
    { id:'maker-wallflower', name:'Wallflower Studio', type:'Wall art & stickers', place:'Chennai', initials:'WS', color:'terracotta', note:'Make blank walls feel like yours' },
    { id:'maker-frame', name:'Frame by Frame', type:'Tamil cinema fan art', place:'Chennai', initials:'FF', color:'sage', note:'Original fan-made graphic stickers' },
  ];
  const seed = { user:null, products:[], following:[], saved:[], likedProducts:[], cart:[], conversations:[], selectedCategory:'All', search:'', district:'Chennai', roleView:null };
  let savedCart=[];
  try { const parsed=JSON.parse(localStorage.getItem('mle-product-store-cart')||'[]');if(Array.isArray(parsed))savedCart=parsed.filter((id)=>typeof id==='string').slice(0,100); } catch {}
  let state = { ...seed, cart:savedCart };
  state.sellerApplication = null;
  if(PREVIEW_MODE)categories=previewCategories;
  let pendingPlanId = null;
  state.communityBoard='sellers';
  state.communityDistrict='all';
  // Search and category are temporary discovery controls; don't let a stale
  // filter make products appear missing after the browser is reopened.
  state.search = '';
  state.selectedCategory = 'All';
  state.products = PREVIEW_MODE
    ? [...(state.products || []), ...defaultProducts.filter((item) => !(state.products || []).some((saved) => saved.id === item.id))]
    : [];
  const handloomProduct = state.products.find((item) => item.id === 'p5');
  if (handloomProduct) Object.assign(handloomProduct, { name:'Kanchi handloom tote bag', image:'/products/handloom-tote.svg', unit:'1 bag', category:'Handwoven · Kanchipuram', type:'Textiles' });
  // Only non-sensitive product IDs are saved locally so an interrupted bag survives refresh.
  const persist = () => { try { localStorage.setItem('mle-product-store-cart',JSON.stringify(state.cart.slice(0,100))); } catch {} };
  const productList = () => state.products;
  const makerList = () => PREVIEW_MODE
    ? defaultMakers
    : [...new Map(state.products.map((product) => [product.sellerId, {
      id: product.sellerId,
      name: product.seller,
      place: product.category?.split(' · ').at(-1) || 'Tamil Nadu',
      type: product.type || 'Local maker',
      color: 'sage',
      note: product.description || 'A local maker in Tamil Nadu.',
      avatarUrl: product.sellerAvatarUrl || null,
    }])).values()];
  let toastTimer;
  function toast(message) { const el = $('#toast'); el.textContent = PREVIEW_MODE ? `${message} · UI preview: backend integration is in progress.` : message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3800); }
  function applyTheme(theme) {
    currentTheme=theme==='dark'?'dark':'light';
    document.documentElement.dataset.theme=currentTheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',currentTheme==='dark'?'#171a17':'#f8f8f5');
    const toggle=$('#themeToggle');
    if(toggle){
      const nextTheme=currentTheme==='dark'?'light':'dark';
      toggle.setAttribute('aria-label',`Use ${nextTheme} appearance`);
      toggle.title=`Use ${nextTheme} appearance`;
      toggle.setAttribute('aria-pressed',String(currentTheme==='dark'));
    }
  }
  function toggleTheme() {
    currentTheme=currentTheme==='dark'?'light':'dark';
    localStorage.setItem(THEME_KEY,currentTheme);
    applyTheme(currentTheme);
  }
  function initializeMotion() {
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduceMotion||!('IntersectionObserver' in window)){
      $$('.reveal-on-scroll').forEach((element)=>element.classList.add('is-visible'));
      return;
    }
    const revealObserver=new IntersectionObserver((entries,observer)=>{
      entries.forEach((entry)=>{
        if(!entry.isIntersecting)return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },{threshold:0.12,rootMargin:'0px 0px -40px 0px'});
    $$('.reveal-on-scroll').forEach((element)=>revealObserver.observe(element));
    const hero=$('.hero');
    const art=$('#heroArt');
    if(!hero||!art||!window.matchMedia('(hover: hover) and (pointer: fine)').matches)return;
    let frame=0;
    hero.addEventListener('pointermove',(event)=>{
      if(frame)cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const bounds=hero.getBoundingClientRect();
        const x=(event.clientX-bounds.left)/bounds.width-.5;
        const y=(event.clientY-bounds.top)/bounds.height-.5;
        art.style.setProperty('--back-x',`${-x*9}px`);
        art.style.setProperty('--back-y',`${-y*9}px`);
        art.style.setProperty('--front-x',`${x*6}px`);
        art.style.setProperty('--front-y',`${y*6}px`);
        art.style.setProperty('--ring-x',`${x*3}px`);
        art.style.setProperty('--ring-y',`${y*3}px`);
        frame=0;
      });
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      for(const variable of ['--back-x','--back-y','--front-x','--front-y','--ring-x','--ring-y'])art.style.removeProperty(variable);
    });
  }
  function avatar(name, color='sage', imageUrl=null) { return `<span class="seller-avatar ${color}">${imageUrl?`<img src="${escapeHtml(imageUrl)}" alt="">`:escapeHtml((name || 'M').split(/\s+/).slice(0,2).map((part)=>part[0]).join('').toUpperCase())}</span>`; }
  function profileAvatar(user, fallback='M', imageUrl=user.avatarUrl) { return `<div class="profile-avatar">${imageUrl?`<img src="${escapeHtml(imageUrl)}" alt="">`:escapeHtml((user.name||fallback).slice(0,1).toUpperCase())}</div>`; }
  function getMaker(id) { return makerList().find((maker) => maker.id === id) || { id, name: 'Local maker', place: 'Tamil Nadu', type: 'Local maker', color: 'sage', note: '' }; }
  function filteredProducts() {
    const query = state.search.trim().toLowerCase();
    return productList().filter((product) => (state.selectedCategory === 'All' || (product.categoryCode || categoryCodeByType[product.type]) === state.selectedCategory) && (!query || `${product.name} ${product.seller} ${product.category}`.toLowerCase().includes(query)));
  }
  function renderCategories() {
    const row=$('#categoryRow');
    const available=categories.filter((category)=>PREVIEW_MODE||state.products.some((product)=>product.categoryCode===category.code));
    row.classList.toggle('hidden',!available.length||(!PREVIEW_MODE&&!state.products.length));
    $('#categoryFilters').innerHTML=[{code:'All',name:'Everything'},...available].map((category)=>`<button class="category ${state.selectedCategory===category.code?'active':''}" data-action="category" data-category="${escapeHtml(category.code)}"><span class="cat-symbol">${category.code==='All'?'✳':categoryIcons[category.code]||'✳'}</span><span>${escapeHtml(category.name)}</span></button>`).join('');
  }
  function productCard(product) {
    const maker = getMaker(product.sellerId);
    const media = product.mediaType === 'video' ? `<video src="${escapeHtml(product.image)}" muted playsinline loop autoplay preload="metadata" aria-label="Video of ${escapeHtml(product.name)}"></video><span class="video-indicator">▶</span>` : `<img src="${escapeHtml(product.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80')}" alt="${escapeHtml(product.name)}" loading="lazy">`;
    return `<article class="product-card" data-product="${escapeHtml(product.id)}"><div class="product-photo" data-action="product" data-id="${escapeHtml(product.id)}">${media}<span class="product-tag">${escapeHtml(product.tag || product.category || 'Made nearby')}${PREVIEW_MODE?' · PREVIEW':''}</span>${PREVIEW_MODE||API_BASE_URL?`<button class="save-button ${state.saved.includes(product.id)?'saved':''}" data-action="save" data-id="${escapeHtml(product.id)}" aria-label="Save ${escapeHtml(product.name)}">${state.saved.includes(product.id)?'♥':'♡'}</button>`:''}</div><div class="product-meta">${avatar(maker.name,maker.color,maker.avatarUrl)}<span>${escapeHtml(maker.name)}</span></div><h3 class="product-title">${escapeHtml(product.name)}</h3><p class="product-sub">${escapeHtml(product.category || 'Made in Tamil Nadu')}${PREVIEW_MODE?` · ★ ${escapeHtml(product.rating || 'New')}`:''}</p><div class="product-foot"><span class="price">${money(product.price)}${PREVIEW_MODE&&product.oldPrice?` <del>${money(product.oldPrice)}</del>`:''}</span><span class="unit">${escapeHtml(product.unit || '1 piece')}</span></div>${COMMUNITY_FEATURES_ENABLED&&API_BASE_URL?`<button class="product-like ${product.liked?'liked':''}" data-action="product-like" data-id="${escapeHtml(product.id)}" aria-label="Like ${escapeHtml(product.name)}"><span aria-hidden="true">${product.liked?'♥':'♡'}</span> ${product.likeCount||0}</button>`:''}</article>`;
  }
  function renderHomeGrid() {
    const products = filteredProducts().sort((a,b)=>{
      const followed=Number(state.following.includes(b.sellerId))-Number(state.following.includes(a.sellerId));
      if(followed)return followed;
      const nearby=Number(b.sellerDistrict===state.district)-Number(a.sellerDistrict===state.district);
      if(nearby)return nearby;
      return (b.likeCount||0)-(a.likeCount||0);
    });
    $('#productGrid').innerHTML = products.length ? products.map(productCard).join('') : `<div class="empty-state product-empty"><span>${state.search||state.selectedCategory!=='All'?'⌕':'✳'}</span><h2>${state.search||state.selectedCategory!=='All'?'No matching products yet.':PREVIEW_MODE?'No local finds just yet.':'The local marketplace is getting started.'}</h2><p>${state.search||state.selectedCategory!=='All'?'Try a different search or category.':PREVIEW_MODE?'Try another search or category. The good stuff is still out there.':'Approved seller products will appear here as they are published. Be among the first to bring your shop online.'}</p>${state.search||state.selectedCategory!=='All'?'<button class="button-dark" data-action="clear-filters">Clear filters <span>↗</span></button>':!PREVIEW_MODE?'<button class="button-dark" data-action="auth-seller">Open a seller account <span>↗</span></button>':''}</div>`;
    const hasCatalog=PREVIEW_MODE||state.products.length>0;
    document.body.classList.toggle('catalog-empty',!hasCatalog);
    $('.feed-section .eyebrow').innerHTML=hasCatalog?'THE LOCAL EDIT <span class="heading-line"></span>':'MARKETPLACE <span class="heading-line"></span>';
    $('.feed-section h2').innerHTML=hasCatalog?'A good place to <em>begin.</em>':'A new home for <em>local finds.</em>';
    $('#viewAll').classList.toggle('hidden',!hasCatalog);
    const featured=state.products.find((product)=>product.image&&product.mediaType!=='video');
    const heroImage=$('#heroImage');
    const heroCaption=$('#heroCaption');
    $('#heroEmptyArt').classList.toggle('hidden',hasCatalog);
    if(featured){
      heroImage.src=featured.image;
      heroImage.alt=featured.name;
      heroImage.classList.remove('hidden');
      $('#heroProductName').textContent=featured.name;
      $('#heroSellerName').textContent=featured.seller;
      heroCaption.classList.remove('hidden');
    }else{
      heroImage.removeAttribute('src');
      heroImage.classList.add('hidden');
      heroCaption.classList.add('hidden');
    }
    renderMakers();
    renderCategories();
  }
  function renderMakers() {
    const makers=makerList().slice(0,4);
    $('#makerList').innerHTML = makers.length?makers.map((maker) => `<div class="maker-row">${avatar(maker.name,maker.color,maker.avatarUrl)}<div class="maker-info"><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div>${PREVIEW_MODE||API_BASE_URL?`<button class="follow-button ${state.following.includes(maker.id)?'following':''}" data-action="follow" data-id="${escapeHtml(maker.id)}">${state.following.includes(maker.id)?'Following':'Follow +'}</button>`:''}</div>`).join(''):'<p class="faint">No local makers are listed yet.</p>';
  }
  function plansMarkup() {
    return `<div class="eyebrow plain">SELLER PLAN · FREE AT LAUNCH</div><h2 id="modalTitle">Start selling locally.</h2><p>The free plan includes a local storefront and product listings. Paid marketing packages are being prepared and will be published with clear pricing before they become available. Buyers pay sellers directly at delivery by cash or UPI; the marketplace does not collect payments online.</p><div class="plan-grid">${plans.map((plan) => `<article class="plan-card"><span class="plan-icon">${plan.icon}</span><span class="plan-label">${plan.label}</span><h3>${plan.name}</h3><span class="plan-range">${plan.range}</span><strong>${plan.fee}</strong><p>${plan.detail}</p><div class="plan-cut">${plan.cut}</div><button data-action="choose-plan" data-id="${plan.id}">${state.user?.role==='seller'?'Your current plan':'Apply to sell'} ↗</button></article>`).join('')}<article class="plan-card"><span class="plan-icon">✳</span><span class="plan-label">COMING SOON</span><h3>Marketing packages</h3><span class="plan-range">More ways to reach local shoppers</span><strong>Pricing to be announced</strong><p>Promotional tools and seller spotlights are being planned. No paid promotion is active yet.</p><div class="plan-cut">No charge until a package is published and selected.</div><button type="button" disabled>Coming soon</button></article></div>`;
  }
  function openDistrictPicker() {
    if(!districts.length){toast('Districts are still loading. Please try again.');return;}
    showModal(`<div class="modal-kicker">SHOPPING IN TAMIL NADU</div><h2 id="modalTitle">Choose your district.</h2><p>We’ll use this to bring nearby makers and local delivery options closer to you.</p><label class="district-search"><span>⌕</span><input id="districtSearch" type="search" placeholder="Search districts" autocomplete="off"></label><div class="district-grid" id="districtGrid">${districts.map((district)=>`<button type="button" class="district-option ${state.district===district?'selected':''}" data-action="select-district" data-id="${escapeHtml(district)}"><span class="district-radio">${state.district===district?'✓':''}</span><span>${escapeHtml(district)}</span></button>`).join('')}</div><p class="district-count" id="districtCount">${districts.length} districts in Tamil Nadu</p>`,'district-modal');
    $('#districtSearch').addEventListener('input',(event)=>{
      const query=event.target.value.trim().toLowerCase();let visible=0;
      $$('.district-option').forEach((option)=>{const match=option.dataset.id.toLowerCase().includes(query);option.classList.toggle('hidden',!match);if(match)visible++;});
      $('#districtCount').textContent=query?`${visible} matching district${visible===1?'':'s'}`:`${districts.length} districts in Tamil Nadu`;
    });
    $('#districtSearch').focus();
  }
  async function updateDistrict(district) {
    if(!districts.includes(district))return;
    if(API_BASE_URL&&state.user){
      const result=await apiRequest('/users/me',{method:'PATCH',body:JSON.stringify({location:district})});
      if(!result)return;
      state.user=adaptApiUser(result.user||result);
    }
    state.district=district;
    if(state.user)state.user.location=district;
    persist();syncLocation();closeModal();renderHomeGrid();toast(`Shopping location set to ${district}.`);
  }
  function sellerApplicationMarkup(user) {
    const application=state.sellerApplication||{};
    const selectedCategories=new Set(application.product_categories||[]);
    const categoryOptions=categories.map((category)=>`<label class="seller-category-option"><input type="checkbox" name="product_categories" value="${escapeHtml(category.code)}" ${selectedCategories.has(category.code)?'checked':''}> ${escapeHtml(category.name)}</label>`).join('');
    const districtOptions=districts.map((district)=>`<option value="${escapeHtml(district)}" ${application.district===district||(!application.district&&user.location===district)?'selected':''}>${escapeHtml(district)}</option>`).join('');
    return `<section class="dashboard-section"><div class="dashboard-section-head"><h3>Seller application</h3><span>${application.status==='submitted'?'Submitted · awaiting review':'Complete to request review'}</span></div><p class="faint">Tell us about your shop and what you make. We do not collect PAN, GSTIN, bank details, or identity documents in this application.</p><form class="modal-form" id="sellerApplicationForm"><div class="field"><label>Business / shop name</label><input name="business_name" value="${escapeHtml(user.storeName||'')}" required minlength="2" maxlength="160"></div><div class="field"><label>Business type</label><select name="seller_type" required><option value="">Choose one</option><option value="individual" ${application.seller_type==='individual'?'selected':''}>Individual</option><option value="proprietorship" ${application.seller_type==='proprietorship'?'selected':''}>Sole proprietorship</option><option value="partnership" ${application.seller_type==='partnership'?'selected':''}>Partnership</option><option value="company" ${application.seller_type==='company'?'selected':''}>Company</option></select></div><div class="field"><label>Contact phone</label><input name="contact_phone" type="tel" autocomplete="tel" pattern="(\\+?91)?[6-9][0-9]{9}" placeholder="9876543210" value="${escapeHtml(application.contact_phone||user.phone||'')}" required></div><div class="field"><label>Business address</label><textarea name="business_address" minlength="8" maxlength="500" required>${escapeHtml(application.business_address||'')}</textarea></div><div class="field"><label>District</label><select name="district" required><option value="">Choose district</option>${districtOptions}</select></div><fieldset class="field"><legend>What do you sell? Select all that apply.</legend><div class="seller-category-list">${categoryOptions}</div></fieldset><div class="field"><label>About your business and products</label><textarea name="business_description" maxlength="2000" required>${escapeHtml(application.business_description||'')}</textarea></div><label class="seller-policy-check"><input type="checkbox" name="policy_accepted" required><span>I confirm these details are accurate and agree that MakeLifeEasy may review this seller application and listing information.</span></label><button class="button-dark form-button" type="submit">${application.status==='submitted'?'Update application':'Submit for admin review'} <span>↗</span></button></form></section>`;
  }
  function profilePage() {
    if (!state.user) return `<div class="dash-hero"><div class="eyebrow">YOUR PRODUCT STORE PROFILE</div><h1>Your corner of local.</h1><p>Sign in to see your profile, saved finds, and seller tools.</p><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button><button class="text-button" data-action="auth-signup"> Create an account</button></div>`;
    const user=state.user; const isSeller=user.role==='seller'; const myProducts=state.products.filter((product)=>product.sellerId===(user.sellerId||user.id));
    if(!PREVIEW_MODE&&user.role==='rider')return `<div class="profile-header">${profileAvatar(user,'R')}<div><h1>${escapeHtml(user.name)}</h1><p>Delivery partner · ${escapeHtml(user.location||'Tamil Nadu')}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><div class="empty-state"><span>↗</span><h2>Delivery partner tools are not available yet.</h2><p>Routes, applications, and delivery tracking are not connected to this site.</p></div><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(!PREVIEW_MODE&&(user.role==='admin'||user.role==='superadmin'))return `<div class="profile-header">${profileAvatar(user,'A')}<div><h1>${escapeHtml(user.name)}</h1><p>${user.role==='superadmin'?'Superadmin · Platform owner':'Administrator'} · Product Store</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><div class="dash-hero"><div class="eyebrow">ROLE-RESTRICTED OPERATIONS</div><h1>${user.role==='superadmin'?'Platform operations':'Seller applications'}</h1><p>${user.role==='superadmin'?'Search verified employee accounts and grant or revoke individual admin access. Never share account passwords.':'Review completed seller applications before their products go live.'}</p></div>${user.role==='superadmin'?'<section class="dashboard-section"><h3>Employee admin access</h3><p class="faint">Employees create and verify their own accounts first. Search by name or email to manage admin access.</p><form id="adminUserSearchForm" class="admin-user-search"><input name="query" type="search" minlength="2" maxlength="100" placeholder="Search verified name or email" required><button class="button-dark">Search accounts <span>↗</span></button></form><div id="adminUserResults"></div></section>':''}<section class="dashboard-section" id="adminSellerList"><p class="faint">Loading seller applications…</p></section>${COMMUNITY_FEATURES_ENABLED?'<section class="dashboard-section" id="adminCommunityReports"><p class="faint">Loading community reports…</p></section>':''}<section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(!PREVIEW_MODE)return `<div class="profile-header">${profileAvatar(user,'Y',isSeller?(user.storeAvatarUrl||user.avatarUrl):user.avatarUrl)}<div><h1>${escapeHtml(isSeller?(user.storeName||user.name):user.name)}</h1><p>${escapeHtml(user.role)} · ${escapeHtml(user.location||'Tamil Nadu')} ${user.email?`· ${escapeHtml(user.email)}`:''}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><section class="dashboard-section"><h3>Orders</h3><button class="text-link" data-action="view-orders">View your orders ↗</button></section>${isSeller?`<section class="dashboard-section"><div class="dashboard-section-head"><h3>Your seller account</h3><span>${escapeHtml(user.sellerStatus||'Status unavailable')}</span></div><p class="faint">${user.sellerStatus==='active'?'Your free seller package is active. Product publishing and media uploads are available.':'Your application is awaiting admin approval. Product publishing and photo/video uploads unlock after your completed seller form is reviewed.'}</p>${user.sellerStatus==='active'?'<button class="text-link" data-action="view-orders" data-mode="seller">Manage seller orders ↗</button>':''}</section>${user.sellerStatus==='pending'?sellerApplicationMarkup(user):''}<section class="dashboard-section"><div class="dashboard-section-head"><h3>Your published products</h3>${user.sellerStatus==='active'?'<button class="text-link" data-action="add-product">+ Add a product</button>':''}</div>${myProducts.length?myProducts.map((product)=>`<div class="dash-product">${product.mediaType==='video'?`<video src="${escapeHtml(product.image)}" muted playsinline controls preload="metadata" style="width:54px;height:54px;object-fit:cover"></video>`:`<img src="${escapeHtml(product.image)}" alt="">`}<div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.unit||'1 piece')} · ${product.availableQuantity??0} in stock</small></div><strong>${money(product.price)}</strong><button class="text-link" data-action="edit-inventory" data-id="${escapeHtml(product.id)}">Edit</button></div>`).join(''):'<div class="empty-state" style="margin-top:16px;padding:28px"><span>✳</span><h2>No published products yet.</h2><p>Published products will appear here after approval.</p></div>'}</section><section class="dashboard-section"><div class="dashboard-section-head"><h3>Seller packages</h3><button class="text-link" data-page="plans">View packages ↗</button></div><p class="faint">Your current package is free. Marketing packages are coming soon; there are no paid promotions or charges today.</p></section>`:'<section class="dashboard-section"><h3>Account</h3><p class="faint">Saved products and following makers are not available yet.</p><button class="text-link" data-action="auth-seller">Apply to sell ↗</button></section>'}<section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(user.role==='rider')return `<div class="profile-header"><div class="profile-avatar">${escapeHtml((user.name||'R').slice(0,1).toUpperCase())}</div><div><h1>${escapeHtml(user.name)}</h1><p>Delivery partner · ${escapeHtml(user.location||'Tamil Nadu')}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><div class="dash-hero"><div class="eyebrow">DELIVERY PARTNER</div><h1>Your routes are just<br>around the corner.</h1><p>Your delivery area and completed routes at a glance.</p></div><div class="dash-stats"><div class="stat-card"><small>APPLICATION</small><b style="font-size:17px">In progress</b></div><div class="stat-card"><small>AREA</small><b style="font-size:17px">${escapeHtml(user.location||'Tamil Nadu')}</b></div><div class="stat-card"><small>DELIVERIES</small><b>—</b></div></div><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(user.role==='admin'||user.role==='superadmin')return PREVIEW_MODE?`<div class="dash-hero"><div class="eyebrow">PRODUCT STORE · OPERATIONS</div><h1>Good morning, ${escapeHtml(user.name)}.</h1><p>Manage seller applications. Admin roles are granted by a trusted operator, not selected at signup.</p></div><section class="dashboard-section" id="adminSellerList"><p class="faint">Loading seller applications…</p></section><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`:'';
    return `<div class="profile-header"><div class="profile-avatar">${escapeHtml((user.name||'Y').slice(0,1).toUpperCase())}</div><div><h1>${escapeHtml(isSeller?(user.storeName||user.name):user.name)}</h1><p>${escapeHtml(user.role)} · ${escapeHtml(user.location||'Tamil Nadu')} ${user.email?`· ${escapeHtml(user.email)}`:''}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div>${isSeller?`<div class="dash-stats"><div class="stat-card"><small>PRODUCTS</small><b>${myProducts.length}</b></div><div class="stat-card"><small>FOLLOWERS</small><b>${state.following.filter((id)=>id===user.id).length+24}</b></div><div class="stat-card"><small>SELLER PLAN</small><b style="font-size:16px">${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.name||'Local')}</b></div></div><section class="dashboard-section"><div class="dashboard-section-head"><h3>Your products</h3><button class="text-link" data-action="add-product">+ Add a product</button></div>${myProducts.length?myProducts.map((product)=>`<div class="dash-product"><img src="${escapeHtml(product.image)}" alt=""><div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.unit||'1 piece')} · ${product.active===false?'Draft':'Live'}</small></div><strong>${money(product.price)}</strong></div>`).join(''):`<div class="empty-state" style="margin-top:16px;padding:28px"><span>✳</span><h2>Your first product belongs here.</h2><p>Add a photo, share a little story, and set your price.</p><button class="button-dark" data-action="add-product">Add your first product <span>↗</span></button></div>`}</section><section class="dashboard-section"><div class="dashboard-section-head"><h3>Your seller plan</h3><button class="text-link" data-page="plans">Explore plans ↗</button></div><p class="faint" style="font-size:10px">${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.range||'Up to 5 km')} · ${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.detail||'Self delivery within your neighborhood')}</p></section>`:`<div class="dashboard-section"><div class="dashboard-section-head"><h3>Your saved picks</h3><button class="text-link" data-page="saved">See all ↗</button></div><p class="faint" style="font-size:10px">${state.saved.length} things you’d like to come back to.</p></div><div class="dashboard-section"><div class="dashboard-section-head"><h3>Want to sell with us?</h3><button class="text-link" data-action="auth-seller">Open your store ↗</button></div><p class="faint" style="font-size:10px">Your local shop can meet a whole new neighbourhood.</p></div>`}<section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
  }
  function renderMessages() {
    if(API_BASE_URL){renderServerMessages();return;}
    const chats=state.conversations;
    if(!PREVIEW_MODE){$('#view-messages').innerHTML='<div class="empty-state"><span>↗</span><h2>Messaging is not available yet.</h2><p>Seller messaging will appear here when it is connected.</p></div>';return;}
    const list=chats.length?chats.map((chat,index)=>{const maker=getMaker(chat.sellerId);const last=chat.messages.at(-1);return `<div class="conversation-item" data-action="open-chat" data-id="${escapeHtml(chat.sellerId)}">${avatar(maker.name,maker.color,maker.avatarUrl)}<div><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(last?.text||'Say hello to this maker')}</small></div></div>`}).join(''):makerList().slice(0,4).map((maker)=>`<div class="conversation-item" data-action="open-chat" data-id="${escapeHtml(maker.id)}">${avatar(maker.name,maker.color,maker.avatarUrl)}<div><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div></div>`).join('');
    $('#view-messages').innerHTML=`<div class="message-layout"><div class="conversation-list"><h2>Your messages</h2>${list}</div><div class="chat-pane"><span>↗</span><b>Good things start with hello.</b><small>Choose a maker to ask about a product, an order, or how it’s made.</small></div></div>`;
  }
  async function renderFollowing() {
    const section=$('#view-following');
    if(!PREVIEW_MODE&&!API_BASE_URL){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Following is not available yet.</h2><p>Followed makers will appear here when that feature is connected.</p></div>';return;}
    if(!COMMUNITY_FEATURES_ENABLED){
      const followed=makerList().filter((maker)=>state.following.includes(maker.id));
      section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">YOUR PEOPLE, YOUR FEED</div><h1>Good things from<br>your <em>local circle.</em></h1><p>Follow makers to keep their new finds close.</p></div><span style="font:48px var(--serif);color:#9aa78e">◎</span></div>${followed.length?`<div class="section-heading"><div><div class="eyebrow plain">FRESH FROM YOUR CIRCLE</div><h2>Made by <em>your people.</em></h2></div></div><div class="product-grid">${state.products.filter((product)=>state.following.includes(product.sellerId)).map(productCard).join('')||'<p class="faint">Your makers’ next finds will show up here.</p>'}</div>`:`<div class="empty-state"><span>◎</span><h2>Find your people.</h2><p>Follow the local makers you love. Their newest products will find their way here.</p><button class="button-dark" data-page="home">Meet some makers <span>↗</span></button></div><div style="height:22px"></div><div class="maker-list">${makerList().map((maker)=>`<div class="maker-row">${avatar(maker.name,maker.color,maker.avatarUrl)}<div class="maker-info"><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div><button class="follow-button" data-action="follow" data-id="${escapeHtml(maker.id)}">Follow +</button></div>`).join('')}</div>`}`;
      return;
    }
    if(!state.user){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Meet the people making things happen.</h2><p>Sign in to explore district and Tamil Nadu leaderboards, and follow local sellers and idea-making shoppers.</p><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button></div>';return;}
    section.innerHTML='<div class="empty-state"><span>◎</span><h2>Loading people and leaderboards…</h2></div>';
    const people=await loadPeopleLeaderboards();
    if(!people){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Leaderboards could not be loaded.</h2><p>Please try again in a moment.</p><button class="button-dark" data-page="following">Try again</button></div>';return;}
    const followedProducts=state.products.filter((product)=>state.following.includes(product.sellerId));
    section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">YOUR PEOPLE, YOUR FEED</div><h1>People & <em>leaderboards.</em></h1><p>Discover high-engagement sellers and shoppers in your district and across Tamil Nadu.</p></div><span style="font:48px var(--serif);color:#9aa78e">◎</span></div><section class="people-discovery"><div class="section-heading"><div><div class="eyebrow plain">RANKED BY RECENT COMMUNITY ACTIVITY</div><h2>Find people to <em>follow.</em></h2></div></div>${peopleScopesMarkup(people,'following')}</section><section class="dashboard-section"><div class="dashboard-section-head"><h3>Fresh from sellers you follow</h3><button class="text-link" data-page="messages">Messages ↗</button></div>${followedProducts.length?`<div class="product-grid">${followedProducts.map(productCard).join('')}</div>`:'<p class="faint">Follow a seller to see their products here and message them from your inbox.</p>'}</section>`;
  }
  async function loadPeopleLeaderboards() {
    if(!COMMUNITY_FEATURES_ENABLED||!API_BASE_URL||!state.user)return null;
    const district=[state.user.location,state.district].find((value)=>districts.includes(value))||null;
    const [regional,statewide]=await Promise.all([
      district?apiRequest(`/community/leaderboards?district=${encodeURIComponent(district)}`,{}, {silent:true}):Promise.resolve(null),
      apiRequest('/community/leaderboards?district=all',{}, {silent:true}),
    ]);
    if(!statewide||(district&&!regional))return null;
    return {district,regional,statewide};
  }
  function peopleSuggestionList(items,type,context) {
    const candidates=(items||[]).filter((item)=>Number(item.monthly_score||0)>0&&
      (type==='sellers'?item.owner_user_id!==state.user?.id:item.id!==state.user?.id)).slice(0,context==='messages'?4:10);
    if(!candidates.length)return '<p class="faint">The first high-engagement profiles will appear here as the community grows.</p>';
    return `<div class="people-suggestion-list">${candidates.map((item)=>{
      const score=Number(item.monthly_score||0);
      if(type==='sellers'){
        const followed=state.following.includes(item.id);
        const action=context==='messages'&&followed
          ?`<button class="follow-button" data-action="start-encrypted-chat" data-id="${escapeHtml(item.id)}">Message ↗</button>`
          :`<button class="follow-button ${followed?'following':''}" data-action="follow" data-id="${escapeHtml(item.id)}" aria-pressed="${followed}">${followed?'Following':'Follow +'}</button>`;
        return `<article class="people-suggestion"><span class="idea-avatar" aria-hidden="true">${escapeHtml((item.display_name||'S').slice(0,1).toUpperCase())}</span><span class="people-suggestion-info"><b>${escapeHtml(item.display_name)}</b><small>@${escapeHtml(item.owner_username)} · ${escapeHtml(item.district||'Tamil Nadu')} · ${score} seller engagement points</small></span>${action}</article>`;
      }
      const followed=Boolean(item.viewer_follows);
      return `<article class="people-suggestion"><span class="idea-avatar" aria-hidden="true">${escapeHtml((item.display_name||'P').slice(0,1).toUpperCase())}</span><span class="people-suggestion-info"><b>${escapeHtml(item.display_name)}</b><small>@${escapeHtml(item.username)} · ${escapeHtml(item.district||'Tamil Nadu')} · ${score} idea engagement points</small></span><button class="follow-button ${followed?'following':''}" data-action="follow-shopper" data-id="${escapeHtml(item.id)}" data-following="${followed}" aria-pressed="${followed}">${followed?'Following':'Follow +'}</button></article>`;
    }).join('')}</div>`;
  }
  function peopleScopesMarkup(scopes,context) {
    const regions=[];
    if(scopes.district&&scopes.regional)regions.push({label:scopes.district,board:scopes.regional});
    regions.push({label:'Tamil Nadu',board:scopes.statewide});
    return regions.map(({label,board})=>`<section class="people-scope"><div class="people-scope-heading"><span>${escapeHtml(label)}</span><small>TOP 30-DAY ENGAGEMENT</small></div><div class="people-scope-grid"><div><h4>Local sellers</h4>${peopleSuggestionList(board.sellers,'sellers',context)}</div><div><h4>Idea-making shoppers</h4>${peopleSuggestionList(board.shoppers,'shoppers',context)}</div></div></section>`).join('');
  }
  async function renderServerMessages() {
    const target=$('#view-messages');
    if(!state.user){target.innerHTML='<div class="empty-state"><span>↗</span><h2>Sign in to message a maker.</h2><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button></div>';return;}
    target.innerHTML='<div class="empty-state"><span>↗</span><h2>Loading your encrypted messages…</h2></div>';
    const [result,people]=await Promise.all([
      apiRequest('/conversations',{}, {silent:true}),
      loadPeopleLeaderboards(),
    ]);
    if(!result){target.innerHTML='<div class="empty-state"><span>↗</span><h2>Your messages could not be loaded.</h2><button class="button-dark" data-page="messages">Try again</button></div>';return;}
    const conversations=result.items||[];
    const keyState=chatIdentity?'This device is unlocked for encrypted chat.':'Set up or unlock your encrypted chat key on this device.';
    const items=conversations.map((conversation)=>`<button class="conversation-item" data-action="open-encrypted-chat" data-id="${escapeHtml(conversation.id)}" style="width:100%;text-align:left;border:0;cursor:pointer">${avatar(conversation.peer_name)}<span><b>${escapeHtml(conversation.peer_name)}</b><small>Encrypted conversation</small></span></button>`).join('');
    const makers=people?.statewide?.sellers.filter((seller)=>state.following.includes(seller.id)).map((seller)=>({id:seller.id,name:seller.display_name}))
      ||[...new Map(state.products.filter((product)=>state.following.includes(product.sellerId)).map((product)=>[product.sellerId,{id:product.sellerId,name:product.seller}])).values()];
    const startItems=makers.map((maker)=>`<button class="conversation-item" data-action="start-encrypted-chat" data-id="${escapeHtml(maker.id)}" style="width:100%;text-align:left;border:0;cursor:pointer">${avatar(maker.name)}<span><b>${escapeHtml(maker.name)}</b><small>Message seller</small></span></button>`).join('');
    target.innerHTML=`<div class="message-layout"><div class="conversation-list"><h2>Your messages</h2><button class="text-button" data-action="chat-key-setup">${chatIdentity?'Chat key unlocked':'Set up / unlock chat key'}</button><small class="faint">${escapeHtml(keyState)}</small>${items||'<p class="faint">No conversations yet.</p>'}<h3>Followed sellers</h3>${startItems||'<p class="faint">Follow a seller to start a chat.</p>'}</div><div class="chat-pane"><span>↗</span><b>Private messages, encrypted on your device.</b><small>The service stores encrypted message text and public chat keys. Keep your recovery phrase safe; MakeLifeEasy cannot restore it.</small></div></div>${people?`<section class="people-discovery"><div class="section-heading"><div><div class="eyebrow plain">GROW YOUR LOCAL CIRCLE</div><h2>People to <em>follow.</em></h2></div><button class="text-link" data-page="following">Leaderboards ↗</button></div>${peopleScopesMarkup(people,'messages')}</section>`:''}`;
  }
  function chatKeyModal() {
    showModal(`<div class="modal-kicker">PRIVATE CHAT KEY</div><h2 id="modalTitle">${chatIdentity?'Your chat key is unlocked.':'Set up or unlock your chat key.'}</h2><p>Use a unique recovery phrase of at least 16 characters. It is used on this device to encrypt your private-key backup. MakeLifeEasy cannot recover it.</p><form class="modal-form" id="chatKeyForm"><div class="field"><label for="chatRecoveryPhrase">Recovery phrase</label><input id="chatRecoveryPhrase" name="phrase" type="password" autocomplete="new-password" minlength="16" maxlength="256" required></div><div class="field"><label for="chatRecoveryConfirm">Confirm phrase</label><input id="chatRecoveryConfirm" name="confirm" type="password" autocomplete="new-password" minlength="16" maxlength="256" required></div><button class="button-dark form-button">${chatIdentity?'Unlock on this device':'Create encrypted chat key'} <span>↗</span></button></form><p class="faint">Losing this phrase means losing access to chat history on this device. Save it somewhere private.</p>`);
  }
  async function submitChatKey(form) {
    if(!API_BASE_URL||!state.user)return;
    const values=Object.fromEntries(new FormData(form));
    if(values.phrase!==values.confirm){toast('The recovery phrases do not match.');return;}
    const stored=await apiRequest('/chat/keys/me',{}, {silent:true});
    if(!stored)return;
    try {
      if(stored.key){
        chatIdentity={privateKey:await unlockChatIdentity(stored.key.public_key_jwk,stored.key,values.phrase),publicKeyJwk:stored.key.public_key_jwk};
      } else {
        const identity=await createChatIdentity(values.phrase);
        const saved=await apiRequest('/chat/keys/me',{method:'PUT',body:JSON.stringify({public_key_jwk:identity.publicKeyJwk,...identity.backup})});
        if(!saved)return;
        chatIdentity=identity;
      }
      closeModal();renderMessages();toast('Your encrypted chat key is ready on this device.');
    } catch { toast('Could not unlock the chat key. Check your recovery phrase and try again.'); }
  }
  async function openEncryptedConversation(conversation) {
    if(!chatIdentity){chatKeyModal();return;}
    const response=await apiRequest(`/conversations/${encodeURIComponent(conversation.id)}/messages`,{}, {silent:true});
    if(!response)return;
    const messages=[];
    for(const message of response.items||[]){
      const peerKey=message.sender_id===state.user.id?conversation.peer_public_key_jwk:message.sender_public_key_jwk;
      if(!peerKey){messages.push('<p class="faint">A participant chat key is unavailable.</p>');continue;}
      try {
        const text=await decryptChatMessage(chatIdentity.privateKey,peerKey,conversation.id,message);
        messages.push(`<p style="background:#f1f3ed;border-radius:5px;padding:8px;font-size:10px">${escapeHtml(text)}</p>`);
      } catch { messages.push('<p class="faint">A message could not be decrypted with the current keys.</p>'); }
    }
    showModal(`<div class="modal-kicker">ENCRYPTED CHAT WITH ${escapeHtml((conversation.peer_name||'MAKER').toUpperCase())}</div><h2 id="modalTitle">A note to ${escapeHtml(conversation.peer_name)}.</h2><p>Messages are encrypted before they leave this device.</p><div class="chat-history" style="height:200px;overflow:auto;border:1px solid #eee;padding:9px;border-radius:4px">${messages.join('')||'<p class="faint">Your conversation starts here.</p>'}</div><form class="modal-form" id="encryptedMessageForm" data-id="${escapeHtml(conversation.id)}" data-peer-key="${escapeHtml(conversation.peer_public_key_jwk||'')}"><div class="field"><label for="encryptedMessageText">Your message</label><textarea id="encryptedMessageText" name="text" required maxlength="2000"></textarea></div><button class="button-dark form-button">Encrypt and send <span>↗</span></button></form>`);
  }
  async function startEncryptedConversation(sellerId) {
    if(!state.user){authModal('login');return;}
    if(!chatIdentity){chatKeyModal();return;}
    const conversation=await apiRequest('/conversations',{method:'POST',body:JSON.stringify({seller_id:sellerId})});
    if(conversation)await openEncryptedConversation(conversation);
  }
  async function renderCommunity() {
    const section=$('#view-ideas');
    if(!COMMUNITY_FEATURES_ENABLED){section.innerHTML='<div class="empty-state"><span>✳</span><h2>Ideas are getting ready.</h2><p>The community space will open after its pilot setup is complete.</p></div>';return;}
    if(!API_BASE_URL){section.innerHTML='<div class="empty-state"><span>✳</span><h2>Ideas from Tamil Nadu</h2><p>Community posts will appear when the marketplace is connected.</p></div>';return;}
    if(!state.user){section.innerHTML='<div class="empty-state"><span>✳</span><h2>Ideas grow together.</h2><p>Sign in to share a product idea, discover local makers, and join the Tamil Nadu community.</p><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button></div>';return;}
    const scope=state.communityDistrict||'all';
    const [feed,boards]=await Promise.all([
      apiRequest(`/community/feed?district=${encodeURIComponent(scope)}`,{}, {silent:true}),
      apiRequest(`/community/leaderboards?district=${encodeURIComponent(scope)}`,{}, {silent:true}),
    ]);
    if(!feed||!boards){section.innerHTML='<div class="empty-state"><span>✳</span><h2>Community is getting ready.</h2><p>Please try again in a moment.</p><button class="button-dark" data-action="refresh-community">Try again</button></div>';return;}
    const board=state.communityBoard==='innovators'?'innovators':'sellers';
    const rising=board==='innovators'?boards.rising_innovators:boards.rising_sellers;
    const leaders=boards[board]||[];
    const leaderRows=(items,metric)=>items.length?items.slice(0,10).map((item,index)=>`<li><span class="leader-rank">${index+1}</span><span class="leader-name">${escapeHtml(item.display_name)}</span><small>@${escapeHtml(board==='sellers'?item.owner_username:item.username)} · ${escapeHtml(item.district||'Tamil Nadu')}</small><b>${Number(item[metric]||0)}${board==='sellers'?`<small> · ${Number(item.lifetime_score||0)} total</small>`:''}</b></li>`).join(''):'<li class="leader-empty">Your community’s first entries belong here.</li>';
    const posts=(feed.items||[]).map((post)=>`<article class="idea-card">${post.reposted_by?`<div class="repost-note">↻ ${escapeHtml(post.reposted_by)} (@${escapeHtml(post.reposted_by_username)}) shared this</div>`:''}<header><span class="idea-avatar" aria-hidden="true">${escapeHtml((post.author_name||'M').slice(0,1).toUpperCase())}</span><div><b>${escapeHtml(post.author_name)}</b><small>@${escapeHtml(post.author_username)} · ${escapeHtml(post.district||'Tamil Nadu')} · ${new Date(post.created_at).toLocaleDateString()}</small></div><span class="idea-kind">${escapeHtml(post.post_type.replaceAll('_',' '))}</span></header>${post.body?`<p>${escapeHtml(post.body)}</p>`:''}${post.attachment_media_url?`<img class="idea-photo" src="${escapeHtml(post.attachment_media_url)}" alt="Photo shared by ${escapeHtml(post.author_name)}" loading="lazy">`:''}${post.product_id?`<button class="idea-product" data-action="product" data-id="${escapeHtml(post.product_id)}">${escapeHtml(post.product_name||'View related product')} ↗</button>`:''}<footer><button data-action="community-like" data-id="${escapeHtml(post.id)}" data-active="${post.viewer_liked}" aria-pressed="${post.viewer_liked}">${post.viewer_liked?'♥':'♡'} <span>${Number(post.like_count||0)}</span></button><button data-action="community-repost" data-id="${escapeHtml(post.id)}" data-active="${post.viewer_reposted}" aria-pressed="${post.viewer_reposted}">↻ <span>${Number(post.repost_count||0)}</span></button>${post.author_id!==state.user.id?`<button data-action="report-post" data-id="${escapeHtml(post.id)}">Report</button><button data-action="block-user" data-id="${escapeHtml(post.author_id)}">Block</button>`:''}</footer></article>`).join('');
    const productOptions=state.products.map((product)=>`<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)}</option>`).join('');
    const districtOptions=districts.map((district)=>`<option value="${escapeHtml(district)}" ${scope===district?'selected':''}>${escapeHtml(district)}</option>`).join('');
    section.innerHTML=`
      <div class="community-head">
        <div><span class="community-kicker">TAMIL NADU · TOGETHER</span><h1>Ideas in motion.</h1><p>Share what you’re making, improving, or hoping to find.</p></div>
        <span class="community-mark" aria-hidden="true">✳</span>
      </div>
      <div class="community-layout">
        <div class="community-main">
          <form class="idea-composer" id="communityPostForm">
            <label class="visually-hidden" for="communityPostText">Share an idea or product suggestion</label>
            <textarea id="communityPostText" name="body" maxlength="1200" placeholder="What would you love to see made?"></textarea>
            <div class="idea-compose-tools">
              <label><span class="visually-hidden">Post type</span><select name="post_type"><option value="idea">Idea</option><option value="product_suggestion">Product suggestion</option><option value="update">Maker update</option></select></label>
              <label><span class="visually-hidden">Related product</span><select name="product_id"><option value="">No linked product</option>${productOptions}</select></label>
              <label class="idea-photo-picker"><span>Photo</span><input name="file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Attach a photo"></label>
              <button class="button-dark" type="submit">Share <span>↗</span></button>
            </div>
          </form>
          <div class="community-filters">
            <label for="communityDistrict">Show ideas</label>
            <select id="communityDistrict"><option value="all" ${scope==='all'?'selected':''}>Across Tamil Nadu</option>${districtOptions}</select>
            <button class="text-link" data-page="following">People & leaderboards ↗</button>
            <button class="text-button" data-action="manage-blocks">Blocked accounts</button>
          </div>
          <div class="idea-feed">${posts||'<div class="empty-state"><span>✳</span><h2>Start the conversation.</h2><p>Share the first idea with your local community.</p></div>'}</div>
        </div>
        <aside class="community-side">
          <div class="leaderboard-card">
            <div class="leaderboard-title"><span>✳</span><h2>Community board</h2></div>
            <div class="leaderboard-tabs"><button data-action="community-board" data-board="sellers" aria-pressed="${board==='sellers'}">Makers</button><button data-action="community-board" data-board="innovators" aria-pressed="${board==='innovators'}">Ideas</button></div>
            <p class="leaderboard-period">${escapeHtml(scope==='all'?'Tamil Nadu':scope)} · last 30 days</p>
            <ol>${leaderRows(leaders,'monthly_score')}</ol><h3>Rising</h3><ol>${leaderRows(rising,'monthly_score')}</ol>
            <small>Engagement reflects activity, not product quality or seller reliability.</small>
          </div>
        </aside>
      </div>`;
  }
  async function renderAdminSellers() {
    const target=$('#adminSellerList');
    if(!target)return;
    const sellers=await apiRequest('/admin/sellers');
    if(!sellers)return;
    target.innerHTML=sellers.length?sellers.map((seller)=>`<article class="dashboard-section"><div class="dashboard-section-head"><h3>${escapeHtml(seller.display_name)}</h3><span>${escapeHtml(seller.seller_type)} · ${escapeHtml(seller.location||'Tamil Nadu')}</span></div><p>${escapeHtml(seller.owner_name)} · ${escapeHtml(seller.email)} · ${escapeHtml(seller.contact_phone)}</p><p><b>Business address:</b> ${escapeHtml(seller.business_address)}</p><p><b>Product categories:</b> ${escapeHtml((seller.product_categories||[]).map((code)=>categories.find((category)=>category.code===code)?.name||code).join(', '))}</p><p class="faint">${escapeHtml(seller.business_description||'No business description provided.')}</p><p class="faint">Seller policy acknowledged ${escapeHtml(seller.policy_accepted_at)}</p><button class="button-dark" data-action="approve-seller" data-id="${escapeHtml(seller.id)}">Approve seller <span>↗</span></button> <button class="text-button" data-action="reject-seller" data-id="${escapeHtml(seller.id)}">Reject</button></article>`).join(''):'<div class="empty-state"><span>✓</span><h2>No completed applications awaiting review.</h2><p>Submitted seller applications will appear here.</p></div>';
  }
  async function renderAdminCommunityReports() {
    const target=$('#adminCommunityReports');
    if(!target||!COMMUNITY_FEATURES_ENABLED)return;
    const response=await apiRequest('/admin/community/reports');
    if(!response)return;
    const reports=response.items||[];
    target.innerHTML=`<div class="dashboard-section-head"><h3>Community reports</h3><span>${reports.length} open</span></div>${reports.length?reports.map((report)=>`<article class="community-report"><p><b>${escapeHtml(report.reason)}</b> · ${escapeHtml(report.reporter_name)} reported ${escapeHtml(report.author_name)}</p><blockquote>${escapeHtml(report.body)}</blockquote>${report.details?`<p>${escapeHtml(report.details)}</p>`:''}<button class="button-dark" data-action="moderate-community-hide" data-id="${escapeHtml(report.post_id)}" data-report="${escapeHtml(report.id)}">Hide post</button> <button class="text-button" data-action="moderate-community-dismiss" data-id="${escapeHtml(report.post_id)}" data-report="${escapeHtml(report.id)}">Dismiss report</button></article>`).join(''):'<p class="faint">No community posts are awaiting review.</p>'}`;
  }
  async function manageBlockedAccounts() {
    const result=await apiRequest('/users/me/blocks');
    if(!result)return;
    const items=result.items||[];
    showModal(`<div class="modal-kicker">COMMUNITY</div><h2 id="modalTitle">Blocked accounts</h2>${items.length?items.map((user)=>`<div class="blocked-account"><span>${escapeHtml(user.display_name)}</span><button class="text-button" data-action="unblock-user" data-id="${escapeHtml(user.id)}">Unblock</button></div>`).join(''):'<p class="faint">You have not blocked any accounts.</p>'}`);
  }
  async function renderAdminUsers(query) {
    const target=$('#adminUserResults');
    if(!target||!query)return;
    target.innerHTML='<p class="faint">Searching verified accounts…</p>';
    const users=await apiRequest(`/admin/users?q=${encodeURIComponent(query)}`);
    if(!users)return;
    target.innerHTML=users.length?users.map((user)=>`<article class="dashboard-section"><div class="dashboard-section-head"><h3>${escapeHtml(user.display_name)}</h3><span>${user.is_superadmin?'Superadmin':user.is_admin?'Admin':'No admin access'}</span></div><p>${escapeHtml(user.email)}</p>${user.is_superadmin?'<p class="faint">Superadmin access is managed separately.</p>':`<button class="${user.is_admin?'text-button':'button-dark'}" data-action="${user.is_admin?'revoke-admin':'grant-admin'}" data-id="${escapeHtml(user.id)}">${user.is_admin?'Remove admin access':'Grant admin access'}</button>`}</article>`).join(''):'<div class="empty-state"><h2>No verified accounts found.</h2><p>Employees must create an account and verify their email before admin access can be granted.</p></div>';
  }
  function renderPage(page) {
    const titles={home:'Discover',ideas:'Ideas',following:'People & boards',messages:'Messages',profile:'My profile',saved:'Saved picks',plans:'Seller plans',careers:'Deliver with us'};
    $$('.page-view').forEach((section)=>section.classList.add('hidden'));
    const section=$(`#view-${page}`); if(section)section.classList.remove('hidden');
    $('#crumbLabel').textContent=titles[page]||'Discover';
    $$('.nav-link').forEach((link)=>link.classList.toggle('active',link.dataset.page===page));
    $$('.mobile-nav button').forEach((link)=>link.classList.toggle('selected',link.dataset.page===page));
    if(page==='following')renderFollowing();
    if(page==='ideas')renderCommunity();
    if(page==='messages')renderMessages();
    if(page==='profile'){section.innerHTML=profilePage();const profileHeading=section.querySelector('.profile-header h1');if(state.user?.username&&profileHeading)profileHeading.insertAdjacentHTML('afterend',`<p class="profile-handle">@${escapeHtml(state.user.username)}</p>`);if(['admin','superadmin'].includes(state.user?.role)&&API_BASE_URL){renderAdminSellers();renderAdminCommunityReports();}if(state.user?.role==='superadmin'&&API_BASE_URL)renderAdminUsers($('#adminUserSearchForm [name="query"]')?.value);if(state.user&&!state.user.emailVerified&&!GOOGLE_ONLY_AUTH)section.insertAdjacentHTML('afterbegin','<div class="empty-state" style="margin-bottom:18px;padding:18px"><b>Verify your email</b><p>Check your inbox for a verification link.</p><button class="text-button" data-action="resend-verification">Resend verification email</button></div>');}
    if(page==='saved'){
      if(!PREVIEW_MODE&&!API_BASE_URL){section.innerHTML='<div class="empty-state"><span>♡</span><h2>Saved picks are not available yet.</h2><p>Saved products will appear here when that feature is connected.</p></div>';return;}
      const saved=state.products.filter((product)=>state.saved.includes(product.id));
      section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">A LITTLE COLLECTION OF YOUR OWN</div><h1>Good things, <em>kept close.</em></h1><p>All the local finds you’ve saved for later.</p></div><span style="font:48px var(--serif);color:#9aa78e">♡</span></div><div class="product-grid">${saved.length?saved.map(productCard).join(''):'<div class="empty-state product-empty"><span>♡</span><h2>Save a thing you love.</h2><p>Tap the heart on anything that catches your eye. We’ll keep it here for you.</p><button class="button-dark" data-page="home">Browse the store <span>↗</span></button></div>'}</div>`;
    }
    if(page==='plans')section.innerHTML=`<div class="dash-hero"><div class="eyebrow">SELLER PLAN · FREE AT LAUNCH</div><h1>Bring your shop<br>to the neighbourhood.</h1><p>One free plan to start. Sellers manage their own packing and delivery. Paid plans and online payment are not enabled.</p></div>${plansMarkup()}`;
    if(page==='careers')section.innerHTML=PREVIEW_MODE?`<div class="dash-hero"><div class="eyebrow">CAREERS · TAMIL NADU</div><h1>Bring local orders<br>closer to home.</h1><p>Join the team delivering orders from neighbourhood makers to their customers.</p></div><div class="career-cards"><article class="career-card"><span>↗</span><h3>Bike delivery partner</h3><p>Deliver local orders on flexible routes across your district.</p><button data-action="career-rider">Apply as a rider ↗</button></article><article class="career-card"><span>✳</span><h3>Packaging associate</h3><p>Prepare city orders for careful pickup and delivery.</p><button data-action="career-packing">Apply for packaging ↗</button></article></div>`:'<div class="empty-state"><span>↗</span><h2>Delivery opportunities are not open yet.</h2><p>We will publish roles here when applications can be received and reviewed.</p></div>';
  }
  function showModal(content, className='') { $('#modalBody').innerHTML=`${PREVIEW_MODE?'<div class="preview-notice"><b>UI preview</b><span>Backend integration is in progress.</span></div>':''}${content}`; $('#modalBackdrop').classList.remove('hidden'); $('.modal').className=`modal ${className}`; }
  function closeModal() { $('#modalBackdrop').classList.add('hidden'); }
  function attachUsernameField(form, initialValue='') {
    if(!form)return;
    const field=document.createElement('div');
    field.className='field username-field';
    field.innerHTML='<label for="accountUsername">Unique username</label><input id="accountUsername" name="username" type="text" minlength="3" maxlength="30" pattern="[A-Za-z0-9][A-Za-z0-9._]{1,28}[A-Za-z0-9]" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="yourname" required><small data-username-status aria-live="polite">Your public @username. Use 3–30 letters, numbers, dots, or underscores.</small>';
    const input=field.querySelector('input');
    input.value=initialValue;
    const nameInput=form.querySelector('[name="name"], [name="display_name"]');
    const reference=nameInput?.closest('.field')?.nextElementSibling
      || form.querySelector('[name="location"]')?.closest('.field')
      || form.querySelector('button[type="submit"]');
    if(reference)reference.before(field);else form.append(field);
    const status=field.querySelector('[data-username-status]');
    let timer;
    let requestId=0;
    const checkAvailability=async()=>{
      const username=input.value.trim().replace(/^@/,'').toLowerCase();
      if(!/^[a-z0-9](?:[a-z0-9._]{1,28}[a-z0-9])$/.test(username)){
        status.textContent='Use 3–30 letters, numbers, dots, or underscores; start and end with a letter or number.';
        return;
      }
      const currentRequest=++requestId;
      status.textContent='Checking username…';
      const result=await apiRequest(`/auth/username-availability?username=${encodeURIComponent(username)}`,{}, {silent:true});
      if(currentRequest!==requestId)return;
      if(!result){status.textContent='Could not check availability now. We’ll check again when you save.';return;}
      if(result.available){status.textContent=`@${result.username} is available.`;return;}
      status.innerHTML=`That username is taken.${result.suggestion?` Try <button type="button" class="text-button username-suggestion" data-username="${escapeHtml(result.suggestion)}">@${escapeHtml(result.suggestion)}</button>.`:''}`;
    };
    input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(checkAvailability,300);});
    field.addEventListener('click',(event)=>{
      const suggestion=event.target.closest('[data-username]');
      if(!suggestion)return;
      input.value=suggestion.dataset.username;
      checkAvailability();
    });
    if(nameInput&&!initialValue){
      nameInput.addEventListener('input',()=>{
        if(input.dataset.edited==='true')return;
        const candidate=nameInput.value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9._]/g,'').replace(/^[._]+|[._]+$/g,'').slice(0,30).replace(/[._]+$/g,'');
        if(candidate.length>=3){input.value=candidate;clearTimeout(timer);timer=setTimeout(checkAvailability,300);}
      });
    }
    input.addEventListener('input',()=>{input.dataset.edited='true';});
    if(initialValue)checkAvailability();
  }
  function authModal(mode='login', presetRole='buyer') {
    if(!API_BASE_URL&&!PREVIEW_MODE){showModal('<div class="modal-kicker">ACCOUNT SERVICES</div><h2 id="modalTitle">Sign-in is not available yet.</h2><p>This site is not connected to its account service. No account can be created or accessed right now.</p><button class="button-dark" data-action="close-modal">Close</button>');return;}
    const signup=mode==='signup';
    const authSwitch=`<div class="auth-switch"><button class="${!signup?'selected':''}" data-action="auth-mode" data-mode="login">Sign in</button><button class="${signup?'selected':''}" data-action="auth-mode" data-mode="signup">Create account</button></div>`;
    const signupCapNote=signup&&API_BASE_URL&&!PREVIEW_MODE?'<p class="faint">Research pilot: limited to 50 total accounts, including sellers and staff. Existing accounts can continue to sign in.</p>':'';
    if(GOOGLE_ONLY_AUTH){
      showModal(`<div class="modal-kicker">${signup?'CREATE ACCOUNT':'MAKELIFEEASY PRODUCT STORE'}</div><h2 id="modalTitle">${signup?'Create your account':'Sign in'}</h2>${authSwitch}${signupCapNote}<p>${signup?'Create a shopper or seller account using Google or your mobile number.':'Use Google or a mobile number to sign in.'} Email and password signup are unavailable in this mode.</p><p class="security-note"><strong>Account security</strong><br>Your privacy and account safety matter to us. <a href="/privacy" target="_blank" rel="noopener">Read the privacy notice</a>.</p>${GOOGLE_CLIENT_ID?`<form class="modal-form" id="googleAuthForm"><div class="google-signin"><div id="googleSignInButton"></div></div></form>`:''}<button type="button" class="text-button mobile-auth-option hidden" data-action="${signup?'phone-otp-signup':'phone-otp-login'}">${signup?'Create account with mobile OTP':'Sign in with mobile OTP'}</button><div class="signup-help"><span>Need help?</span><button type="button" data-action="support-info" aria-label="Help and support">?</button></div>`);
      refreshPhoneAuthOption();
      if(GOOGLE_CLIENT_ID)renderGoogleButton();
      return;
    }
    showModal(`<div class="modal-kicker">${signup?'CREATE ACCOUNT':'MAKELIFEEASY PRODUCT STORE'}</div><h2 id="modalTitle">${signup?'Create your account':'Sign in'}</h2>${authSwitch}${signupCapNote}<p class="security-note"><strong>Account security</strong><br>Your privacy and account safety matter to us. <a href="/privacy" target="_blank" rel="noopener">Read the privacy notice</a>.</p>${API_BASE_URL&&GOOGLE_CLIENT_ID?'<div class="google-signin"><div id="googleSignInButton"></div><p class="faint" style="text-align:center">or use your email and password</p></div>':''}<form class="modal-form" id="authForm" data-mode="${mode}">${signup?`<div class="role-picker"><button type="button" class="role-option ${presetRole==='buyer'?'selected':''}" data-role="buyer">Shopper</button><button type="button" class="role-option ${presetRole==='seller'?'selected':''}" data-role="seller">Seller</button>${PREVIEW_MODE?'<button type="button" class="role-option" data-role="rider">Rider</button>':''}</div><input type="hidden" name="role" value="${escapeHtml(presetRole)}"><div class="field"><label for="authName">Your name</label><input id="authName" name="name" autocomplete="name" placeholder="Full name" required minlength="2"></div>${presetRole==='seller'?'<div class="field"><label for="storeName">Store name</label><input id="storeName" name="storeName" placeholder="Store name" required></div>':''}<div class="field"><label for="authLocation">${presetRole==='seller'?'Your city':'Your district'}</label><input id="authLocation" name="location" placeholder="Chennai"></div>`:''}<div class="field"><label for="authEmail">Email address</label><input id="authEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div><div class="field"><label for="authPassword">Password</label><input id="authPassword" name="password" type="password" autocomplete="${signup?'new-password':'current-password'}" placeholder="${signup?'At least 12 characters':'Password'}" required ${signup?'minlength="12"':''}></div><button class="button-dark form-button" type="submit">${signup?'Create account':'Sign in'} <span>↗</span></button>${signup?'<button type="button" class="text-button mobile-auth-option hidden" data-action="phone-otp-signup">Create account with mobile OTP</button>':'<button type="button" class="text-button" data-action="forgot-password">Forgot your password?</button><button type="button" class="text-button" data-action="email-otp-signin">Sign in with an email code</button><button type="button" class="text-button mobile-auth-option hidden" data-action="phone-otp-login">Sign in with mobile OTP</button>'}</form>`);
    if(signup)attachUsernameField($('#authForm'));
    refreshPhoneAuthOption();
    if(API_BASE_URL&&GOOGLE_CLIENT_ID)renderGoogleButton();
  }
  async function refreshPhoneAuthOption() {
    const result=await apiRequest('/auth/methods',{}, {silent:true});
    $$('.mobile-auth-option').forEach((button)=>button.classList.toggle('hidden',!result?.phone_auth_enabled));
  }
  function emailOtpRequestModal(email='') {
    showModal(`<div class="modal-kicker">SIGN IN WITH A CODE</div><h2 id="modalTitle">Get a one-time code.</h2><p>We’ll email a six-digit sign-in code if your address has a verified account. New accounts need to verify their email first.</p><form class="modal-form" id="emailOtpRequestForm"><div class="field"><label for="emailOtpEmail">Email address</label><input id="emailOtpEmail" name="email" type="email" autocomplete="email" value="${escapeHtml(email)}" required></div><button class="button-dark form-button" type="submit">Send sign-in code <span>↗</span></button></form><button type="button" class="text-button" data-action="email-otp-back">Use password instead</button>`);
  }
  function emailOtpVerifyModal(email) {
    showModal(`<div class="modal-kicker">SIGN IN WITH A CODE</div><h2 id="modalTitle">Check your email.</h2><p>If an eligible account matches <b>${escapeHtml(email)}</b>, a six-digit code is on its way. It expires in 10 minutes.</p><form class="modal-form" id="emailOtpVerifyForm" data-email="${escapeHtml(email)}"><div class="field"><label for="emailOtpCode">Sign-in code</label><input id="emailOtpCode" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required></div><button class="button-dark form-button" type="submit">Verify and sign in <span>↗</span></button></form><button type="button" class="text-button" data-action="email-otp-resend" data-email="${escapeHtml(email)}">Send a new code</button><button type="button" class="text-button" data-action="email-otp-back">Use password instead</button>`);
  }
  function phoneSignupModal() {
    showModal(`<div class="modal-kicker">CREATE ACCOUNT WITH MOBILE</div><h2 id="modalTitle">Start with your number.</h2><p>We’ll text a one-time code to verify your mobile number. No email address is needed.</p><form class="modal-form" id="phoneSignupRequestForm"><div class="role-picker"><button type="button" class="role-option selected" data-phone-role="buyer">Shopper</button><button type="button" class="role-option" data-phone-role="seller">Seller</button></div><input type="hidden" name="account_type" value="buyer"><div class="field"><label for="phoneSignupName">Your name</label><input id="phoneSignupName" name="display_name" autocomplete="name" minlength="2" maxlength="120" required></div><div class="field hidden" id="phoneSignupStoreField"><label for="phoneSignupStore">Shop name</label><input id="phoneSignupStore" name="store_name" minlength="2" maxlength="160" placeholder="Your shop name" disabled></div><div class="field"><label for="phoneSignupDistrict">District (optional)</label><select id="phoneSignupDistrict" name="location"><option value="">Choose your district</option>${districts.map((district)=>`<option value="${escapeHtml(district)}">${escapeHtml(district)}</option>`).join('')}</select></div><div class="field"><label for="phoneSignupNumber">Mobile number</label><div class="phone-input"><span>+91</span><input id="phoneSignupNumber" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="9876543210" required></div></div><button class="button-dark form-button" type="submit">Send verification code <span>↗</span></button></form>`);
    attachUsernameField($('#phoneSignupRequestForm'));
    $$('#phoneSignupRequestForm [data-phone-role]').forEach((button)=>button.addEventListener('click',()=>{const seller=button.dataset.phoneRole==='seller';$('#phoneSignupRequestForm [name="account_type"]').value=seller?'seller':'buyer';$$('#phoneSignupRequestForm [data-phone-role]').forEach((item)=>item.classList.toggle('selected',item===button));$('#phoneSignupStoreField').classList.toggle('hidden',!seller);$('#phoneSignupStore').disabled=!seller;$('#phoneSignupStore').required=seller;}));
  }
  function phoneLoginModal() {
    showModal(`<div class="modal-kicker">MOBILE SIGN IN</div><h2 id="modalTitle">Sign in with your number.</h2><p>Enter the mobile number linked to your MakeLifeEasy account. We’ll send a one-time code by SMS.</p><form class="modal-form" id="phoneLoginRequestForm"><div class="field"><label for="phoneLoginNumber">Mobile number</label><div class="phone-input"><span>+91</span><input id="phoneLoginNumber" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="9876543210" required></div></div><button class="button-dark form-button" type="submit">Send sign-in code <span>↗</span></button></form>`);
  }
  function phoneCodeModal(phone, signup, details={}) {
    const target=signup?'phoneSignupVerifyForm':'phoneLoginVerifyForm';
    const profile=signup?`<input type="hidden" name="display_name" value="${escapeHtml(details.display_name||'')}"><input type="hidden" name="username" value="${escapeHtml(details.username||'')}"><input type="hidden" name="account_type" value="${escapeHtml(details.account_type||'buyer')}"><input type="hidden" name="store_name" value="${escapeHtml(details.store_name||'')}"><input type="hidden" name="location" value="${escapeHtml(details.location||'')}">`:'';
    showModal(`<div class="modal-kicker">${signup?'VERIFY MOBILE NUMBER':'MOBILE SIGN IN'}</div><h2 id="modalTitle">Enter your SMS code.</h2><p>Enter the one-time code sent to <b>+91 ${escapeHtml(phone)}</b>.</p><form class="modal-form" id="${target}" data-phone="${escapeHtml(phone)}">${profile}<div class="field"><label for="phoneOtpCode">One-time code</label><input id="phoneOtpCode" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,10}" maxlength="10" placeholder="123456" required></div><button class="button-dark form-button" type="submit">${signup?'Verify and create account':'Verify and sign in'} <span>↗</span></button></form>`);
  }
  async function renderGoogleButton() {
    try {
      if(!googleScriptPromise)googleScriptPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error('Google Identity Services failed to load.'));document.head.append(script);});
      await googleScriptPromise;
      const container=$('#googleSignInButton');
      if(!container||!window.google?.accounts?.id)return;
      window.google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:handleGoogleCredential});
      window.google.accounts.id.renderButton(container,{theme:'outline',size:'large',text:'continue_with',shape:'rectangular',width:320});
    } catch(error) {
      googleScriptPromise=null;
      toast(GOOGLE_ONLY_AUTH?'Google sign-in could not load. Please try again later.':'Google sign-in could not load. Please use email and password.');
      console.error(error);
    }
  }
  async function handleGoogleCredential(response) {
    const form=$('#authForm')||$('#googleAuthForm');
    if(!response.credential||!form)return;
    const values=Object.fromEntries(new FormData(form));
    const result=await apiRequest('/auth/google',{method:'POST',body:JSON.stringify({credential:response.credential})});
    if(!result)return;
    csrfToken=result.csrf_token;state.user=adaptApiUser(result.user);await loadPreferences();await loadSellerApplication();persist();syncUser();
    if(result.is_new_account){googleProfileSetupModal(result.user);return;}
    closeModal();renderPage('profile');toast('Signed in with Google.');
  }
  function googleProfileSetupModal(user) {
    showModal(`<div class="modal-kicker">FINISH SETTING UP</div><h2 id="modalTitle">Make your account yours.</h2><p>Google confirmed your email. Add a few details to get your MakeLifeEasy account ready.</p><form class="modal-form" id="googleProfileSetupForm"><div class="field"><label for="googleProfileName">Your name</label><input id="googleProfileName" name="display_name" autocomplete="name" value="${escapeHtml(user.display_name||'')}" minlength="2" maxlength="120" required></div><div class="field"><label for="googleProfileType">Account type</label><select id="googleProfileType" name="account_type" required><option value="buyer">Shopper</option><option value="seller">Seller</option></select></div><div class="field hidden" id="googleStoreNameField"><label for="googleStoreName">Shop name</label><input id="googleStoreName" name="store_name" maxlength="160" placeholder="Your shop name" disabled></div><div class="field"><label for="googleProfileDistrict">District (optional)</label><select id="googleProfileDistrict" name="location"><option value="">Choose your district</option>${districts.map((district)=>`<option value="${escapeHtml(district)}">${escapeHtml(district)}</option>`).join('')}</select></div><button class="button-dark form-button" type="submit">Continue <span>↗</span></button></form>`);
    attachUsernameField($('#googleProfileSetupForm'), user.username||'');
    $('#googleProfileType').addEventListener('change',(event)=>{const isSeller=event.target.value==='seller';const field=$('#googleStoreNameField');const input=$('#googleStoreName');field.classList.toggle('hidden',!isSeller);input.disabled=!isSeller;input.required=isSeller;});
  }
  function forgotPasswordModal() {
    showModal(`<div class="modal-kicker">ACCOUNT RECOVERY</div><h2 id="modalTitle">Reset your password.</h2><p>We’ll send instructions if an account matches that email.</p><form class="modal-form" id="passwordResetRequestForm"><div class="field"><label for="resetEmail">Email address</label><input id="resetEmail" name="email" type="email" autocomplete="email" required></div><button class="button-dark form-button" type="submit">Send instructions <span>↗</span></button></form>`);
  }
  function verificationPendingModal(email, newlyCreated=false) {
    const accountEmail = email ? `<b>${escapeHtml(email)}</b>` : 'your email address';
    if(newlyCreated){emailVerificationOtpModal(email);return;}
    showModal(`<div class="modal-kicker">EMAIL VERIFICATION</div><h2 id="modalTitle">Verify your email to continue.</h2><p>This account’s email address ${accountEmail} needs verification. We’ll send a six-digit code to confirm it.</p><button class="button-dark form-button" data-action="send-verification-code" data-email="${escapeHtml(email)}">Send verification code <span>↗</span></button>`);
  }
  function emailVerificationOtpModal(email) {
    showModal(`<div class="modal-kicker">VERIFY YOUR EMAIL</div><h2 id="modalTitle">Enter your verification code.</h2><p>We sent a six-digit code to <b>${escapeHtml(email)}</b>. It expires in 10 minutes.</p><form class="modal-form" id="emailVerificationOtpForm" data-email="${escapeHtml(email)}"><div class="field"><label for="emailVerificationCode">Email verification code</label><input id="emailVerificationCode" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required></div><button class="button-dark form-button" type="submit">Verify email and continue <span>↗</span></button></form><button type="button" class="text-button" data-action="send-verification-code" data-email="${escapeHtml(email)}">Send a new code</button>`);
  }
  function passwordResetModal(token) {
    showModal(`<div class="modal-kicker">ACCOUNT RECOVERY</div><h2 id="modalTitle">Choose a new password.</h2><p>Use at least 12 characters. This link can only be used once.</p><form class="modal-form" id="passwordResetConfirmForm" data-token="${escapeHtml(token)}"><div class="field"><label for="newPassword">New password</label><input id="newPassword" name="new_password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></div><button class="button-dark form-button" type="submit">Update password <span>↗</span></button></form>`);
  }
  function updateSignupRole(role) {
    const form=$('#authForm')||$('#googleAuthForm'); if(!form)return; form.querySelector('[name=role]').value=role;
    $$('.role-option',form).forEach((button)=>button.classList.toggle('selected',button.dataset.role===role));
    const storeField=$('#storeName')?.closest('.field');
    if(GOOGLE_ONLY_AUTH){
      if(role==='seller'&&!storeField)form.querySelector('[name=role]').insertAdjacentHTML('afterend','<div class="field"><label for="storeName">Your shop name</label><input id="storeName" name="storeName" maxlength="160" placeholder="Your shop name"><small class="field-hint">This is how your store will appear to shoppers.</small></div>');
      const updatedStoreField=$('#storeName')?.closest('.field');
      if(updatedStoreField){updatedStoreField.classList.toggle('hidden',role!=='seller');$('#storeName').disabled=role!=='seller';}
      return;
    }
    if(role==='seller'&&!storeField){const name=$('#authName')?.closest('.field');name.insertAdjacentHTML('afterend','<div class="field"><label for="storeName">Store name</label><input id="storeName" name="storeName" placeholder="Your lovely little shop" required></div>');}
    if(role!=='seller'&&storeField)storeField.remove();
  }
  function supportInfoModal() {
    showModal('<div class="modal-kicker">HELP & SUPPORT</div><h2 id="modalTitle">We’re here to help.</h2><p>For information and support, visit the MakeLifeEasy website.</p><a class="button-dark support-site-link" href="https://www.makelifeeasy.co.in" target="_blank" rel="noreferrer">www.makelifeeasy.co.in <span>↗</span></a>');
  }
  function findPlan(id) { return plans.find((plan)=>plan.id===id); }
  function selectPlan(id) {
    const plan=findPlan(id); if(!plan)return;
    if(!state.user){pendingPlanId=plan.id;closeModal();authModal('signup','seller');toast(`Create a seller account to start with ${plan.name}.`);return;}
    if(state.user.role!=='seller'){toast('Seller tools are for seller accounts.');return;}
    if(!PREVIEW_MODE){toast('Your free seller package is active. Marketing packages are coming soon.');return;}
    state.user.planId=plan.id;persist();closeModal();renderPage('profile');toast(`${plan.name} package selected.`);
  }
  async function apiRequest(path, options={}, {silent=false,onError}={}) {
    if(!API_BASE_URL) return null;
    try {
      const method=(options.method||'GET').toUpperCase();
      const headers={...(options.body instanceof FormData?{}:{'content-type':'application/json'}),...(options.headers||{})};
      if(csrfToken&&!['GET','HEAD','OPTIONS'].includes(method))headers['X-CSRF-Token']=csrfToken;
      const response=await fetch(`${API_BASE_URL.replace(/\/$/,'')}${path}`,{...options,method,credentials:'include',headers});
      const data=await response.json().catch(()=>({}));
      if(data.csrf_token)csrfToken=data.csrf_token;
      if(!response.ok)throw new Error(data.error?.message||data.message||'The API could not complete that request.');
      return data;
    } catch(error){const handled=onError?.(error)===true;if(!handled&&!silent)toast(error.message||'Please try again in a moment.');return null;}
  }
  function adaptApiUser(user) {
    const membership=user?.seller_memberships?.[0];
    return user?{id:user.id,name:user.display_name,username:user.username,email:user.email,phone:user.phone_number||null,role:user.is_superadmin?'superadmin':user.is_admin||user.account_type==='admin'?'admin':membership?'seller':user.account_type,emailVerified:user.email_verified===true,avatarUrl:user.has_avatar?`${API_BASE_URL}/users/me/avatar`:null,storeName:membership?.seller_name||'',sellerId:membership?.seller_id||null,sellerStatus:membership?.seller_status||null,storeAvatarUrl:membership?.seller_avatar_url||null,bio:membership?.bio||user.bio||'',location:membership?.location||user.shopping_district_name||'Chennai'}:null;
  }
  function adaptApiProduct(item) {
    const typeByCode={food:'Food',textiles:'Textiles',home:'Home',fresh:'Fresh',bike:'Bike',beauty:'Beauty','wall-art':'Wall art','fan-art':'Fan art'};
    return {id:item.id,variantId:item.variant.id,availableQuantity:item.variant.available_quantity,sellerId:item.seller.id,seller:item.seller.display_name,sellerDistrict:item.seller.district||'',sellerAvatarUrl:item.seller.avatar_url||null,name:item.name,price:item.variant.price_paise/100,oldPrice:item.variant.compare_at_price_paise?item.variant.compare_at_price_paise/100:null,unit:item.variant.unit_label,type:typeByCode[item.category.code]||'All',categoryCode:item.category.code,category:item.category.name,image:item.media_url||'',mediaType:item.media_type,description:item.description,rating:'New',likeCount:Number(item.like_count||0),liked:false};
  }
  async function processAccountLink() {
    if(!API_BASE_URL)return;
    const url=new URL(window.location.href);const linkParams=new URLSearchParams(url.hash.slice(1));const verifyToken=linkParams.get('verify_token');const resetToken=linkParams.get('reset_token');
    if(verifyToken){url.hash='';window.history.replaceState({},'',url);const result=await apiRequest('/auth/verify-email',{method:'POST',body:JSON.stringify({token:verifyToken})});if(result?.email_verified){if(state.user)state.user.emailVerified=true;persist();renderPage('profile');toast('Your email is verified.');}return;}
    if(resetToken){url.hash='';window.history.replaceState({},'',url);passwordResetModal(resetToken);}
  }
  async function bootstrapApi() {
    if(!API_BASE_URL){
      if(!PREVIEW_MODE)showServiceNotice('Marketplace services are not configured yet. No demo products or orders are shown.');
      return;
    }
    showServiceNotice('Connecting to marketplace services…');
    const session=await apiRequest('/auth/me',{}, {silent:true});
    if(session?.user){state.user=adaptApiUser(session.user);syncUser();await loadPreferences();}
    if(state.user?.role==='seller'){
      const application=await apiRequest('/seller/application',{}, {silent:true});
      state.sellerApplication=application?.application||null;
    }
    const districtList=await apiRequest('/districts');
    if(Array.isArray(districtList)){
      districts=districtList.filter((district)=>district.is_active).map((district)=>district.name_en);
      if(!districts.includes(state.district)&&districts.length)state.district=districts[0];
      syncLocation();
    }
    const categoryList=await apiRequest('/categories');
    if(Array.isArray(categoryList))categories=categoryList.filter((category)=>category.is_active);
    const catalog=await apiRequest('/products?limit=100');
    if(!catalog){showServiceNotice('Marketplace services are temporarily unavailable.');return;}
    if(!Array.isArray(catalog.items)){showServiceNotice('The product catalog is temporarily unavailable.');return;}
    state.products=catalog.items.map(adaptApiProduct);
    state.products.forEach((product)=>{product.liked=state.likedProducts.includes(product.id);});
    state.cart=state.cart.filter((id)=>state.products.some((product)=>product.id===id));persist();$('#cartCount').textContent=state.cart.length;
    renderHomeGrid();
    $('#previewBanner')?.remove();
    if(state.user?.location&&districts.includes(state.user.location)){state.district=state.user.location;syncLocation();}
  }
  function showServiceNotice(message) {
    const banner=$('#previewBanner');
    if(!banner)return;
    banner.innerHTML=`<span>SERVICE STATUS</span><b>${escapeHtml(message)}</b>`;
  }
  async function loadPreferences() {
    const preferences=await apiRequest('/users/me/preferences',{}, {silent:true});
    state.saved=preferences?.saved_product_ids||[];
    state.following=preferences?.followed_seller_ids||[];
    state.likedProducts=preferences?.liked_product_ids||[];
    state.products.forEach((product)=>{product.liked=state.likedProducts.includes(product.id);});
  }
  async function loadSellerApplication() {
    if(state.user?.role!=='seller'){state.sellerApplication=null;return;}
    const result=await apiRequest('/seller/application',{}, {silent:true});
    state.sellerApplication=result?.application||null;
  }
  async function submitAuth(form) {
    if(GOOGLE_ONLY_AUTH){toast('Use Google sign-in to access your account.');return;}
    const values=Object.fromEntries(new FormData(form)); const signup=form.dataset.mode==='signup';
    if(signup&&values.password.length<12){toast('Use a password with at least 12 characters.');return;}
    if(!API_BASE_URL){toast('Connect the backend API to enable sign in and account creation.');return;}
    const apiUser=await apiRequest(signup?'/auth/signup':'/auth/login',{method:'POST',body:JSON.stringify(values)},{onError:(error)=>{if(!signup&&/verify your email address before signing in/i.test(error.message)){verificationPendingModal(values.email);return true;}return false;}});
    if(!apiUser)return;
    if(signup){verificationPendingModal(values.email,true);return;}
    state.user=adaptApiUser(apiUser.user||apiUser);
    await loadSellerApplication();
    pendingPlanId=null;
    persist();closeModal();syncUser();renderPage('profile');toast(signup?'Account created. Check your email to verify it.':'Signed in successfully.');
  }
  function randomId() { return Math.random().toString(36).slice(2,10); }
  function syncUser() {
    const user=state.user;$('#topAvatar').textContent=user?(user.name||user.storeName||'Y').slice(0,1).toUpperCase():'G';
    $('#accountButton').title=user?`${user.name} · ${user.role}`:'Sign in or create an account';
    $('#sellerCta').textContent=user?.role==='seller'?'Seller dashboard':'Open your store';
  }
  async function logout() {
    if(API_BASE_URL){const result=await apiRequest('/auth/logout',{method:'POST',body:'{}'});if(result===null)return;}
    csrfToken=null;chatIdentity=null;state.user=null;state.saved=[];state.following=[];state.likedProducts=[];persist();syncUser();renderPage('profile');toast('You’re signed out.');
  }
  function syncLocation() {
    const label=`${state.district}, Tamil Nadu`;
    $('#locationName').textContent=label;$('#topLocationName').textContent=label;
    $('#locationSwitch').setAttribute('aria-label',`Shopping in ${label}. Choose another district.`);
  }
  async function toggleFollow(id) { if(!PREVIEW_MODE&&!API_BASE_URL){toast('Following is not available yet.');return;}if(!state.user){authModal('login');return;}const adding=!state.following.includes(id);if(API_BASE_URL){const result=await apiRequest(`/users/me/following/${encodeURIComponent(id)}`,{method:adding?'PUT':'DELETE',body:'{}'});if(!result)return;}state.following=adding?[...state.following,id]:state.following.filter((item)=>item!==id);persist();renderHomeGrid();renderPage(document.querySelector('.page-view:not(.hidden)')?.id.replace('view-','')||'home');toast(adding?'You’re following this maker.':'Removed from your following list.'); }
  async function toggleCommunityUserFollow(id,following) {
    if(!state.user){authModal('login');return;}
    const result=await apiRequest(`/community/users/${encodeURIComponent(id)}/follow`,{method:following?'DELETE':'POST',body:'{}'});
    if(!result)return;
    toast(following?'Removed from your following list.':'You’re following this idea maker.');
    renderPage(document.querySelector('.page-view:not(.hidden)')?.id.replace('view-','')||'following');
  }
  async function toggleSaved(id) { if(!PREVIEW_MODE&&!API_BASE_URL){toast('Saved picks are not available yet.');return;}if(!state.user){authModal('login');return;}const adding=!state.saved.includes(id);if(API_BASE_URL){const result=await apiRequest(`/users/me/saved/${encodeURIComponent(id)}`,{method:adding?'PUT':'DELETE',body:'{}'});if(!result)return;}state.saved=adding?[...state.saved,id]:state.saved.filter((item)=>item!==id);persist();renderHomeGrid();toast(adding?'Saved for later.':'Removed from saved picks.'); }
  async function toggleProductLike(id) {
    if(!state.user){authModal('login');return;}
    if(!state.user.emailVerified){toast('Verify your account before liking products.');return;}
    const product=state.products.find((item)=>item.id===id);if(!product)return;
    const adding=!product.liked;
    const result=await apiRequest(`/products/${encodeURIComponent(id)}/like`,{method:adding?'POST':'DELETE',body:'{}'});
    if(!result)return;
    product.liked=adding;product.likeCount=Math.max(0,(product.likeCount||0)+(adding?1:-1));
    state.likedProducts=adding?[...state.likedProducts,id]:state.likedProducts.filter((item)=>item!==id);
    renderHomeGrid();if(!$('#modalBackdrop').classList.contains('hidden'))productDetails(id);
  }
  function productDetails(id) {
    const product=state.products.find((item)=>item.id===id);if(!product)return;const maker=getMaker(product.sellerId);
    const media=product.mediaType==='video'?`<video src="${escapeHtml(product.image)}" controls playsinline style="width:100%;height:215px;object-fit:cover;border-radius:5px"></video>`:`<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" style="width:100%;height:215px;object-fit:cover;border-radius:5px">`;
    const sellerInteraction=state.following.includes(maker.id)
      ?`<button class="follow-button" style="padding:10px 13px;font-size:9px" data-action="message-maker" data-id="${escapeHtml(maker.id)}">Message seller ↗</button>`
      :`<button class="follow-button" style="padding:10px 13px;font-size:9px" data-action="follow" data-id="${escapeHtml(maker.id)}">Follow seller to chat</button>`;
    showModal(`<div class="modal-kicker">${escapeHtml(maker.place||'TAMIL NADU')} · LOCAL MAKER</div><h2 id="modalTitle">${escapeHtml(product.name)}</h2><p>From <b>${escapeHtml(maker.name)}</b> · ${escapeHtml(product.category||'Made close to home')}</p>${media}<div style="display:flex;align-items:center;justify-content:space-between;margin:13px 0"><span class="price" style="font-size:16px">${money(product.price)} <span class="unit">/ ${escapeHtml(product.unit||'1 piece')}</span></span>${COMMUNITY_FEATURES_ENABLED&&API_BASE_URL?`<button class="product-like ${product.liked?'liked':''}" data-action="product-like" data-id="${escapeHtml(product.id)}" aria-label="Like ${escapeHtml(product.name)}">${product.liked?'♥':'♡'} ${product.likeCount||0}</button>`:''}</div><p>${escapeHtml(product.description||maker.note||'Thoughtfully made by a local seller in Tamil Nadu.')}</p>${PREVIEW_MODE||API_BASE_URL?`<div style="display:flex;gap:9px"><button class="button-dark" style="flex:1" data-action="add-cart" data-id="${escapeHtml(id)}" ${product.availableQuantity===0?'disabled':''}>${product.availableQuantity===0?'Out of stock':'Add to bag'} <span>＋</span></button>${API_BASE_URL?sellerInteraction:''}</div>`:'<p class="faint">Ordering and seller messaging are not available yet. Payments are not accepted through this site.</p>'}`);
  }
  function addCart(id) { if(!PREVIEW_MODE&&!API_BASE_URL){toast('Marketplace services are not configured.');return;}const item=state.products.find((product)=>product.id===id);if(!item)return;state.cart.push(id);persist();$('#cartCount').textContent=state.cart.length;closeModal();toast(`${item.name} added to your bag.`); }
  function openCart() {
    const items=state.cart.map((id)=>state.products.find((product)=>product.id===id)).filter(Boolean);
    if(!items.length){showModal('<div class="modal-kicker">PRODUCT STORE</div><h2 id="modalTitle">Your bag is empty.</h2><p>Find something local and add it to your bag.</p><button class="button-dark" data-action="close-modal">Keep looking <span>↗</span></button>');return;}
    const lines=[...new Map(items.map((product)=>[product.id,{product,quantity:items.filter((item)=>item.id===product.id).length}])).values()];
    const rows=lines.map(({product,quantity})=>`<div class="dash-product"><img src="${escapeHtml(product.image)}" alt=""><div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.seller)} · Qty ${quantity}</small></div><strong>${money(product.price*quantity)}</strong><button class="text-link" data-action="remove-cart-item" data-id="${escapeHtml(product.id)}" aria-label="Remove one ${escapeHtml(product.name)}">−</button></div>`).join('');
    if(!API_BASE_URL){showModal(`<div class="modal-kicker">DEMO BAG · NO PURCHASE</div><h2 id="modalTitle">A preview of your bag.</h2>${rows}<p>This preview cannot create orders or accept payments.</p>`);return;}
    if(!state.user){showModal(`<div class="modal-kicker">YOUR BAG</div><h2 id="modalTitle">Sign in to continue.</h2>${rows}<button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button>`);return;}
    const sellers=new Set(items.map((item)=>item.sellerId));
    const subtotal=items.reduce((sum,item)=>sum+item.price,0);
    const checkoutForm=DISABLE_CHECKOUT?'<p class="faint">Checkout is temporarily unavailable. Your bag is saved.</p>':`<form class="modal-form" id="checkoutForm"><div class="field"><label>Full name</label><input name="name" value="${escapeHtml(state.user.name)}" required minlength="2"></div><div class="field"><label>Phone</label><input name="phone" type="tel" autocomplete="tel" required></div><div class="field"><label>Delivery address</label><textarea name="line" required maxlength="240"></textarea></div><div class="field-row"><div class="field"><label>District</label><input name="district" value="${escapeHtml(state.district)}" required></div><div class="field"><label>PIN code</label><input name="postal_code" inputmode="numeric" pattern="[1-9][0-9]{5}" required></div></div><div class="field"><label>Payment at delivery</label><select name="payment_method"><option value="cash_on_delivery">Cash on delivery</option><option value="upi_on_delivery">UPI on delivery</option></select></div><button class="button-dark form-button" type="submit" ${sellers.size>1?'disabled':''}>Place order · ${money(subtotal)} <span>↗</span></button><small>Pay the seller directly at delivery by cash or UPI. The marketplace does not collect or process this payment.</small></form>`;
    showModal(`<div class="modal-kicker">YOUR BAG · ${items.length} ITEM${items.length===1?'':'S'}</div><h2 id="modalTitle">Ready for a local find?</h2>${rows}<p><b>Subtotal ${money(subtotal)}</b></p>${sellers.size>1?'<p class="faint">Orders are placed one shop at a time. Remove items from other shops to continue.</p>':''}${checkoutForm}`);
  }
  function openChat(sellerId) {
    if(API_BASE_URL){startEncryptedConversation(sellerId);return;}
    if(!state.user){authModal('login');return;}
    const maker=getMaker(sellerId);let conversation=state.conversations.find((item)=>item.sellerId===sellerId);if(!conversation){conversation={sellerId,messages:[]};state.conversations.push(conversation);persist();}
    showModal(`<div class="modal-kicker">A NOTE TO ${escapeHtml(maker.name.toUpperCase())}</div><h2 id="modalTitle">Say hello.</h2><p>Ask about a product, how it’s made, or what’s coming next.</p><div class="chat-history" style="height:140px;overflow:auto;border:1px solid #eee;padding:9px;border-radius:4px">${conversation.messages.length?conversation.messages.map((message)=>`<p style="background:#f1f3ed;border-radius:5px;padding:8px;font-size:10px">${escapeHtml(message.text)}</p>`).join(''):`<p class="faint">Your conversation with ${escapeHtml(maker.name)} starts here.</p>`}</div><form class="modal-form" id="messageForm" data-id="${escapeHtml(sellerId)}"><div class="field"><label for="messageText">Your message</label><textarea id="messageText" name="text" required maxlength="1000" placeholder="Hi! I’d love to know more about..."></textarea></div><button class="button-dark form-button">Send message <span>↗</span></button></form>`);
  }
  function addProductModal() {
    if(!state.user){authModal('signup','seller');return;}if(state.user.role!=='seller'){toast('Create a seller account to add products.');authModal('signup','seller');return;}
    if(API_BASE_URL&&state.user.sellerStatus!=='active'){showModal(`<div class="modal-kicker">SELLER REVIEW</div><h2 id="modalTitle">Publishing unlocks after approval.</h2><p>Your seller application is ${escapeHtml(state.user.sellerStatus||'pending')}. An administrator must approve your shop before products, photos, and videos can be published.</p><button class="text-button" data-action="close-modal">Close</button>`);return;}
    showModal(`<div class="modal-kicker">A NEW LOCAL FIND</div><h2 id="modalTitle">Put your good thing out there.</h2><p>Share a product with the people who’ll love it. Upload a photo (JPEG, PNG, WebP up to 10 MB) or a video (MP4, WebM up to 40 MB).</p><form class="modal-form" id="productForm"><div class="field"><label>Product name</label><input name="name" required maxlength="120" placeholder="What do you make?"></div><div class="field-row"><div class="field"><label>Price (₹)</label><input name="price" type="number" min="1" required placeholder="850"></div><div class="field"><label>Opening stock</label><input name="quantity" type="number" min="0" max="10000000" value="1" required></div></div><div class="field"><label>Unit / size</label><input name="unit" placeholder="1 piece"></div><div class="field"><label>Category</label><select name="type"><option value="Food">Food & pantry</option><option value="Textiles">Wear & weave</option><option value="Home">Home & living</option><option value="Fresh">Fresh picks</option><option value="Bike">Bike parts & accessories</option><option value="Beauty">Beauty & essentials</option><option value="Wall art">Wall stickers</option><option value="Fan art">Tamil cinema fan art</option></select></div><div class="field-row"><div class="field"><label>Post format</label><select name="mediaType"><option value="image">Product photo</option><option value="video">Product video</option></select></div><div class="field"><label>Choose a photo or video</label><input name="mediaFile" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" required></div></div><div id="productMediaPreview" class="hidden"></div><div class="field"><label>A little story (optional)</label><textarea name="description" maxlength="1200" placeholder="What makes this one special?"></textarea></div><button class="button-dark form-button">Share this product <span>↗</span></button></form>`);
    const form=$('#productForm');
    const fileInput=form.elements.mediaFile;
    const mediaTypeInput=form.elements.mediaType;
    let previewUrl=null;
    fileInput.addEventListener('change',()=>{
      const file=fileInput.files[0];
      if(previewUrl)URL.revokeObjectURL(previewUrl);
      previewUrl=file?URL.createObjectURL(file):null;
      const preview=$('#productMediaPreview');
      preview.classList.toggle('hidden',!file);
      preview.innerHTML=file?mediaTypeInput.value==='video'?`<video src="${previewUrl}" controls playsinline style="width:100%;max-height:240px"></video>`:`<img src="${previewUrl}" alt="Product preview" style="width:100%;max-height:240px;object-fit:contain">`:'';
    });
    mediaTypeInput.addEventListener('change',()=>{
      const file=fileInput.files[0];
      if(file&&((mediaTypeInput.value==='image'&&!file.type.startsWith('image/'))||(mediaTypeInput.value==='video'&&!file.type.startsWith('video/')))){
        fileInput.value='';$('#productMediaPreview').classList.add('hidden');$('#productMediaPreview').innerHTML='';
      }
    });
  }
  async function submitProduct(form) {
    const values=Object.fromEntries(new FormData(form));const user=state.user;
    if(String(values.name||'').trim().length<2){toast('Product names need at least 2 characters.');return;}
    const categoryPrefix={Food:'Small batch',Textiles:'Handmade',Fresh:'Fresh today',Bike:'Ride-ready',Beauty:'Beauty essentials','Wall art':'Creative wall art','Fan art':'Tamil cinema fan art'};
    if(API_BASE_URL&&user.sellerStatus!=='active'){toast('Your seller application must be approved before publishing products.');return;}
    const file=form.elements.mediaFile.files[0];
    if(!file){toast('Choose a product photo or video.');return;}
    if((values.mediaType==='image'&&!file.type.startsWith('image/'))||(values.mediaType==='video'&&!file.type.startsWith('video/'))){toast('Choose a file matching the selected post format.');return;}
    let mediaUrl=URL.createObjectURL(file);
    if(API_BASE_URL){
      const uploaded=await apiRequest('/seller/media',{method:'POST',body:(()=>{const body=new FormData();body.append('file',file);return body;})()});
      if(!uploaded)return;
      mediaUrl=uploaded.media_url;
    }
    let product={id:`product-${randomId()}`,sellerId:user.id,seller:user.storeName||user.name,name:String(values.name).trim(),price:Number(values.price),unit:String(values.unit||'1 piece'),type:values.type,mediaType:values.mediaType,category:`${categoryPrefix[values.type]||'Made by hand'} · ${user.location||'Tamil Nadu'}`,image:mediaUrl,description:String(values.description||''),createdAt:new Date().toISOString(),rating:'New'};
    if(API_BASE_URL){
        const categoryCode={'Wall art':'wall-art','Fan art':'fan-art'}[values.type]||String(values.type).toLowerCase();
      const result=await apiRequest('/seller/products',{method:'POST',body:JSON.stringify({name:product.name,description:product.description,category_code:categoryCode,price_paise:Math.round(Number(values.price)*100),unit_label:product.unit,available_quantity:Number(values.quantity),media_url:product.image,media_type:values.mediaType})});
      if(!result)return;
      product=adaptApiProduct(result);
    }
    state.products.unshift(product);persist();closeModal();renderPage('profile');toast('Your product is now on your storefront.');
  }
  function editProfileModal() {
    if(!state.user)return;const user=state.user;
    showModal(`<div class="modal-kicker">YOUR PRODUCT STORE PROFILE</div><h2 id="modalTitle">Make it yours.</h2><p>Help shoppers get to know the person behind the products.</p><form class="modal-form" id="profileForm">${user.role==='seller'?`<div class="field"><label>Store name</label><input name="storeName" value="${escapeHtml(user.storeName||'')}" required></div>`:''}<div class="field"><label>City / district</label><input name="location" value="${escapeHtml(user.location||'Tamil Nadu')}"></div><div class="field"><label>About you</label><textarea name="bio" maxlength="240" placeholder="A little about what you make">${escapeHtml(user.bio||'')}</textarea></div><button class="button-dark form-button">Save profile <span>↗</span></button></form><section class="dashboard-section"><h3>Private account photo</h3><p class="faint">Only you can see this photo after signing in.</p><form class="modal-form" id="accountAvatarForm"><div class="field"><label>Choose JPEG, PNG, or WebP (up to 5 MB)</label><input name="file" type="file" accept="image/jpeg,image/png,image/webp" required></div><button class="button-dark form-button">Upload private photo <span>↗</span></button></form></section>${user.role==='seller'?`<section class="dashboard-section"><h3>Shop logo or avatar</h3><p class="faint">This appears publicly with your approved shop and products. JPEG, PNG, or WebP up to 5 MB.</p><form class="modal-form" id="storeAvatarForm"><div class="field"><label>Choose a shop photo</label><input name="file" type="file" accept="image/jpeg,image/png,image/webp" required></div><button class="button-dark form-button">Upload shop photo <span>↗</span></button></form></section>`:''}`);
    attachUsernameField($('#profileForm'), user.username||'');
  }
  async function openOrders(sellerMode=false) {
    if(!state.user){authModal('login');return;}
    const orders=await apiRequest(sellerMode?'/seller/orders':'/orders');
    if(!orders)return;
    const cards=orders.items.map((order)=>`<article class="dashboard-section"><div class="dashboard-section-head"><h3>${escapeHtml(order.order_number)}</h3><span>${escapeHtml(order.status)}</span></div><p>${sellerMode?`Buyer: ${escapeHtml(order.buyer_name)} · ${escapeHtml(order.address_district)}`:`Shop: ${escapeHtml(order.seller_name)}`} · ${new Date(order.created_at).toLocaleDateString()}</p>${sellerMode?`<p><b>Deliver to:</b> ${escapeHtml(order.address_name)} · ${escapeHtml(order.address_line)}, ${escapeHtml(order.address_district)} ${escapeHtml(order.address_postal_code)}</p><p><a href="tel:${escapeHtml(order.address_phone)}">Call ${escapeHtml(order.address_phone)}</a></p>`:''}${order.items.map((item)=>`<p>${escapeHtml(item.product_name)} × ${item.quantity} · ${money(item.line_total_paise/100)}</p>`).join('')}<p><b>Total ${money(order.total_paise/100)}</b> · ${escapeHtml(order.payment_method.replaceAll('_',' '))}</p>${sellerMode&&order.status==='placed'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="accepted">Accept order ↗</button> <button class="text-button" data-action="decline-order" data-id="${escapeHtml(order.id)}">Decline</button>`:''}${sellerMode&&order.status==='accepted'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="packed">Mark packed ↗</button>`:''}${sellerMode&&order.status==='packed'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="shipped">Mark shipped ↗</button>`:''}${sellerMode&&order.status==='shipped'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="delivered">Mark delivered ↗</button>`:''}${!sellerMode&&order.status==='placed'?`<button class="text-button" data-action="cancel-order" data-id="${escapeHtml(order.id)}">Cancel order</button>`:''}</article>`).join('');
    showModal(`<div class="modal-kicker">${sellerMode?'SELLER WORKSPACE':'YOUR ACCOUNT'}</div><h2 id="modalTitle">${sellerMode?'Orders':'Your orders'}</h2>${cards||'<div class="empty-state"><span>♧</span><h2>No orders yet.</h2><p>Orders will appear here after checkout.</p></div>'}`);
  }
  function inventoryModal(id) {
    const product=state.products.find((item)=>item.id===id);
    if(!product||state.user?.sellerId!==product.sellerId){toast('You can only edit your own products.');return;}
    showModal(`<div class="modal-kicker">SELLER INVENTORY</div><h2 id="modalTitle">${escapeHtml(product.name)}</h2><form class="modal-form" id="inventoryForm" data-id="${escapeHtml(product.id)}"><div class="field"><label>Price (₹)</label><input name="price" type="number" min="0.01" step="0.01" required value="${product.price}"></div><div class="field"><label>Available quantity (${escapeHtml(product.unit||'units')})</label><input name="quantity" type="number" min="0" max="10000000" required value="${product.availableQuantity??0}"></div><button class="button-dark form-button">Save product <span>↗</span></button></form>`);
  }
  async function handleClick(event) {
    const button=event.target.closest('button,[data-action],[data-page]');if(!button)return;
    if(button.dataset.page){event.preventDefault();const page=button.dataset.page;renderPage(page);window.scrollTo({top:0,behavior:'smooth'});return;}
    const action=button.dataset.action;const id=button.dataset.id;
    if(action==='view-orders'){openOrders(button.dataset.mode==='seller');return;}
    if(action==='grant-admin'||action==='revoke-admin'){
      const result=await apiRequest(`/admin/users/${encodeURIComponent(id)}/admin`,{method:action==='grant-admin'?'POST':'DELETE',body:'{}'});
      if(result){toast(action==='grant-admin'?'Admin access granted.':'Admin access removed.');await renderAdminUsers($('#adminUserSearchForm [name="query"]')?.value||'');}
      return;
    }
    if(action==='chat-key-setup'){chatKeyModal();return;}
    if(action==='refresh-community'){renderCommunity();return;}
    if(action==='community-board'){state.communityBoard=button.dataset.board==='innovators'?'innovators':'sellers';renderCommunity();return;}
    if(action==='manage-blocks'){manageBlockedAccounts();return;}
    if(action==='unblock-user'){
      const result=await apiRequest(`/users/${encodeURIComponent(id)}/block`,{method:'DELETE',body:'{}'});
      if(result){toast('Account unblocked.');manageBlockedAccounts();renderCommunity();}
      return;
    }
    if(action==='community-like'||action==='community-repost'){
      const verb=action==='community-like'?'like':'repost';
      const result=await apiRequest(`/community/posts/${encodeURIComponent(id)}/${verb}`,{method:button.dataset.active==='true'?'DELETE':'POST',body:'{}'});
      if(result)renderCommunity();return;
    }
    if(action==='report-post'){
      showModal(`<div class="modal-kicker">COMMUNITY</div><h2 id="modalTitle">Report this post</h2><form class="modal-form" id="communityReportForm" data-id="${escapeHtml(id)}"><div class="field"><label for="reportReason">Reason</label><select id="reportReason" name="reason" required><option value="spam">Spam</option><option value="harassment">Harassment</option><option value="misleading">Misleading</option><option value="unsafe">Unsafe</option><option value="other">Other</option></select></div><div class="field"><label for="reportDetails">Anything else? (optional)</label><textarea id="reportDetails" name="details" maxlength="500"></textarea></div><button class="button-dark form-button">Send report <span>↗</span></button></form>`);
      return;
    }
    if(action==='block-user'){
      if(!window.confirm('Block this account? Their posts will no longer appear in your community feed.'))return;
      const result=await apiRequest(`/users/${encodeURIComponent(id)}/block`,{method:'POST',body:'{}'});
      if(result){toast('Account blocked.');renderCommunity();}return;
    }
    if(action==='product-like'){toggleProductLike(id);return;}
    if(action==='follow-shopper'){toggleCommunityUserFollow(id,button.dataset.following==='true');return;}
    if(action==='moderate-community-hide'||action==='moderate-community-dismiss'){
      const result=await apiRequest(`/admin/community/posts/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({decision:action==='moderate-community-hide'?'hide':'dismiss',report_id:button.dataset.report})});
      if(result){toast(action==='moderate-community-hide'?'Post hidden and report reviewed.':'Report dismissed.');renderAdminCommunityReports();}return;
    }
    if(action==='open-encrypted-chat'){apiRequest('/conversations',{}, {silent:true}).then((result)=>{const conversation=result?.items?.find((item)=>item.id===id);if(conversation)openEncryptedConversation(conversation);});return;}
    if(action==='start-encrypted-chat'){startEncryptedConversation(id);return;}
    if(action==='remove-cart-item'){const index=state.cart.indexOf(id);if(index>=0)state.cart.splice(index,1);persist();$('#cartCount').textContent=state.cart.length;openCart();return;}
    if(action==='edit-inventory'){inventoryModal(id);return;}
    if(action==='order-status'){apiRequest(`/seller/orders/${encodeURIComponent(id)}/status`,{method:'PATCH',body:JSON.stringify({status:button.dataset.status})}).then((result)=>{if(result){toast('Order status updated.');openOrders(true);}});return;}
    if(action==='decline-order'){apiRequest(`/seller/orders/${encodeURIComponent(id)}/cancel`,{method:'POST',body:'{}'}).then((result)=>{if(result){toast('Order declined and reserved stock released.');openOrders(true);}});return;}
    if(action==='cancel-order'){apiRequest(`/orders/${encodeURIComponent(id)}/cancel`,{method:'POST',body:'{}'}).then((result)=>{if(result){toast('Order cancelled and stock released.');openOrders(false);}});return;}
    if(action==='category'){state.selectedCategory=button.dataset.category;renderHomeGrid();}
    else if(action==='support-info')supportInfoModal();
    else if(action==='save'){event.stopPropagation();toggleSaved(id);} else if(action==='follow')toggleFollow(id);
    else if(action==='product')productDetails(id);
    else if(action==='auth-login')authModal('login'); else if(action==='auth-signup')authModal('signup'); else if(action==='auth-seller')authModal('signup','seller'); else if(action==='auth-mode')authModal(button.dataset.mode,($('#authForm')||$('#googleAuthForm'))?.querySelector('[name=role]')?.value||'buyer'); else if(action==='forgot-password')forgotPasswordModal(); else if(action==='resend-verification')verificationPendingModal(state.user?.email||''); else if(action==='send-verification-code'){const email=button.dataset.email;const result=await apiRequest('/auth/verify-email/resend',{method:'POST',body:JSON.stringify({email})});if(result)emailVerificationOtpModal(email);} else if(action==='email-otp-signin')emailOtpRequestModal($('#authEmail')?.value||''); else if(action==='email-otp-back')authModal('login'); else if(action==='email-otp-resend'){const email=button.dataset.email;const result=await apiRequest('/auth/otp/request',{method:'POST',body:JSON.stringify({email})});if(result)toast(result.message);} else if(action==='phone-otp-signup')phoneSignupModal(); else if(action==='phone-otp-login')phoneLoginModal();
    else if(action==='choose-plan')selectPlan(id);else if(action==='select-district')updateDistrict(id);else if(action==='add-product')addProductModal();else if(action==='add-cart')addCart(id);else if(action==='message-maker')openChat(id);else if(action==='open-chat')openChat(id);else if(action==='edit-profile')editProfileModal();
    else if(action==='logout')logout();
    else if(action==='approve-seller'||action==='reject-seller'){apiRequest(`/admin/sellers/${encodeURIComponent(id)}/${action==='approve-seller'?'approve':'reject'}`,{method:'POST',body:'{}'}).then((result)=>{if(result){toast(action==='approve-seller'?'Seller approved.':'Seller application rejected.');renderAdminSellers();}});}
    else if(action==='career-rider'||action==='career-packing'){if(!state.user){authModal('signup','rider');return;}showModal(`<div class="modal-kicker">DELIVERY WITH MAKELIFEEASY</div><h2 id="modalTitle">Thanks for raising your hand.</h2><p>Our delivery team will share more about getting started soon.</p><button class="button-dark" data-action="close-modal">Got it <span>↗</span></button>`);}
    else if(action==='checkout')openCart();
    else if(action==='clear-filters'){state.search='';state.selectedCategory='All';$('#searchInput').value='';renderHomeGrid();}
    else if(action==='close-modal')closeModal();
  }
  document.addEventListener('click',handleClick);
  document.addEventListener('change',(event)=>{
    if(event.target.id==='communityDistrict'){state.communityDistrict=event.target.value;renderCommunity();}
  });
  document.addEventListener('click',(event)=>{const card=event.target.closest('.product-card');if(card&&!event.target.closest('button'))productDetails(card.dataset.product);});
  document.addEventListener('click',(event)=>{const role=event.target.closest('.role-option');if(role)updateSignupRole(role.dataset.role);});
  document.addEventListener('submit',async (event)=>{
    event.preventDefault();const form=event.target;
    if(form.id==='authForm')await submitAuth(form);
    else if(form.id==='sellerApplicationForm'){
      const formData=new FormData(form);
      const values=Object.fromEntries(formData);
      const result=await apiRequest('/seller/application',{method:'PUT',body:JSON.stringify({
        business_name:values.business_name,
        seller_type:values.seller_type,
        contact_phone:values.contact_phone,
        business_address:values.business_address,
        district:values.district,
        product_categories:formData.getAll('product_categories'),
        business_description:values.business_description,
        policy_accepted:values.policy_accepted==='on',
      })});
      if(result){
        state.user.storeName=values.business_name;
        await loadSellerApplication();
        renderPage('profile');
        toast('Seller application submitted for admin review.');
      }
    }
    else if(form.id==='adminUserSearchForm'){
      const query=String(new FormData(form).get('query')||'').trim();
      await renderAdminUsers(query);
    }
    else if(form.id==='communityReportForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest(`/community/posts/${encodeURIComponent(form.dataset.id)}/report`,{method:'POST',body:JSON.stringify(values)});
      if(result){closeModal();toast('Thanks. The post was sent for review.');renderCommunity();}
    }
    else if(form.id==='communityPostForm'){
      if(!state.user?.emailVerified){toast('Verify your account before posting.');return;}
      const formData=new FormData(form);
      const photo=formData.get('file');
      let attachment_media_id='';
      if(photo instanceof File&&photo.size){
        const photoForm=new FormData();photoForm.append('file',photo);
        const uploaded=await apiRequest('/community/media',{method:'POST',body:photoForm});
        if(!uploaded)return;
        attachment_media_id=uploaded.id;
      }
      const result=await apiRequest('/community/posts',{method:'POST',body:JSON.stringify({
        body:String(formData.get('body')||''),
        post_type:formData.get('post_type'),
        product_id:formData.get('product_id'),
        attachment_media_id,
      })});
      if(result){toast('Your idea is live.');renderCommunity();}
      else if(attachment_media_id)await apiRequest(`/community/media/${encodeURIComponent(attachment_media_id)}`,{method:'DELETE',body:'{}'},{silent:true});
    }
    else if(form.id==='emailOtpRequestForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/auth/otp/request',{method:'POST',body:JSON.stringify(values)});
      if(result)emailOtpVerifyModal(String(values.email||'').trim());
    }
    else if(form.id==='emailOtpVerifyForm'){
      const result=await apiRequest('/auth/otp/verify',{method:'POST',body:JSON.stringify({email:form.dataset.email,code:new FormData(form).get('code')})});
      if(result){csrfToken=result.csrf_token;state.user=adaptApiUser(result.user);await loadPreferences();await loadSellerApplication();pendingPlanId=null;persist();closeModal();syncUser();renderPage('profile');toast('Signed in with email code.');}
    }
    else if(form.id==='emailVerificationOtpForm'){
      const result=await apiRequest('/auth/signup/verify-otp',{method:'POST',body:JSON.stringify({email:form.dataset.email,code:new FormData(form).get('code')})});
      if(result){csrfToken=result.csrf_token;state.user=adaptApiUser(result.user);await loadPreferences();await loadSellerApplication();persist();closeModal();syncUser();renderPage('profile');toast('Email verified. Your account is ready.');}
    }
    else if(form.id==='phoneSignupRequestForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/auth/phone/signup/request',{method:'POST',body:JSON.stringify(values)});
      if(result)phoneCodeModal(String(values.phone||''),true,values);
    }
    else if(form.id==='phoneLoginRequestForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/auth/phone/login/request',{method:'POST',body:JSON.stringify(values)});
      if(result)phoneCodeModal(String(values.phone||''),false);
    }
    else if(form.id==='phoneSignupVerifyForm'||form.id==='phoneLoginVerifyForm'){
      const signup=form.id==='phoneSignupVerifyForm';
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest(`/auth/phone/${signup?'signup':'login'}/verify`,{method:'POST',body:JSON.stringify({...values,phone:form.dataset.phone})});
      if(result){csrfToken=result.csrf_token;state.user=adaptApiUser(result.user);await loadPreferences();await loadSellerApplication();persist();closeModal();syncUser();renderPage('profile');toast(signup?'Mobile verified. Your account is ready.':'Signed in with mobile number.');}
    }
    else if(form.id==='googleProfileSetupForm'){
      const result=await apiRequest('/auth/google/complete-profile',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      if(result){csrfToken=result.csrf_token;state.user=adaptApiUser(result.user);await loadPreferences();await loadSellerApplication();persist();closeModal();syncUser();renderPage('profile');toast('Your account is ready.');}
    }
    else if(form.id==='chatKeyForm')await submitChatKey(form);
    else if(form.id==='verificationResendForm'){const values=Object.fromEntries(new FormData(form));const result=await apiRequest('/auth/verify-email/resend',{method:'POST',body:JSON.stringify(values)});if(result)emailVerificationOtpModal(values.email);}
    else if(form.id==='passwordResetRequestForm'){const result=await apiRequest('/auth/password-reset/request',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(result){closeModal();toast(result.message);}}
    else if(form.id==='passwordResetConfirmForm'){const result=await apiRequest('/auth/password-reset/confirm',{method:'POST',body:JSON.stringify({token:form.dataset.token,new_password:new FormData(form).get('new_password')})});if(result){csrfToken=null;state.user=null;persist();syncUser();renderPage('profile');closeModal();toast(result.message);authModal('login');}}
    else if(form.id==='productForm')await submitProduct(form);
    else if(form.id==='inventoryForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest(`/seller/products/${encodeURIComponent(form.dataset.id)}`,{method:'PATCH',body:JSON.stringify({price_paise:Math.round(Number(values.price)*100),available_quantity:Number(values.quantity)})});
      if(result){const updated=adaptApiProduct(result);state.products=state.products.map((item)=>item.id===updated.id?updated:item);closeModal();renderPage('profile');renderHomeGrid();toast('Price and inventory updated.');}
    }
    else if(form.id==='accountAvatarForm'||form.id==='storeAvatarForm'){
      const file=form.elements.file.files[0];
      if(!file){toast('Choose a profile photo first.');return;}
      const body=new FormData();body.append('file',file);
      const storeAvatar=form.id==='storeAvatarForm';
      const result=await apiRequest(storeAvatar?'/seller/avatar':'/users/me/avatar',{method:'POST',body});
      if(result){
        state.user={...state.user,...(storeAvatar
          ?{storeAvatarUrl:state.user.sellerStatus==='active'?result.media_url:null}
          :{avatarUrl:`${API_BASE_URL}/users/me/avatar`})};
        if(storeAvatar&&state.user.sellerStatus==='active'){
          state.products=state.products.map((product)=>product.sellerId===state.user.sellerId?{...product,sellerAvatarUrl:result.media_url}:product);
          renderHomeGrid();
        }
        closeModal();renderPage('profile');
        toast(result.cleanup_pending?'Photo updated; old-photo cleanup is pending.':storeAvatar&&state.user.sellerStatus!=='active'?'Shop photo saved; it will appear publicly after approval.':'Profile photo updated.');
      }
    }
    else if(form.id==='checkoutForm'){
      if(DISABLE_CHECKOUT){toast('Checkout is temporarily unavailable.');return;}
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/orders',{method:'POST',body:JSON.stringify({address:values,payment_method:values.payment_method,items:state.cart.reduce((list,id)=>{const found=list.find((entry)=>entry.product_id===id);if(found)found.quantity++;else list.push({product_id:id,quantity:1});return list;},[])})});
      if(result){state.cart=[];persist();$('#cartCount').textContent='0';closeModal();toast(`Order ${result.order_number} placed. Pay ${money(result.total_paise/100)} on delivery.`);}
    }
    else if(form.id==='encryptedMessageForm'){
      const text=String(new FormData(form).get('text')||'').trim();
      try {
        const envelope=await encryptChatMessage(chatIdentity.privateKey,form.dataset.peerKey,form.dataset.id,text);
        const result=await apiRequest(`/conversations/${encodeURIComponent(form.dataset.id)}/messages`,{method:'POST',body:JSON.stringify(envelope)});
        if(result){const conversations=await apiRequest('/conversations',{}, {silent:true});const conversation=conversations?.items?.find((item)=>item.id===form.dataset.id);if(conversation)await openEncryptedConversation(conversation);toast('Encrypted message sent.');}
      } catch { toast('Could not encrypt this message. Please unlock your chat key and try again.'); }
    }
    else if(form.id==='messageForm'){
      if(API_BASE_URL){toast('Messaging is a preview and is not connected to the API yet.');return;}const sellerId=form.dataset.id;const text=String(new FormData(form).get('text')||'').trim();if(!text)return;let chat=state.conversations.find((item)=>item.sellerId===sellerId);if(!chat){chat={sellerId,messages:[]};state.conversations.push(chat);}chat.messages.push({text,from:state.user.id,at:new Date().toISOString()});persist();openChat(sellerId);toast('Message sent.');
    } else if(form.id==='profileForm'){
      const values=Object.fromEntries(new FormData(form));
      if(API_BASE_URL){const route=state.user.role==='seller'?'/seller/me':'/users/me';const result=await apiRequest(route,{method:'PATCH',body:JSON.stringify(values)});if(!result)return;if(state.user.role==='seller'){state.user={...state.user,username:result.user?.username||state.user.username,storeName:result.display_name,bio:result.bio,location:values.location||state.user.location};}else{state.user=adaptApiUser(result.user||result);}}
      else state.user={...state.user,...values};
      persist();syncUser();closeModal();renderPage('profile');toast('Your profile is updated.');
    }
  });
  $('#modalClose').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',(event)=>{if(event.target.id==='modalBackdrop')closeModal();});
  document.addEventListener('error',(event)=>{
    const image=event.target;
    if(PREVIEW_MODE&&image instanceof HTMLImageElement&&image.closest('.product-photo, .modal')&&!image.dataset.fallback){
      image.dataset.fallback='true';
      image.src='https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85';
    }
  },true);
  $$('.nav-link,[data-page]').forEach((button)=>button.addEventListener('click',()=>{if(button.dataset.page)renderPage(button.dataset.page);}));
  if(!PREVIEW_MODE){
    document.querySelector('.plans-preview')?.remove();
    for(const page of ['saved','plans','careers']){
      $$(`[data-page="${page}"]`).forEach((link)=>link.remove());
    }
    if(!COMMUNITY_FEATURES_ENABLED)for(const page of ['following','messages']){
      $$(`[data-page="${page}"]`).forEach((link)=>link.remove());
    }
    $('.side-rule')?.remove();
    $('.side-section-head')?.remove();
    if(!COMMUNITY_FEATURES_ENABLED)$('#topMessages').classList.add('hidden');
    $('#cartButton').classList.add('hidden');
  }
  $('#searchInput').addEventListener('input',(event)=>{state.search=event.target.value;renderHomeGrid();});
  $('#sellerCta').addEventListener('click',()=>state.user?.role==='seller'?renderPage('profile'):authModal('signup','seller'));
  $('#helpButton')?.addEventListener('click',supportInfoModal);
  $('#locationSwitch').addEventListener('click',openDistrictPicker);$('#topLocation').addEventListener('click',openDistrictPicker);
  $('#accountButton').addEventListener('click',()=>state.user?renderPage('profile'):authModal('login'));
  $('#topMessages').addEventListener('click',()=>{renderPage('messages');});
  $('#cartButton').addEventListener('click',openCart);
  $('#exploreButton').addEventListener('click',()=>$('#productGrid').scrollIntoView({behavior:'smooth',block:'start'}));
  $('#viewAll').addEventListener('click',()=>{state.selectedCategory='All';state.search='';$('#searchInput').value='';renderHomeGrid();$('#productGrid').scrollIntoView({behavior:'smooth'});});
  $('#allMakers').addEventListener('click',()=>renderPage('following'));
  document.addEventListener('keydown',(event)=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();$('#searchInput').focus();}if(event.key==='Escape')closeModal();});
  applyTheme(currentTheme);
  initializeMotion();
  $('#themeToggle').addEventListener('click',toggleTheme);
  $('#cartCount').textContent=state.cart.length;syncUser();syncLocation();renderHomeGrid();renderPage('home');bootstrapApi();processAccountLink();
})();
