(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
  const API_BASE_URL = window.MLE_CONFIG?.API_BASE_URL || '';
  let csrfToken = null;
  const districts = ['Ariyalur','Chengalpattu','Chennai','Coimbatore','Cuddalore','Dharmapuri','Dindigul','Erode','Kallakurichi','Kancheepuram','Kanniyakumari','Karur','Krishnagiri','Madurai','Mayiladuthurai','Nagapattinam','Namakkal','Nilgiris','Perambalur','Pudukkottai','Ramanathapuram','Ranipet','Salem','Sivaganga','Tenkasi','Thanjavur','Theni','Thoothukudi','Tiruchirappalli','Tirunelveli','Tirupathur','Tiruppur','Tiruvallur','Tiruvannamalai','Tiruvarur','Vellore','Viluppuram','Virudhunagar'];

  const plans = [
    { id:'local-free', name:'Local', label:'FREE TO START', range:'Up to 5 km', fee:'₹0 / month', cut:'5% per order', detail:'Self delivery within your neighborhood', icon:'⌂', color:'mint', features:['List your products and set your own prices','Reach nearby shoppers within 5 km','You handle packing and delivery'] },
    { id:'neighbourhood', name:'Neighbourhood', label:'LOCAL PARTNERS', range:'5–15 km', fee:'₹499 / month', cut:'8% per order', detail:'Local bike delivery partners', icon:'↗', color:'peach', features:['Bike delivery partner coordination','More neighbourhoods in your city','Order and customer insights'] },
    { id:'citywide', name:'Citywide', label:'MOST POPULAR', range:'Entire city', fee:'₹1,499 / month', cut:'12% per order', detail:'Managed packing and eKart handoff', icon:'✳', color:'lilac', features:['Citywide delivery coverage','Packaging support and eKart handoff','Priority seller support'] },
    { id:'tamil-nadu', name:'Tamil Nadu', label:'STATEWIDE', range:'Across Tamil Nadu', fee:'Custom plan', cut:'Custom commission', detail:'Statewide logistics and seller support', icon:'⌁', color:'butter', features:['Reach shoppers across Tamil Nadu','Inter-district fulfilment support','A plan shaped around your business'] },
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
  const seed = { user:null, products:[], following:[], saved:[], cart:[], conversations:[], selectedCategory:'All', search:'', district:'Chennai', roleView:null };
  let state = { ...seed };
  let pendingPlanId = null;
  // Search and category are temporary discovery controls; don't let a stale
  // filter make products appear missing after the browser is reopened.
  state.search = '';
  state.selectedCategory = 'All';
  state.products = [...(state.products || []), ...defaultProducts.filter((item) => !(state.products || []).some((saved) => saved.id === item.id))];
  const handloomProduct = state.products.find((item) => item.id === 'p5');
  if (handloomProduct) Object.assign(handloomProduct, { name:'Kanchi handloom tote bag', image:'/products/handloom-tote.svg', unit:'1 bag', category:'Handwoven · Kanchipuram', type:'Textiles' });
  // UI state stays in memory. The API owns all durable user and marketplace data.
  const persist = () => {};
  const productList = () => state.products;
  const makerList = () => defaultMakers;
  let toastTimer;
  function toast(message) { const el = $('#toast'); el.textContent = `${message} · UI preview: backend integration is in progress.`; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3800); }
  function avatar(name, color='sage') { return `<span class="seller-avatar ${color}">${escapeHtml((name || 'M').split(/\s+/).slice(0,2).map((part)=>part[0]).join('').toUpperCase())}</span>`; }
  function getMaker(id) { return makerList().find((maker) => maker.id === id) || defaultMakers[0]; }
  function filteredProducts() {
    const query = state.search.trim().toLowerCase();
    return productList().filter((product) => (state.selectedCategory === 'All' || product.type === state.selectedCategory) && (!query || `${product.name} ${product.seller} ${product.category}`.toLowerCase().includes(query)));
  }
  function productCard(product) {
    const maker = getMaker(product.sellerId);
    const media = product.mediaType === 'video' ? `<video src="${escapeHtml(product.image)}" muted playsinline loop autoplay preload="metadata" aria-label="Video of ${escapeHtml(product.name)}"></video><span class="video-indicator">▶</span>` : `<img src="${escapeHtml(product.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80')}" alt="${escapeHtml(product.name)}" loading="lazy">`;
    return `<article class="product-card" data-product="${escapeHtml(product.id)}"><div class="product-photo" data-action="product" data-id="${escapeHtml(product.id)}">${media}<span class="product-tag">${escapeHtml(product.tag || product.category || 'Made nearby')}</span><button class="save-button ${state.saved.includes(product.id)?'saved':''}" data-action="save" data-id="${escapeHtml(product.id)}" aria-label="Save ${escapeHtml(product.name)}">${state.saved.includes(product.id)?'♥':'♡'}</button></div><div class="product-meta">${avatar(maker.name,maker.color)}<span>${escapeHtml(maker.name)}</span><span class="verified" title="Local maker">✳</span></div><h3 class="product-title">${escapeHtml(product.name)}</h3><p class="product-sub">${escapeHtml(product.category || 'Made in Tamil Nadu')} · ★ ${escapeHtml(product.rating || 'New')}</p><div class="product-foot"><span class="price">${money(product.price)}${product.oldPrice?` <del>${money(product.oldPrice)}</del>`:''}</span><span class="unit">${escapeHtml(product.unit || '1 piece')}</span></div></article>`;
  }
  function renderHomeGrid() {
    const products = filteredProducts();
    $('#productGrid').innerHTML = products.length ? products.map(productCard).join('') : `<div class="empty-state product-empty"><span>⌕</span><h2>No local finds just yet.</h2><p>Try another search or category. The good stuff is still out there.</p><button class="button-dark" data-action="clear-filters">Clear filters <span>↗</span></button></div>`;
    renderMakers();
    $$('.category').forEach((button) => button.classList.toggle('active', button.dataset.category === state.selectedCategory));
  }
  function renderMakers() {
    $('#makerList').innerHTML = makerList().slice(0,4).map((maker) => `<div class="maker-row">${avatar(maker.name,maker.color)}<div class="maker-info"><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div><button class="follow-button ${state.following.includes(maker.id)?'following':''}" data-action="follow" data-id="${escapeHtml(maker.id)}">${state.following.includes(maker.id)?'Following':'Follow +'}</button></div>`).join('');
  }
  function plansMarkup() {
    return `<div class="eyebrow plain">GROW AT YOUR OWN PACE</div><h2 id="modalTitle">A little room to grow.</h2><p>Start close to home, then choose the delivery and fulfilment support that fits your next step.</p><div class="plan-grid">${plans.map((plan) => `<article class="plan-card ${plan.id==='citywide'?'featured':''}"><span class="plan-icon">${plan.icon}</span><span class="plan-label">${plan.label}</span><h3>${plan.name}</h3><span class="plan-range">${plan.range}</span><strong>${plan.fee}</strong><p>${plan.detail}</p><div class="plan-cut">${plan.cut}</div><button data-action="choose-plan" data-id="${plan.id}">${state.user?.role==='seller' && state.user.planId===plan.id?'Your current plan':state.user?.role==='seller'?'Choose this plan':'Start with this plan'} ↗</button></article>`).join('')}</div>`;
  }
  function openDistrictPicker() {
    showModal(`<div class="modal-kicker">SHOPPING IN TAMIL NADU</div><h2 id="modalTitle">Choose your district.</h2><p>We’ll use this to bring nearby makers and local delivery options closer to you.</p><label class="district-search"><span>⌕</span><input id="districtSearch" type="search" placeholder="Search all 38 districts" autocomplete="off"></label><div class="district-grid" id="districtGrid">${districts.map((district)=>`<button type="button" class="district-option ${state.district===district?'selected':''}" data-action="select-district" data-id="${escapeHtml(district)}"><span class="district-radio">${state.district===district?'✓':''}</span><span>${escapeHtml(district)}</span>${district==='Chennai'?'<small>Capital</small>':''}</button>`).join('')}</div><p class="district-count" id="districtCount">38 districts in Tamil Nadu</p>`,'district-modal');
    $('#districtSearch').addEventListener('input',(event)=>{
      const query=event.target.value.trim().toLowerCase();let visible=0;
      $$('.district-option').forEach((option)=>{const match=option.dataset.id.toLowerCase().includes(query);option.classList.toggle('hidden',!match);if(match)visible++;});
      $('#districtCount').textContent=query?`${visible} matching district${visible===1?'':'s'}`:'38 districts in Tamil Nadu';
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
  function profilePage() {
    if (!state.user) return `<div class="dash-hero"><div class="eyebrow">YOUR PRODUCT STORE PROFILE</div><h1>Your corner of local.</h1><p>Sign in to see your profile, saved finds, and seller tools.</p><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button><button class="text-button" data-action="auth-signup"> Create an account</button></div>`;
    const user=state.user; const isSeller=user.role==='seller'; const myProducts=state.products.filter((product)=>product.sellerId===user.id);
    if(user.role==='rider')return `<div class="profile-header"><div class="profile-avatar">${escapeHtml((user.name||'R').slice(0,1).toUpperCase())}</div><div><h1>${escapeHtml(user.name)}</h1><p>Delivery partner · ${escapeHtml(user.location||'Tamil Nadu')}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><div class="dash-hero"><div class="eyebrow">DELIVERY PARTNER</div><h1>Your routes are just<br>around the corner.</h1><p>Your delivery area and completed routes at a glance.</p></div><div class="dash-stats"><div class="stat-card"><small>APPLICATION</small><b style="font-size:17px">In progress</b></div><div class="stat-card"><small>AREA</small><b style="font-size:17px">${escapeHtml(user.location||'Tamil Nadu')}</b></div><div class="stat-card"><small>DELIVERIES</small><b>—</b></div></div><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(user.role==='admin')return `<div class="dash-hero"><div class="eyebrow">PRODUCT STORE · OPERATIONS</div><h1>Good morning, ${escapeHtml(user.name)}.</h1><p>Manage local makers, listings, and deliveries from one place.</p></div><div class="dash-stats"><div class="stat-card"><small>PRODUCTS LISTED</small><b>${state.products.length}</b></div><div class="stat-card"><small>LOCAL SELLERS</small><b>${makerList().length}</b></div><div class="stat-card"><small>OPEN CHATS</small><b>${state.conversations.length}</b></div></div><section class="dashboard-section"><div class="dashboard-section-head"><h3>Seller plans</h3><button class="text-link" data-page="plans">Review plans ↗</button></div><p class="faint" style="font-size:10px">Review delivery coverage, fulfilment, and seller plan settings.</p></section><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    return `<div class="profile-header"><div class="profile-avatar">${escapeHtml((user.name||'Y').slice(0,1).toUpperCase())}</div><div><h1>${escapeHtml(isSeller?(user.storeName||user.name):user.name)}</h1><p>${escapeHtml(user.role)} · ${escapeHtml(user.location||'Tamil Nadu')} ${user.email?`· ${escapeHtml(user.email)}`:''}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div>${isSeller?`<div class="dash-stats"><div class="stat-card"><small>PRODUCTS</small><b>${myProducts.length}</b></div><div class="stat-card"><small>FOLLOWERS</small><b>${state.following.filter((id)=>id===user.id).length+24}</b></div><div class="stat-card"><small>SELLER PLAN</small><b style="font-size:16px">${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.name||'Local')}</b></div></div><section class="dashboard-section"><div class="dashboard-section-head"><h3>Your products</h3><button class="text-link" data-action="add-product">+ Add a product</button></div>${myProducts.length?myProducts.map((product)=>`<div class="dash-product"><img src="${escapeHtml(product.image)}" alt=""><div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.unit||'1 piece')} · ${product.active===false?'Draft':'Live'}</small></div><strong>${money(product.price)}</strong></div>`).join(''):`<div class="empty-state" style="margin-top:16px;padding:28px"><span>✳</span><h2>Your first product belongs here.</h2><p>Add a photo, share a little story, and set your price.</p><button class="button-dark" data-action="add-product">Add your first product <span>↗</span></button></div>`}</section><section class="dashboard-section"><div class="dashboard-section-head"><h3>Your seller plan</h3><button class="text-link" data-page="plans">Explore plans ↗</button></div><p class="faint" style="font-size:10px">${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.range||'Up to 5 km')} · ${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.detail||'Self delivery within your neighborhood')}</p></section>`:`<div class="dashboard-section"><div class="dashboard-section-head"><h3>Your saved picks</h3><button class="text-link" data-page="saved">See all ↗</button></div><p class="faint" style="font-size:10px">${state.saved.length} things you’d like to come back to.</p></div><div class="dashboard-section"><div class="dashboard-section-head"><h3>Want to sell with us?</h3><button class="text-link" data-action="auth-seller">Open your store ↗</button></div><p class="faint" style="font-size:10px">Your local shop can meet a whole new neighbourhood.</p></div>`}<section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
  }
  function renderMessages() {
    const chats=state.conversations;
    const list=chats.length?chats.map((chat,index)=>{const maker=getMaker(chat.sellerId);const last=chat.messages.at(-1);return `<div class="conversation-item" data-action="open-chat" data-id="${escapeHtml(chat.sellerId)}">${avatar(maker.name,maker.color)}<div><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(last?.text||'Say hello to this maker')}</small></div></div>`}).join(''):makerList().slice(0,4).map((maker)=>`<div class="conversation-item" data-action="open-chat" data-id="${escapeHtml(maker.id)}">${avatar(maker.name,maker.color)}<div><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div></div>`).join('');
    $('#view-messages').innerHTML=`<div class="message-layout"><div class="conversation-list"><h2>Your messages</h2>${list}</div><div class="chat-pane"><span>↗</span><b>Good things start with hello.</b><small>Choose a maker to ask about a product, an order, or how it’s made.</small></div></div>`;
  }
  function renderPage(page) {
    const titles={home:'Discover',following:'Following',messages:'Messages',profile:'My profile',saved:'Saved picks',plans:'Seller plans',careers:'Deliver with us'};
    $$('.page-view').forEach((section)=>section.classList.add('hidden'));
    const section=$(`#view-${page}`); if(section)section.classList.remove('hidden');
    $('#crumbLabel').textContent=titles[page]||'Discover';
    $$('.nav-link').forEach((link)=>link.classList.toggle('active',link.dataset.page===page));
    $$('.mobile-nav button').forEach((link)=>link.classList.toggle('selected',link.dataset.page===page));
    if(page==='following'){
      const followed=makerList().filter((maker)=>state.following.includes(maker.id));
      section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">YOUR PEOPLE, YOUR FEED</div><h1>Good things from<br>your <em>local circle.</em></h1><p>Follow makers to keep their new finds close.</p></div><span style="font:48px var(--serif);color:#9aa78e">◎</span></div>${followed.length?`<div class="section-heading"><div><div class="eyebrow plain">FRESH FROM YOUR CIRCLE</div><h2>Made by <em>your people.</em></h2></div></div><div class="product-grid">${state.products.filter((product)=>state.following.includes(product.sellerId)).map(productCard).join('')||'<p class="faint">Your makers’ next finds will show up here.</p>'}</div>`:`<div class="empty-state"><span>◎</span><h2>Find your people.</h2><p>Follow the local makers you love. Their newest products will find their way here.</p><button class="button-dark" data-page="home">Meet some makers <span>↗</span></button></div><div style="height:22px"></div><div class="maker-list">${makerList().map((maker)=>`<div class="maker-row">${avatar(maker.name,maker.color)}<div class="maker-info"><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div><button class="follow-button" data-action="follow" data-id="${escapeHtml(maker.id)}">Follow +</button></div>`).join('')}</div>`}`;
    }
    if(page==='messages')renderMessages();
    if(page==='profile'){section.innerHTML=profilePage();if(state.user&&!state.user.emailVerified)section.insertAdjacentHTML('afterbegin','<div class="empty-state" style="margin-bottom:18px;padding:18px"><b>Verify your email</b><p>Check your inbox for a verification link.</p><button class="text-button" data-action="resend-verification">Resend verification email</button></div>');}
    if(page==='saved'){
      const saved=state.products.filter((product)=>state.saved.includes(product.id));
      section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">A LITTLE COLLECTION OF YOUR OWN</div><h1>Good things, <em>kept close.</em></h1><p>All the local finds you’ve saved for later.</p></div><span style="font:48px var(--serif);color:#9aa78e">♡</span></div><div class="product-grid">${saved.length?saved.map(productCard).join(''):'<div class="empty-state product-empty"><span>♡</span><h2>Save a thing you love.</h2><p>Tap the heart on anything that catches your eye. We’ll keep it here for you.</p><button class="button-dark" data-page="home">Browse the store <span>↗</span></button></div>'}</div>`;
    }
    if(page==='plans')section.innerHTML=`<div class="dash-hero"><div class="eyebrow">SELLER PLANS · MADE TO GROW WITH YOU</div><h1>Your shop deserves<br>a bigger window.</h1><p>Start free for your neighbourhood, then add the delivery support that fits your next step.</p></div>${plansMarkup()}`;
    if(page==='careers')section.innerHTML=`<div class="dash-hero"><div class="eyebrow">CAREERS · TAMIL NADU</div><h1>Bring local orders<br>closer to home.</h1><p>Join the team delivering orders from neighbourhood makers to their customers.</p></div><div class="career-cards"><article class="career-card"><span>↗</span><h3>Bike delivery partner</h3><p>Deliver local orders on flexible routes across your district.</p><button data-action="career-rider">Apply as a rider ↗</button></article><article class="career-card"><span>✳</span><h3>Packaging associate</h3><p>Prepare city orders for careful pickup and delivery.</p><button data-action="career-packing">Apply for packaging ↗</button></article></div>`;
  }
  function showModal(content, className='') { $('#modalBody').innerHTML=`<div class="preview-notice"><b>UI preview</b><span>Backend integration is in progress.</span></div>${content}`; $('#modalBackdrop').classList.remove('hidden'); $('.modal').className=`modal ${className}`; }
  function closeModal() { $('#modalBackdrop').classList.add('hidden'); }
  function authModal(mode='login', presetRole='buyer') {
    const signup=mode==='signup';
    showModal(`<div class="modal-kicker">${signup?'CREATE ACCOUNT':'MAKELIFEEASY PRODUCT STORE'}</div><h2 id="modalTitle">${signup?'Create your account':'Sign in'}</h2><div class="auth-switch"><button class="${!signup?'selected':''}" data-action="auth-mode" data-mode="login">Sign in</button><button class="${signup?'selected':''}" data-action="auth-mode" data-mode="signup">Create account</button></div><form class="modal-form" id="authForm" data-mode="${mode}">${signup?`<div class="role-picker"><button type="button" class="role-option ${presetRole==='buyer'?'selected':''}" data-role="buyer">Shopper</button><button type="button" class="role-option ${presetRole==='seller'?'selected':''}" data-role="seller">Seller</button><button type="button" class="role-option ${presetRole==='rider'?'selected':''}" data-role="rider">Rider</button></div><input type="hidden" name="role" value="${escapeHtml(presetRole)}"><div class="field"><label for="authName">Your name</label><input id="authName" name="name" autocomplete="name" placeholder="Full name" required minlength="2"></div>${presetRole==='seller'?'<div class="field"><label for="storeName">Store name</label><input id="storeName" name="storeName" placeholder="Store name" required></div>':''}<div class="field"><label for="authLocation">${presetRole==='seller'?'Your city':'Your district'}</label><input id="authLocation" name="location" placeholder="Chennai"></div>`:''}<div class="field"><label for="authEmail">Email address</label><input id="authEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div><div class="field"><label for="authPassword">Password</label><input id="authPassword" name="password" type="password" autocomplete="${signup?'new-password':'current-password'}" placeholder="${signup?'At least 12 characters':'Password'}" required ${signup?'minlength="12"':''}></div><button class="button-dark form-button" type="submit">${signup?'Create account':'Sign in'} <span>↗</span></button>${signup?'':'<button type="button" class="text-button" data-action="forgot-password">Forgot your password?</button>'}</form>`);
  }
  function forgotPasswordModal() {
    showModal(`<div class="modal-kicker">ACCOUNT RECOVERY</div><h2 id="modalTitle">Reset your password.</h2><p>We’ll send instructions if an account matches that email.</p><form class="modal-form" id="passwordResetRequestForm"><div class="field"><label for="resetEmail">Email address</label><input id="resetEmail" name="email" type="email" autocomplete="email" required></div><button class="button-dark form-button" type="submit">Send instructions <span>↗</span></button></form>`);
  }
  function passwordResetModal(token) {
    showModal(`<div class="modal-kicker">ACCOUNT RECOVERY</div><h2 id="modalTitle">Choose a new password.</h2><p>Use at least 12 characters. This link can only be used once.</p><form class="modal-form" id="passwordResetConfirmForm" data-token="${escapeHtml(token)}"><div class="field"><label for="newPassword">New password</label><input id="newPassword" name="new_password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></div><button class="button-dark form-button" type="submit">Update password <span>↗</span></button></form>`);
  }
  function updateSignupRole(role) {
    const form=$('#authForm'); if(!form)return; form.querySelector('[name=role]').value=role;
    $$('.role-option',form).forEach((button)=>button.classList.toggle('selected',button.dataset.role===role));
    const storeField=$('#storeName')?.closest('.field');
    if(role==='seller'&&!storeField){const name=$('#authName')?.closest('.field');name.insertAdjacentHTML('afterend','<div class="field"><label for="storeName">Store name</label><input id="storeName" name="storeName" placeholder="Your lovely little shop" required></div>');}
    if(role!=='seller'&&storeField)storeField.remove();
  }
  function findPlan(id) { return plans.find((plan)=>plan.id===id); }
  function selectPlan(id) {
    const plan=findPlan(id); if(!plan)return;
    if(!state.user){pendingPlanId=plan.id;closeModal();authModal('signup','seller');toast(`Create a seller account to start with ${plan.name}.`);return;}
    if(state.user.role!=='seller'){toast('Seller tools are for seller accounts.');return;}
    state.user.planId=plan.id;persist();closeModal();renderPage('profile');toast(`${plan.name} plan selected.`);
  }
  async function apiRequest(path, options={}, {silent=false}={}) {
    if(!API_BASE_URL) return null;
    try {
      const method=(options.method||'GET').toUpperCase();
      const headers={'content-type':'application/json',...(options.headers||{})};
      if(csrfToken&&!['GET','HEAD','OPTIONS'].includes(method))headers['X-CSRF-Token']=csrfToken;
      const response=await fetch(`${API_BASE_URL.replace(/\/$/,'')}${path}`,{...options,method,credentials:'include',headers});
      const data=await response.json().catch(()=>({}));
      if(data.csrf_token)csrfToken=data.csrf_token;
      if(!response.ok)throw new Error(data.error?.message||data.message||'The API could not complete that request.');
      return data;
    } catch(error){if(!silent)toast(error.message||'Please try again in a moment.');return null;}
  }
  function adaptApiUser(user) {
    const membership=user?.seller_memberships?.[0];
    return user?{id:user.id,name:user.display_name,email:user.email,role:user.account_type,emailVerified:user.email_verified===true,storeName:membership?.seller_name||'',sellerId:membership?.seller_id||null,sellerStatus:membership?.seller_status||null,bio:membership?.bio||user.bio||'',location:membership?.location||user.shopping_district_name||'Chennai'}:null;
  }
  function adaptApiProduct(item) {
    const typeByCode={food:'Food',textiles:'Textiles',home:'Home',fresh:'Fresh',bike:'Bike',beauty:'Beauty','wall-art':'Wall art','fan-art':'Fan art'};
    return {id:item.id,sellerId:item.seller.id,seller:item.seller.display_name,name:item.name,price:item.variant.price_paise/100,oldPrice:item.variant.compare_at_price_paise?item.variant.compare_at_price_paise/100:null,unit:item.variant.unit_label,type:typeByCode[item.category.code]||'All',category:item.category.name,image:item.media_url||'',mediaType:item.media_type,description:item.description,rating:'New',likes:0};
  }
  async function processAccountLink() {
    if(!API_BASE_URL)return;
    const url=new URL(window.location.href);const linkParams=new URLSearchParams(url.hash.slice(1));const verifyToken=linkParams.get('verify_token');const resetToken=linkParams.get('reset_token');
    if(verifyToken){url.hash='';window.history.replaceState({},'',url);const result=await apiRequest('/auth/verify-email',{method:'POST',body:JSON.stringify({token:verifyToken})});if(result?.email_verified){if(state.user)state.user.emailVerified=true;persist();renderPage('profile');toast('Your email is verified.');}return;}
    if(resetToken){url.hash='';window.history.replaceState({},'',url);passwordResetModal(resetToken);}
  }
  async function bootstrapApi() {
    if(!API_BASE_URL)return;
    const session=await apiRequest('/auth/me',{}, {silent:true});
    if(session?.user){state.user=adaptApiUser(session.user);syncUser();}
    const catalog=await apiRequest('/products?limit=100',{}, {silent:true});
    if(catalog?.items?.length){state.products=catalog.items.map(adaptApiProduct);renderHomeGrid();}
    if(state.user?.location&&districts.includes(state.user.location)){state.district=state.user.location;syncLocation();}
  }
  async function submitAuth(form) {
    const values=Object.fromEntries(new FormData(form)); const signup=form.dataset.mode==='signup';
    if(signup&&values.password.length<12){toast('Use a password with at least 12 characters.');return;}
    if(!API_BASE_URL){toast('Connect the backend API to enable sign in and account creation.');return;}
    const apiUser=await apiRequest(signup?'/auth/signup':'/auth/login',{method:'POST',body:JSON.stringify(values)});
    if(!apiUser)return;
    state.user=adaptApiUser(apiUser.user||apiUser);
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
    csrfToken=null;state.user=null;persist();syncUser();renderPage('profile');toast('You’re signed out.');
  }
  function syncLocation() {
    const label=`${state.district}, Tamil Nadu`;
    $('#locationName').textContent=label;$('#topLocationName').textContent=label;
    $('#locationSwitch').setAttribute('aria-label',`Shopping in ${label}. Choose another district.`);
  }
  function toggleFollow(id) { if(!state.user){authModal('login');return;}state.following=state.following.includes(id)?state.following.filter((item)=>item!==id):[...state.following,id];persist();renderHomeGrid();renderPage(document.querySelector('.page-view:not(.hidden)')?.id.replace('view-','')||'home');toast(state.following.includes(id)?'You’re following this maker.':'Removed from your following list.'); }
  function toggleSaved(id) { state.saved=state.saved.includes(id)?state.saved.filter((item)=>item!==id):[...state.saved,id];persist();renderHomeGrid();toast(state.saved.includes(id)?'Saved for later.':'Removed from your saved picks.'); }
  function productDetails(id) {
    const product=state.products.find((item)=>item.id===id);if(!product)return;const maker=getMaker(product.sellerId);
    const media=product.mediaType==='video'?`<video src="${escapeHtml(product.image)}" controls playsinline style="width:100%;height:215px;object-fit:cover;border-radius:5px"></video>`:`<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" style="width:100%;height:215px;object-fit:cover;border-radius:5px">`;
    showModal(`<div class="modal-kicker">${escapeHtml(maker.place||'TAMIL NADU')} · LOCAL MAKER</div><h2 id="modalTitle">${escapeHtml(product.name)}</h2><p>From <b>${escapeHtml(maker.name)}</b> · ${escapeHtml(product.category||'Made close to home')}</p>${media}<div style="display:flex;align-items:center;justify-content:space-between;margin:13px 0"><span class="price" style="font-size:16px">${money(product.price)} <span class="unit">/ ${escapeHtml(product.unit||'1 piece')}</span></span><span class="faint" style="font-size:9px">★ ${escapeHtml(product.rating||'New')} · Made with care</span></div><p>${escapeHtml(product.description||maker.note||'Thoughtfully made by a local seller in Tamil Nadu.')}</p><div style="display:flex;gap:9px"><button class="button-dark" style="flex:1" data-action="add-cart" data-id="${escapeHtml(id)}">Add to bag <span>＋</span></button><button class="follow-button" style="padding:10px 13px;font-size:9px" data-action="message-maker" data-id="${escapeHtml(maker.id)}">Message maker ↗</button></div>`);
  }
  function addCart(id) { const item=state.products.find((product)=>product.id===id);if(!item)return;state.cart.push(id);persist();$('#cartCount').textContent=state.cart.length;closeModal();toast(`${item.name} added to your bag.`); }
  function openChat(sellerId) {
    if(API_BASE_URL){toast('Messaging is a preview and is not connected to the API yet.');return;}
    if(!state.user){authModal('login');return;}
    const maker=getMaker(sellerId);let conversation=state.conversations.find((item)=>item.sellerId===sellerId);if(!conversation){conversation={sellerId,messages:[]};state.conversations.push(conversation);persist();}
    showModal(`<div class="modal-kicker">A NOTE TO ${escapeHtml(maker.name.toUpperCase())}</div><h2 id="modalTitle">Say hello.</h2><p>Ask about a product, how it’s made, or what’s coming next.</p><div class="chat-history" style="height:140px;overflow:auto;border:1px solid #eee;padding:9px;border-radius:4px">${conversation.messages.length?conversation.messages.map((message)=>`<p style="background:#f1f3ed;border-radius:5px;padding:8px;font-size:10px">${escapeHtml(message.text)}</p>`).join(''):`<p class="faint">Your conversation with ${escapeHtml(maker.name)} starts here.</p>`}</div><form class="modal-form" id="messageForm" data-id="${escapeHtml(sellerId)}"><div class="field"><label for="messageText">Your message</label><textarea id="messageText" name="text" required maxlength="1000" placeholder="Hi! I’d love to know more about..."></textarea></div><button class="button-dark form-button">Send message <span>↗</span></button></form>`);
  }
  function addProductModal() {
    if(!state.user){authModal('signup','seller');return;}if(state.user.role!=='seller'){toast('Create a seller account to add products.');authModal('signup','seller');return;}
    showModal(`<div class="modal-kicker">A NEW LOCAL FIND</div><h2 id="modalTitle">Put your good thing out there.</h2><p>Share a product with the people who’ll love it.</p><form class="modal-form" id="productForm"><div class="field"><label>Product name</label><input name="name" required maxlength="120" placeholder="What do you make?"></div><div class="field-row"><div class="field"><label>Price (₹)</label><input name="price" type="number" min="1" required placeholder="850"></div><div class="field"><label>Unit / size</label><input name="unit" placeholder="1 piece"></div></div><div class="field"><label>Category</label><select name="type"><option value="Food">Food & pantry</option><option value="Textiles">Wear & weave</option><option value="Home">Home & living</option><option value="Fresh">Fresh picks</option><option value="Bike">Bike parts & accessories</option><option value="Beauty">Beauty & essentials</option><option value="Wall art">Wall stickers & decor</option><option value="Fan art">Tamil cinema fan art</option><option value="Other">Other local finds</option></select></div><div class="field-row"><div class="field"><label>Post format</label><select name="mediaType"><option value="image">Product photo</option><option value="video">Product video</option></select></div><div class="field"><label>Photo or video URL</label><input name="image" type="url" placeholder="https://..." required></div></div><div class="field"><label>A little story (optional)</label><textarea name="description" maxlength="1200" placeholder="What makes this one special?"></textarea></div><button class="button-dark form-button">Share this product <span>↗</span></button></form>`);
  }
  async function submitProduct(form) {
    const values=Object.fromEntries(new FormData(form));const user=state.user;
    if(String(values.name||'').trim().length<2){toast('Product names need at least 2 characters.');return;}
    if(API_BASE_URL){try{if(new URL(values.image).protocol!=='https:')throw new Error();}catch{toast('Use a valid HTTPS photo or video URL.');return;}}
    const categoryPrefix={Food:'Small batch',Textiles:'Handmade',Fresh:'Fresh today',Bike:'Ride-ready',Beauty:'Beauty essentials','Wall art':'Creative wall art','Fan art':'Tamil cinema fan art'};
    if(API_BASE_URL&&user.sellerStatus!=='active'){toast('Your seller application must be approved before publishing products.');return;}
    let product={id:`product-${randomId()}`,sellerId:user.id,seller:user.storeName||user.name,name:String(values.name).trim(),price:Number(values.price),unit:String(values.unit||'1 piece'),type:values.type,mediaType:values.mediaType,category:`${categoryPrefix[values.type]||'Made by hand'} · ${user.location||'Tamil Nadu'}`,image:values.image,description:String(values.description||''),createdAt:new Date().toISOString(),rating:'New'};
    if(API_BASE_URL){
      const categoryCode={'Wall art':'wall-art','Fan art':'fan-art'}[values.type]||String(values.type).toLowerCase();
      const result=await apiRequest('/seller/products',{method:'POST',body:JSON.stringify({name:product.name,description:product.description,category_code:categoryCode,price_paise:Math.round(Number(values.price)*100),unit_label:product.unit,available_quantity:1,media_url:values.image,media_type:values.mediaType})});
      if(!result)return;
      product=adaptApiProduct(result);
    }
    state.products.unshift(product);persist();closeModal();renderPage('profile');toast('Your product is now on your storefront.');
  }
  function editProfileModal() {
    if(!state.user)return;const user=state.user;
    showModal(`<div class="modal-kicker">YOUR PRODUCT STORE PROFILE</div><h2 id="modalTitle">Make it yours.</h2><p>Help shoppers get to know the person behind the products.</p><form class="modal-form" id="profileForm">${user.role==='seller'?`<div class="field"><label>Store name</label><input name="storeName" value="${escapeHtml(user.storeName||'')}" required></div>`:''}<div class="field"><label>City / district</label><input name="location" value="${escapeHtml(user.location||'Tamil Nadu')}"></div><div class="field"><label>About you</label><textarea name="bio" maxlength="240" placeholder="A little about what you make">${escapeHtml(user.bio||'')}</textarea></div><button class="button-dark form-button">Save profile <span>↗</span></button></form>`);
  }
  function handleClick(event) {
    const button=event.target.closest('button,[data-action],[data-page]');if(!button)return;
    if(button.dataset.page){event.preventDefault();const page=button.dataset.page;renderPage(page);window.scrollTo({top:0,behavior:'smooth'});return;}
    const action=button.dataset.action;const id=button.dataset.id;
    if(action==='save'){event.stopPropagation();toggleSaved(id);} else if(action==='follow')toggleFollow(id);
    else if(action==='product')productDetails(id);
    else if(action==='auth-login')authModal('login'); else if(action==='auth-signup')authModal('signup'); else if(action==='auth-seller')authModal('signup','seller'); else if(action==='auth-mode')authModal(button.dataset.mode,$('#authForm')?.querySelector('[name=role]')?.value||'buyer'); else if(action==='forgot-password')forgotPasswordModal(); else if(action==='resend-verification'){apiRequest('/auth/verify-email/resend',{method:'POST',body:'{}'}).then((result)=>{if(result)toast(result.message);});}
    else if(action==='choose-plan')selectPlan(id);else if(action==='select-district')updateDistrict(id);else if(action==='add-product')addProductModal();else if(action==='add-cart')addCart(id);else if(action==='message-maker')openChat(id);else if(action==='open-chat')openChat(id);else if(action==='edit-profile')editProfileModal();
    else if(action==='logout')logout();
    else if(action==='career-rider'||action==='career-packing'){if(!state.user){authModal('signup','rider');return;}showModal(`<div class="modal-kicker">DELIVERY WITH MAKELIFEEASY</div><h2 id="modalTitle">Thanks for raising your hand.</h2><p>Our delivery team will share more about getting started soon.</p><button class="button-dark" data-action="close-modal">Got it <span>↗</span></button>`);}
    else if(action==='checkout')showModal(`<div class="modal-kicker">MANUAL UPI PAYMENT</div><h2 id="modalTitle">Pay by UPI</h2><p>Payment gateway is disabled for now. You can scan this personal UPI QR with any UPI app.</p><img class="upi-qr-image" src="payment/upi-qr.jpeg" alt="Aravindh Raam's personal UPI payment QR code"><p><strong>Important:</strong> This pilot does not create orders or reserve products. Do not pay until the seller confirms availability and the exact amount. Payments are manual and are not verified by this website.</p><button class="button-dark" data-action="close-modal">Close <span>↗</span></button>`);
    else if(action==='clear-filters'){state.search='';state.selectedCategory='All';$('#searchInput').value='';renderHomeGrid();}
    else if(action==='close-modal')closeModal();
  }
  document.addEventListener('click',handleClick);
  document.addEventListener('click',(event)=>{const card=event.target.closest('.product-card');if(card&&!event.target.closest('button'))productDetails(card.dataset.product);});
  document.addEventListener('click',(event)=>{const role=event.target.closest('.role-option');if(role)updateSignupRole(role.dataset.role);});
  document.addEventListener('submit',async (event)=>{
    event.preventDefault();const form=event.target;
    if(form.id==='authForm')await submitAuth(form);
    else if(form.id==='passwordResetRequestForm'){const result=await apiRequest('/auth/password-reset/request',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(result){closeModal();toast(result.message);}}
    else if(form.id==='passwordResetConfirmForm'){const result=await apiRequest('/auth/password-reset/confirm',{method:'POST',body:JSON.stringify({token:form.dataset.token,new_password:new FormData(form).get('new_password')})});if(result){csrfToken=null;state.user=null;persist();syncUser();renderPage('profile');closeModal();toast(result.message);authModal('login');}}
    else if(form.id==='productForm')await submitProduct(form);
    else if(form.id==='messageForm'){
      if(API_BASE_URL){toast('Messaging is a preview and is not connected to the API yet.');return;}const sellerId=form.dataset.id;const text=String(new FormData(form).get('text')||'').trim();if(!text)return;let chat=state.conversations.find((item)=>item.sellerId===sellerId);if(!chat){chat={sellerId,messages:[]};state.conversations.push(chat);}chat.messages.push({text,from:state.user.id,at:new Date().toISOString()});persist();openChat(sellerId);toast('Message sent.');
    } else if(form.id==='profileForm'){
      const values=Object.fromEntries(new FormData(form));
      if(API_BASE_URL){const route=state.user.role==='seller'?'/seller/me':'/users/me';const result=await apiRequest(route,{method:'PATCH',body:JSON.stringify(values)});if(!result)return;if(state.user.role==='seller'){state.user={...state.user,storeName:result.display_name,bio:result.bio,location:values.location||state.user.location};}else{state.user=adaptApiUser(result.user||result);}}
      else state.user={...state.user,...values};
      persist();syncUser();closeModal();renderPage('profile');toast('Your profile is updated.');
    }
  });
  $('#modalClose').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',(event)=>{if(event.target.id==='modalBackdrop')closeModal();});
  document.addEventListener('error',(event)=>{
    const image=event.target;
    if(image instanceof HTMLImageElement&&image.closest('.product-photo, .modal')&&!image.classList.contains('upi-qr-image')&&!image.dataset.fallback){
      image.dataset.fallback='true';
      image.src='https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85';
    }
  },true);
  $$('.nav-link,[data-page]').forEach((button)=>button.addEventListener('click',()=>{if(button.dataset.page)renderPage(button.dataset.page);}));
  $$('.category').forEach((button)=>button.addEventListener('click',()=>{state.selectedCategory=button.dataset.category;renderHomeGrid();}));
  $('#searchInput').addEventListener('input',(event)=>{state.search=event.target.value;renderHomeGrid();});
  $('#sellerCta').addEventListener('click',()=>state.user?.role==='seller'?renderPage('profile'):authModal('signup','seller'));
  $('#locationSwitch').addEventListener('click',openDistrictPicker);$('#topLocation').addEventListener('click',openDistrictPicker);
  $('#accountButton').addEventListener('click',()=>state.user?renderPage('profile'):authModal('login'));
  $('#topMessages').addEventListener('click',()=>{renderPage('messages');});
  $('#cartButton').addEventListener('click',()=>showModal(`<div class="modal-kicker">YOUR PRODUCT STORE BAG</div><h2 id="modalTitle">A bag full of local.</h2>${state.cart.length?`<div>${state.cart.map((id)=>state.products.find((product)=>product.id===id)).filter(Boolean).map((product)=>`<div class="dash-product"><img src="${escapeHtml(product.image)}" alt=""><div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.seller)}</small></div><strong>${money(product.price)}</strong></div>`).join('')}</div><button class="button-dark form-button" data-action="checkout">View manual UPI payment <span>↗</span></button><p>Payment gateway is disabled for now. This pilot does not place orders or reserve items.</p>`:'<div class="empty-state"><span>♧</span><h2>There’s room for something good.</h2><p>Add a local find to your bag and it’ll show up here.</p><button class="button-dark" data-action="close-modal">Keep looking <span>↗</span></button></div>'}`));
  $('#exploreButton').addEventListener('click',()=>$('#productGrid').scrollIntoView({behavior:'smooth',block:'start'}));
  $('#viewAll').addEventListener('click',()=>{state.selectedCategory='All';state.search='';$('#searchInput').value='';renderHomeGrid();$('#productGrid').scrollIntoView({behavior:'smooth'});});
  $('#allMakers').addEventListener('click',()=>renderPage('following'));
  document.addEventListener('keydown',(event)=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();$('#searchInput').focus();}if(event.key==='Escape')closeModal();});
  $('#cartCount').textContent=state.cart.length;syncUser();syncLocation();renderHomeGrid();renderPage('home');bootstrapApi();processAccountLink();
})();
