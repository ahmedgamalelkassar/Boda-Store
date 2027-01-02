/* =========================================================
   1. Helpers & Storage
   ========================================================= */
const $ = (s) => document.querySelector(s);

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem('sq_' + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const saveState = () => {
  try {
    localStorage.setItem('sq_p', JSON.stringify(state.products));
    localStorage.setItem('sq_c', JSON.stringify(state.cart));
    localStorage.setItem('sq_o', JSON.stringify(state.orders));
    localStorage.setItem('sq_form', JSON.stringify(state.checkoutForm));
    localStorage.setItem('sq_theme', state.theme);
  } catch {
    /* ignore storage quota errors */
  }
};

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const T = (k, vars) => I18N.t(k, vars);
const money = (n) => I18N.money(n);
const pTitle = (p) => (p ? I18N.pickText(p.title_i18n, p.t) : '');
const pDesc = (p) => (p ? I18N.pickText(p.desc_i18n, p.d) : '');
const cleanI18n = (o) => {
  const out = {};
  Object.keys(o || {}).forEach((l) => {
    const v = String(o[l] || '').trim();
    if (v) out[l] = v;
  });
  return out;
};

const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');

const normalizeDigits = (s) =>
  String(s ?? '')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[\s-]/g, '');

/* =========================================================
   2. Seed Data & Application State
   ========================================================= */
const SHIPPING_FEE = 60;

/* محافظات مصر: الكود ثابت في الكود والداتابيز، والاسم بيتغيّر مع اللغة */
const GOVS = [
  { code: 'cairo', ar: 'القاهرة', en: 'Cairo' },
  { code: 'giza', ar: 'الجيزة', en: 'Giza' },
  { code: 'alexandria', ar: 'الإسكندرية', en: 'Alexandria' },
  { code: 'dakahlia', ar: 'الدقهلية', en: 'Dakahlia' },
  { code: 'redsea', ar: 'البحر الأحمر', en: 'Red Sea' },
  { code: 'beheira', ar: 'البحيرة', en: 'Beheira' },
  { code: 'fayoum', ar: 'الفيوم', en: 'Fayoum' },
  { code: 'gharbia', ar: 'الغربية', en: 'Gharbia' },
  { code: 'ismailia', ar: 'الإسماعيلية', en: 'Ismailia' },
  { code: 'menofia', ar: 'المنوفية', en: 'Menofia' },
  { code: 'minya', ar: 'المنيا', en: 'Minya' },
  { code: 'qalyubia', ar: 'القليوبية', en: 'Qalyubia' },
  { code: 'newvalley', ar: 'الوادي الجديد', en: 'New Valley' },
  { code: 'suez', ar: 'السويس', en: 'Suez' },
  { code: 'aswan', ar: 'أسوان', en: 'Aswan' },
  { code: 'assiut', ar: 'أسيوط', en: 'Assiut' },
  { code: 'benisuef', ar: 'بني سويف', en: 'Beni Suef' },
  { code: 'portsaid', ar: 'بورسعيد', en: 'Port Said' },
  { code: 'damietta', ar: 'دمياط', en: 'Damietta' },
  { code: 'sharkia', ar: 'الشرقية', en: 'Sharkia' },
  { code: 'southsinai', ar: 'جنوب سيناء', en: 'South Sinai' },
  { code: 'kafrelsheikh', ar: 'كفر الشيخ', en: 'Kafr El Sheikh' },
  { code: 'matrouh', ar: 'مطروح', en: 'Matrouh' },
  { code: 'luxor', ar: 'الأقصر', en: 'Luxor' },
  { code: 'qena', ar: 'قنا', en: 'Qena' },
  { code: 'northsinai', ar: 'شمال سيناء', en: 'North Sinai' },
  { code: 'sohag', ar: 'سوهاج', en: 'Sohag' }
];
const govName = (code) => {
  const g = GOVS.find((x) => x.code === code);
  if (!g) return '';
  return I18N.lang === 'en' ? g.en : g.ar;
};
/* الطلبات القديمة كانت بتتخزن بالاسم العربي، والجديدة بالكود — الدالة دي بتغطي الحالتين */
const govLabelFor = (value) => {
  if (!value) return '';
  const g = GOVS.find((x) => x.code === value);
  return g ? (I18N.lang === 'en' ? g.en : g.ar) : value;
};

const seedProducts = [];

const state = {
  products: [],
  usingSeed: true,
  cart: load('c', {}),
  orders: load('o', []),
  checkoutForm: load('form', { nm: '', ph: '', ad: '', gv: '' }),
  theme: localStorage.getItem('sq_theme') || 'light',
  view: 'home',
  cat: 'all',
  sort: '',
  draftLang: 'ar',
  selectedId: null,
  session: null,
  customer: null,
  customerOrders: [],
  authStage: 'signin',
  pendingEmail: '',
  ownerFlag: false,
  shipRates: null,
  popId: null,
  sellerOrders: [],
  sellerErr: '',
  incoming: null,
  sellerTab: 'orders',
  selectedOrderId: null,
  lastOrder: null,
  draft: { title_i18n: {}, desc_i18n: {}, price: '', size: '', cod: '', file: null, preview: '' }
};

const findProduct = (id) => state.products.find((p) => String(p.id) === String(id));

const productImage = (p) => {
  const defaults = {
    1:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
    2:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85',
    3:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
    4:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85',
    5:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    6:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
    7:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85',
    8:'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=85',
    9:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85',
    10:'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=85'
  };
  const image = p.image || defaults[p.id];
  return image ? `<img src="${esc(image)}" alt="${esc(pTitle(p))}" loading="lazy" onerror="this.style.display='none';this.parentElement.classList.add('image-fallback')">` : `<span class="product-emoji" aria-hidden="true">${esc(p.e || '✧')}</span>`;
};

/* =========================================================
   2b. Supabase: الإعدادات، الدخول، المنتجات، الأوردرات
   ========================================================= */
const CFG = window.SITE_CONFIG || {};
const SB = {
  url: String(CFG.SUPABASE_URL || '').replace(/\/$/, ''),
  key: CFG.SUPABASE_ANON_KEY || '',
  bucket: CFG.STORAGE_BUCKET || 'product-images',
  whatsapp: String(CFG.WHATSAPP_NUMBER || '').replace(/[^\d]/g, '')
};

const sbReady = () => Boolean(SB.url && SB.key);
/* صاحب المتجر بيتحدد من الداتابيز (public.is_owner)، مش من مقارنة إيميلات في الكود */
const isOwner = () => Boolean(state.ownerFlag);
const refreshOwnerFlag = async () => {
  const token = ownerToken();
  if (!token || !sbReady()) {
    state.ownerFlag = false;
    return false;
  }
  try {
    const res = await sbCall('/rest/v1/rpc/is_owner', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      body: '{}'
    });
    state.ownerFlag = res === true;
  } catch (e) {
    state.ownerFlag = false;
  }
  return state.ownerFlag;
};
/* صاحب المتجر بيسجّل دخوله بنفس شاشة الإيميل والباسورد — التوكن بيجي من جلسة العميل */
const ownerToken = () =>
  (state.session && state.session.access) || (state.customer && state.customer.access) || '';

const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem('sq_sb') || 'null');
  } catch {
    return null;
  }
};
const writeSession = (s) => {
  try {
    s ? localStorage.setItem('sq_sb', JSON.stringify(s)) : localStorage.removeItem('sq_sb');
  } catch {
    /* ignore */
  }
};

const sbCall = async (path, opts = {}) => {
  const doFetch = () =>
    fetch(SB.url + path, {
      ...opts,
      headers: { apikey: SB.key, 'Content-Type': 'application/json', ...(opts.headers || {}) }
    });
  let res = await doFetch();
  /* توكن منتهي؟ بنجدده مرة واحدة ونعيد الطلب بدل ما نفشل */
  if (res.status === 401) {
    const fresh = await ensureFreshAuth();
    if (fresh) {
      opts = { ...opts, headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + fresh } };
      res = await doFetch();
    }
  }
  const raw = await res.text();
  let data = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }
  if (!res.ok) {
    throw new Error((data && (data.message || data.error_description || data.msg || data.error)) || 'HTTP ' + res.status);
  }
  return data;
};

const signIn = async (email, password) => {
  const data = await sbCall('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  const session = {
    email: (data.user && data.user.email) || email,
    uid: data.user && data.user.id,
    access: data.access_token,
    refresh: data.refresh_token,
    exp: Date.now() + (data.expires_in || 3600) * 1000
  };
  state.session = session;
  writeSession(session);
  return session;
};

const signOut = () => {
  state.session = null;
  writeSession(null);
  state.view = 'home';
  state.sellerOrders = [];
  render();
  showToast(T('auth.signedOut'));
};

const markDb = (status) => {
  try {
    document.documentElement.setAttribute('data-db', status);
  } catch (e) {}
};

const showStoreWarning = (msg) => {
  if (document.getElementById('store-warning')) return;
  const el = document.createElement('div');
  el.id = 'store-warning';
  el.className = 'store-warning';
  el.setAttribute('role', 'alert');
  el.textContent = msg;
  const main = document.getElementById('app');
  if (main && main.parentNode) main.parentNode.insertBefore(el, main);
  else document.body.insertBefore(el, document.body.firstChild);
};

const loadProducts = async () => {
  if (!sbReady()) {
    markDb('noconfig');
    return;
  }
  try {
    const rows = await sbCall('/rest/v1/products?select=*&order=created_at.desc', {
      headers: { Authorization: 'Bearer ' + SB.key }
    });
    if (!Array.isArray(rows)) {
      markDb('badresponse');
      return;
    }
    if (rows.length) {
      /* فيه منتجات حقيقية → نعرض منتجات الداتابيز بس */
      state.products = rows.map((r) => ({
        id: r.id,
        t: r.title,
        price: Number(r.price) || 0,
        d: r.description || '',
        size: r.size || '',
        image: r.image_url || '',
        title_i18n: r.title_i18n || {},
        desc_i18n: r.desc_i18n || {},
        cod: r.cod_note || '',
        e: '✧'
      }));
      state.usingSeed = false;
    } else {
      /* مفيش ولا منتج حقيقي → نعرض الداتا التجريبية عشان الموقع مش يبقى فاضي */
      state.products = [];
      state.usingSeed = true;
    }
    markDb(rows.length ? 'live' : 'empty');
  } catch (err) {
    markDb('error');
    console.error('[Boda Store] فشل الاتصال بقاعدة البيانات:', err && err.message ? err.message : err);
    showStoreWarning(T('db.error'));
  }
};

const uploadImage = async (file) => {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
  const res = await fetch(SB.url + '/storage/v1/object/' + SB.bucket + '/' + path, {
    method: 'POST',
    headers: {
      apikey: SB.key,
      Authorization: 'Bearer ' + ownerToken(),
      'Content-Type': file.type || 'image/jpeg',
      'x-upsert': 'true'
    },
    body: file
  });
  if (!res.ok) throw new Error('فشل رفع الصورة');
  return SB.url + '/storage/v1/object/public/' + SB.bucket + '/' + path;
};

const saveProduct = async (draft) => {
  if (!isOwner()) throw new Error('الدخول مش بحساب صاحب المتجر');
  let imageUrl = draft.image || '';
  if (draft.file) imageUrl = await uploadImage(draft.file);
  await sbCall('/rest/v1/products', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + ownerToken(), Prefer: 'return=minimal' },
    body: JSON.stringify({
      title: draft.title_i18n.ar || Object.values(draft.title_i18n)[0] || '',
      price: Number(draft.price),
      description: draft.desc_i18n.ar || Object.values(draft.desc_i18n)[0] || '',
      size: draft.size,
      image_url: imageUrl,
      title_i18n: cleanI18n(draft.title_i18n),
      desc_i18n: cleanI18n(draft.desc_i18n),
      cod_note: String(draft.cod || '').trim()
    })
  });
};

const loadSellerOrders = async () => {
  try {
    const rows = await sbCall('/rest/v1/orders?select=*&order=created_at.desc', {
      headers: { Authorization: 'Bearer ' + ownerToken() }
    });
    state.sellerOrders = Array.isArray(rows) ? rows : [];
    state.sellerErr = '';
  } catch (e) {
    /* لازم تبان: قايمة فاضية بسبب خطأ مش معناها إن مفيش طلبات */
    state.sellerErr = (e && e.message) || 'load_failed';
    throw e;
  }
};

const orderRef = () => {
  try {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase();
    const b = crypto.getRandomValues(new Uint8Array(6));
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  } catch (e) {
    return String(Date.now()).slice(-12);
  }
};

/* الطلب بيتحسب على السيرفر: العميل بيبعت المنتج والكمية بس، والسعر والإجمالي بيتحسبوا في الداتابيز */
const placeOrder = async (payload) => {
  /* لو الجلسة منتهية ومش قادرة تتجدد، الطلب بيتحفظ كزائر — مش بنضيّع طلب عميل */
  const token = (await ensureFreshAuth()) || '';
  try {
    const res = await sbCall('/rest/v1/rpc/place_order', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + (token || SB.key) },
      body: JSON.stringify(payload)
    });
    return res && res.public_ref ? res : null;
  } catch (err) {
    console.error('[Boda Store] فشل حفظ الطلب:', err && err.message ? err.message : err);
    return null;
  }
};

const setOrderStatus = async (id, status) => {
  await sbCall('/rest/v1/orders?id=eq.' + encodeURIComponent(id), {
    method: 'PATCH',
    headers: { Authorization: 'Bearer ' + ownerToken(), Prefer: 'return=minimal' },
    body: JSON.stringify({ status })
  });
};

/* =========================================================
   2c. بحث ذكي: مرادفات + تحمّل الأخطاء الإملائية
   ========================================================= */
const lev = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
};

const wordHit = (q, target) => {
  if (!q) return true;
  if (target.includes(q)) return true;
  const limit = q.length >= 6 ? 2 : q.length >= 4 ? 1 : 0;
  return limit > 0 && lev(q, target) <= limit;
};

const productMatches = (p, rawQuery) => {
  const q = norm(String(rawQuery || '').trim());
  if (!q) return true;
  const words = q.split(/\s+/).filter(Boolean);
  const hay = norm(
    [
      p.t,
      p.d,
      p.size,
      p.cat,
      ...Object.values(p.title_i18n || {}),
      ...Object.values(p.desc_i18n || {})
    ]
      .filter(Boolean)
      .join(' ')
  );
  const hayWords = hay.split(/[^0-9a-z\u0400-\u04FF\u0600-\u06FF]+/).filter(Boolean);
  return words.every((w) => {
    const variants = I18N.expandQuery(w);
    return variants.some((v) => hay.includes(v) || hayWords.some((hw) => wordHit(v, hw)));
  });
};

/* =========================================================
   2d. عرض: محرر البائع، صفحة الطلبات، الفاتورة
   ========================================================= */
const statusLabel = (s) => T('status.' + (s || 'new'));

const renderEditor = () => {
  const d = state.draft;
  const active = state.draftLang || I18N.lang || 'ar';
  const tabs = I18N.LANGS.map(
    (l) =>
      `<button class="ed-lang${l === active ? ' is-active' : ''}" type="button" data-a="ed-lang" data-lang="${l}">${esc(
        I18N.META[l].name
      )}</button>`
  ).join('');
  const nameVal = (d.title_i18n && d.title_i18n[active]) || '';
  const descVal = (d.desc_i18n && d.desc_i18n[active]) || '';
  return `
    <section class="editor-card" aria-label="${esc(T('editor.title'))}">
      <div class="editor-head">
        <span class="eyebrow">${esc(T('editor.add'))}</span>
        <button class="link-btn" type="button" data-a="signout">${esc(T('editor.signout'))}</button>
      </div>
      <div class="editor-body">
        <button class="editor-visual" type="button" data-a="ed-image" aria-label="${esc(T('editor.pickImage'))}">
          ${d.preview ? `<img src="${esc(d.preview)}" alt="">` : `<span class="ed-hint">${esc(T('editor.hint'))}</span>`}
        </button>
        <input id="ed-file" type="file" accept="image/*" hidden>
        <div class="editor-fields">
          <div class="ed-langs" role="tablist">${tabs}</div>
          <input class="ed-input ed-title" data-field="name" dir="${I18N.META[active].dir}" placeholder="${esc(
            T('editor.name')
          )}" value="${esc(nameVal)}" aria-label="${esc(T('editor.name'))}">
          <input class="ed-input" data-field="price" type="number" inputmode="decimal" min="0" placeholder="${esc(
            T('editor.price')
          )}" value="${esc(d.price)}" aria-label="${esc(T('editor.price'))}">
          <input class="ed-input" data-field="size" placeholder="${esc(T('editor.size'))}" value="${esc(
            d.size
          )}" aria-label="${esc(T('editor.size'))}">
          <input class="ed-input" data-field="desc" dir="${I18N.META[active].dir}" placeholder="${esc(
            T('editor.desc')
          )}" value="${esc(descVal)}" aria-label="${esc(T('editor.desc'))}">
          <input class="ed-input" data-field="cod" placeholder="${esc(T('editor.cod'))}" value="${esc(
            d.cod || ''
          )}" aria-label="${esc(T('editor.cod'))}">
        </div>
      </div>
      <div class="editor-actions">
        <button class="btn btn-sm ed-translate" type="button" data-a="ed-translate">${esc(T('editor.translate'))}</button>
        <button class="btn btn-primary" type="button" data-a="ed-save">${esc(T('editor.save'))}</button>
      </div>
    </section>
  `;
};

const sellerOrderCard = (o) => {
  const items = Array.isArray(o.items) ? o.items : [];
  const when = o.created_at ? I18N.fmtDate(o.created_at) : '';
  const count = items.reduce((sum, it) => sum + (Number(it.q) || 0), 0);
  const ref = o.public_ref || String(o.id || '').slice(0, 8);
  return `
    <article class="panel order-card is-tappable" data-a="open-order" data-id="${esc(o.id)}" role="button" tabindex="0">
      <div class="row" style="padding-top:0">
        <strong>${esc(o.customer_name || T('seller.guestName'))}</strong>
        <span class="muted">${esc(when)}</span>
      </div>
      <div class="row order-card-foot">
        <span class="status-chip status-${esc(o.status || 'new')}">${esc(statusLabel(o.status))}</span>
        <span class="order-card-meta">
          <span class="muted">${esc(T('seller.itemsCount', { n: count }))}</span>
          <strong class="price">${money(o.total)}</strong>
          <span class="chev" aria-hidden="true">›</span>
        </span>
      </div>
      <span class="visually-hidden">${esc(T('seller.orderNo', { n: ref }))}</span>
    </article>`;
};

/* =========================================================
   تنبيه الطلب الجديد: شاشة كاملة + رنة متكررة
   بيشتغل طول ما الصفحة مفتوحة عند صاحب المتجر
   ========================================================= */
const NOTIF_SOUND = 'notif.mp3';
const ORDER_SEEN_KEY = 'sq_seen_order_at';
let notifAudio = null;
let orderPoll = null;

const seenOrderAt = () => {
  try {
    return localStorage.getItem(ORDER_SEEN_KEY) || '';
  } catch (e) {
    return '';
  }
};
const markOrderSeen = (ts) => {
  try {
    if (ts) localStorage.setItem(ORDER_SEEN_KEY, String(ts));
  } catch (e) {}
};

const unlockAudio = () => {
  if (notifAudio) return;
  try {
    notifAudio = new Audio(NOTIF_SOUND);
    notifAudio.loop = true;
    notifAudio.preload = 'auto';
  } catch (e) {
    notifAudio = null;
  }
};

const startRing = () => {
  unlockAudio();
  if (notifAudio) {
    try {
      notifAudio.currentTime = 0;
      const p = notifAudio.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }
  try {
    if (navigator.vibrate) navigator.vibrate([600, 400, 600, 400, 600, 400, 600]);
  } catch (e) {}
};

const stopRing = () => {
  try {
    if (notifAudio) {
      notifAudio.pause();
      notifAudio.currentTime = 0;
    }
  } catch (e) {}
  try {
    if (navigator.vibrate) navigator.vibrate(0);
  } catch (e) {}
};

const dismissIncoming = (openIt) => {
  const inc = state.incoming;
  stopRing();
  state.incoming = null;
  if (inc && inc.created_at) markOrderSeen(inc.created_at);
  if (openIt && inc) {
    state.selectedOrderId = inc.id;
    state.view = 'order';
    setHash('order=' + encodeURIComponent(inc.id));
  }
  render();
};

const renderIncoming = () => {
  let el = document.getElementById('incoming-call');
  if (!state.incoming) {
    if (el) el.remove();
    return;
  }
  const o = state.incoming;
  const lines = Array.isArray(o.items) ? o.items : [];
  const items = lines.map((l) => esc((l.t || '') + ' × ' + (l.q || 1))).join('، ');
  if (!el) {
    el = document.createElement('div');
    el.id = 'incoming-call';
    el.className = 'incoming';
    document.body.appendChild(el);
  }
  el.innerHTML = `
    <div class="incoming-card" role="alertdialog" aria-modal="true">
      <div class="incoming-badge">${esc(T('incoming.title'))}</div>
      <div class="incoming-name">${esc(o.customer_name || '')}</div>
      <a class="incoming-phone" href="tel:${esc(o.phone || '')}">${esc(o.phone || '')}</a>
      <div class="incoming-total">${money(Number(o.total || 0))}</div>
      ${items ? `<div class="incoming-items">${items}</div>` : ''}
      ${o.governorate ? `<div class="incoming-gov">${esc(govLabelFor(o.governorate))}</div>` : ''}
      <div class="incoming-actions">
        <button class="btn btn-primary" type="button" data-a="incoming-view">${esc(T('incoming.view'))}</button>
        <button class="btn" type="button" data-a="incoming-dismiss">${esc(T('incoming.dismiss'))}</button>
      </div>
    </div>`;
};

const checkNewOrders = async () => {
  if (!isOwner() || !ownerToken()) return;
  try {
    const rows = await sbCall('/rest/v1/orders?select=*&order=created_at.desc&limit=5', {
      headers: { Authorization: 'Bearer ' + ownerToken() }
    });
    const list = Array.isArray(rows) ? rows : [];
    if (!list.length) return;
    const newest = list[0];
    const seen = seenOrderAt();
    if (!seen) {
      markOrderSeen(newest.created_at);
      return;
    }
    if (Date.parse(newest.created_at) > Date.parse(seen)) {
      state.sellerOrders = list;
      state.incoming = newest;
      render();
      startRing();
    }
  } catch (e) {
    /* الشبكة قطعت: منعملش حاجة، المحاولة الجاية هتجيب الطلب */
  }
};

const startOrderWatch = () => {
  if (orderPoll) return;
  unlockAudio();
  /* من غير وقت مرجعي، أول طلب حقيقي كان بيتسجل كـ«قديم» ومبيرنش */
  if (!seenOrderAt()) markOrderSeen(new Date().toISOString());
  checkNewOrders();
  orderPoll = setInterval(() => {
    if (!document.hidden) checkNewOrders();
  }, 20000);
};

const renderNotSeller = () => `
  <div class="empty-state">
    <h1 class="page-title">${esc(T('seller.notOwnerTitle'))}</h1>
    <p class="muted">${esc(T('seller.notOwnerBody'))}</p>
    ${state.customer && state.customer.email ? `<p class="muted" dir="ltr">${esc(state.customer.email)}</p>` : ''}
    <button class="btn btn-primary" type="button" data-a="cust-signout">${esc(T('auth.signout'))}</button>
    <button class="btn" type="button" data-a="home">${esc(T('auth.home'))}</button>
  </div>`;

const renderSellerOrders = () => {
  const orders = state.sellerOrders || [];
  const warn = state.sellerErr
    ? `<div class="notice notice-warn" role="alert"><p>${esc(T('seller.loadFail'))}</p><button class="btn" type="button" data-a="seller-refresh">${esc(T('seller.refresh'))}</button></div>`
    : '';
  if (!orders.length) {
    return `
      ${warn}
      <div class="empty-state">
        <p class="muted">${esc(T('seller.none'))}</p>
        <button class="btn" type="button" data-a="seller-refresh">${esc(T('seller.refresh'))}</button>
      </div>`;
  }
  return `
    ${warn}
    <div class="toolbar">
      <span class="muted">${esc(T('seller.count', { n: orders.length }))}</span>
      <button class="link-btn" type="button" data-a="seller-refresh">${esc(T('seller.refresh'))}</button>
    </div>
    ${orders.map(sellerOrderCard).join('')}`;
};

const renderSeller = () => {
  if (!isOwner()) return renderHome();
  const tab = state.sellerTab === 'new' ? 'new' : 'orders';
  return `
    <h1 class="page-title">${esc(T('seller.title'))}</h1>
    <div class="seg" role="tablist">
      <button class="seg-btn${tab === 'orders' ? ' is-active' : ''}" type="button" role="tab" aria-selected="${tab === 'orders'}" data-a="seller-tab" data-tab="orders">${esc(T('seller.tabOrders'))}</button>
      <button class="seg-btn${tab === 'new' ? ' is-active' : ''}" type="button" role="tab" aria-selected="${tab === 'new'}" data-a="seller-tab" data-tab="new">${esc(T('seller.tabNew'))}</button>
    </div>
    ${tab === 'new' ? renderEditor() : renderSellerOrders()}
  `;
};

const waFromPhone = (phone) => {
  const d = String(phone || '').replace(/[^\d]/g, '');
  if (!d) return '';
  if (d.startsWith('20')) return d;
  if (d.startsWith('0')) return '2' + d;
  return d;
};

const renderOrderDetail = () => {
  const findOrder = (id) =>
    [...(state.sellerOrders || []), ...(state.customerOrders || [])].find((x) => String(x.id) === String(id));
  const o = findOrder(state.selectedOrderId);
  if (!o) return isOwner() ? renderSeller() : renderOrders();
  const mine = Boolean(state.customer && state.customer.id && String(o.user_id || '') === String(state.customer.id));
  /* الفاتورة تفتح لصاحب المتجر أو لصاحب الطلب نفسه وبس */
  if (!isOwner() && !mine) return renderHome();
  const backAction = isOwner() ? 'seller' : 'orders';
  state.orderBackHash = backAction;
  const items = Array.isArray(o.items) ? o.items : [];
  const ref = o.public_ref || String(o.id || '').slice(0, 8);
  const when = o.created_at ? I18N.fmtDate(o.created_at) : '';
  const phone = String(o.phone || '');
  const wa = waFromPhone(phone);
  return `
    <div class="detail-top">
      <button class="link-btn back-link" type="button" data-a="${backAction}"><span aria-hidden="true">‹</span> ${esc(isOwner() ? T('seller.back') : T('orders.title'))}</button>
    </div>
    <h1 class="page-title">${esc(T('seller.orderNo', { n: ref }))}</h1>
    <div class="panel order-detail">
      <div class="row" style="padding-top:0">
        <span class="muted">${esc(when)}</span>
        <span class="status-chip status-${esc(o.status || 'new')}">${esc(statusLabel(o.status))}</span>
      </div>
      <div class="row"><span class="muted">${esc(T('seller.customer'))}</span><strong>${esc(o.customer_name || '')}</strong></div>
      <div class="row"><span class="muted">${esc(T('seller.phone'))}</span>${phone ? `<a class="link-phone" dir="ltr" href="tel:${esc(phone)}">${esc(phone)}</a>` : ''}</div>
      <div class="row"><span class="muted">${esc(T('seller.address'))}</span><span>${esc(o.address || '')}</span></div>
      ${o.governorate ? `<div class="row"><span class="muted">${esc(T('seller.governorate'))}</span><span>${esc(govLabelFor(o.governorate))}</span></div>` : ''}
      <div class="order-items">
        ${items.map((it) => `
          <div class="order-item">
            <span class="oi-name">${esc(it.t)}</span>
            <span class="oi-qty">× ${esc(it.q)}</span>
            <span class="oi-price">${money((Number(it.price) || 0) * (Number(it.q) || 0))}</span>
          </div>`).join('')}
      </div>
      <div class="row order-total"><span class="muted">${esc(T('seller.total'))}</span><strong class="price">${money(o.total)}</strong></div>
      <div class="actions-row">
        ${phone ? `<a class="btn" href="tel:${esc(phone)}">${esc(T('seller.call'))}</a>` : ''}
        ${wa ? `<a class="btn" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">${esc(T('seller.whatsapp'))}</a>` : ''}
      </div>
      <div class="actions-row">
        <button class="btn btn-sm" type="button" data-a="order-status" data-id="${esc(o.id)}" data-status="contacted">${esc(T('seller.markContacted'))}</button>
        <button class="btn btn-sm" type="button" data-a="order-status" data-id="${esc(o.id)}" data-status="delivered">${esc(T('seller.markDelivered'))}</button>
      </div>
      <button class="btn btn-danger hold-btn" type="button" data-hold="delete-order" data-id="${esc(o.id)}">
        <span class="hold-fill" aria-hidden="true"></span>
        <span class="hold-label">${esc(T('seller.delete'))}</span>
      </button>
      <p class="muted hold-hint">${esc(T('seller.holdHint'))}</p>
    </div>`;
};

const waLink = (order) => {
  if (!SB.whatsapp || !order) return '';
  const lines = [
    T('wa.title'),
    T('wa.name') + ': ' + (order.nm || ''),
    T('wa.phone') + ': ' + (order.ph || ''),
    T('wa.address') + ': ' + (order.ad || '') + (order.gv ? ' — ' + order.gv : ''),
    T('wa.items') + ': ' + (order.itemsText || ''),
    T('wa.total') + ': ' + money(order.total)
  ];
  return 'https://wa.me/' + SB.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
};

const renderInvoice = () => {
  const o = state.lastOrder;
  if (!o) {
    return `<div class="empty-state"><p class="muted">${esc(T('empty.noInvoice'))}</p><button class="btn btn-primary" data-a="home">${esc(T('empty.backToStore'))}</button></div>`;
  }
  return `
    <div class="invoice-wrap">
      <div class="invoice" id="invoice">
        <div class="invoice-head">
          <div>
            <h1 class="invoice-title">${esc(T('invoice.title'))}</h1>
            <p class="muted">${esc(T('invoice.number', { n: o.no }))}</p>
          </div>
          <div class="invoice-brand"><span class="brand-mark">B</span><span>Boda Store</span></div>
        </div>
        <div class="invoice-meta">
          <span>${esc(o.date)}</span>
          <span>${esc(o.nm)} — <span dir="ltr">${esc(o.ph)}</span></span>
          <span>${esc(o.ad)}${o.gv ? ` — ${esc(o.gv)}` : ''}</span>
        </div>
        <div class="invoice-lines">
          ${(o.lines || [])
            .map(
              (l) => `<div class="invoice-line"><span>${esc(l.t)} × ${esc(l.q)}</span><span>${money(l.total)}</span></div>`
            )
            .join('')}
        </div>
        <div class="invoice-totals">
          <div><span class="muted">${esc(T('cart.subtotal'))}</span><span>${money(o.sub)}</span></div>
          <div><span class="muted">${esc(T('cart.shipping'))}</span><span>${o.ship ? money(o.ship) : esc(T('cart.free'))}</span></div>
          <div class="invoice-grand"><span>${esc(T('invoice.total'))}</span><strong>${money(o.total)}</strong></div>
        </div>
        <p class="invoice-note">${esc(T('invoice.note'))}</p>
      </div>

      <div class="invoice-actions no-print">
        <button class="btn btn-primary" type="button" data-a="invoice-print">${esc(T('invoice.print'))}</button>
        <button class="btn" type="button" data-a="invoice-copy">${esc(T('invoice.copy'))}</button>
        <a class="btn btn-whatsapp" href="${esc(waLink(o))}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.3 3.2c.1.2 1.9 3 4.7 4.1 2.3.9 2.8.8 3.3.7.5-.1 1.6-.6 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.2-.6-.4zM12 21.5c-1.7 0-3.3-.4-4.7-1.3l-3.3.9.9-3.2A9.4 9.4 0 0 1 2.6 12C2.6 6.8 6.8 2.6 12 2.6S21.4 6.8 21.4 12 17.2 21.5 12 21.5z"/></svg>
          ${esc(T('invoice.whatsapp'))}
        </a>
        <button class="btn" type="button" data-a="home">${esc(T('invoice.continue'))}</button>
      </div>
    </div>
  `;
};

const cartLines = () =>
  Object.entries(state.cart)
    .map(([id, qty]) => ({ p: findProduct(id), qty }))
    .filter((line) => line.p && line.qty > 0);

const cartSubtotal = () =>
  cartLines().reduce((sum, l) => sum + l.p.price * l.qty, 0);

/* سعر الشحن من جدول واحد في الداتابيز: public.shipping_rates (بيتحمّل في loadRates) */
const rateOf = (code) => {
  const rates = state.shipRates || {};
  const v = code && rates[code] != null ? Number(rates[code]) : NaN;
  if (Number.isFinite(v)) return v;
  const d = Number(rates.__default);
  return Number.isFinite(d) ? d : SHIPPING_FEE;
};
const shippingCost = () => (cartSubtotal() === 0 ? 0 : rateOf((state.checkoutForm && state.checkoutForm.gv) || ''));

const loadRates = async () => {
  if (!sbReady()) return;
  try {
    const rows = await sbCall('/rest/v1/shipping_rates?select=gov_code,price', {
      headers: { Authorization: 'Bearer ' + SB.key }
    });
    if (Array.isArray(rows)) {
      const map = {};
      rows.forEach((r) => {
        map[r.gov_code] = Number(r.price);
      });
      state.shipRates = map;
    }
  } catch (e) {
    /* لو الجدول مش متاح، السعر بيرجع للقيمة الافتراضية */
  }
};

let toastTimer = null;
const showToast = (msg) => {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2000);
};

const applyTheme = () => {
  document.documentElement.setAttribute('data-theme', state.theme);
  const toggleBtn = $('#theme-toggle');
  if (toggleBtn) toggleBtn.setAttribute('aria-label', state.theme === 'dark' ? T('theme.light') : T('theme.dark'));
};

/* =========================================================
   3. View Components
   ========================================================= */
/* ---------- category icons ---------- */
const ICON = {
  all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2l1.9 4.6 4.6 1.9-4.6 1.9L12 16.2l-1.9-4.6L5.5 9.7l4.6-1.9z"/><path d="M18.4 15.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
  tech: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 14.4V12a7.4 7.4 0 0 1 14.8 0v2.4"/><rect x="3.2" y="13.6" width="4" height="6.2" rx="1.8"/><rect x="16.8" y="13.6" width="4" height="6.2" rx="1.8"/></svg>',
  fashion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3.4 12 5l3-1.6 4.2 2.2-1.8 4.2-1.8-.8v9.2a1.4 1.4 0 0 1-1.4 1.4H9.8a1.4 1.4 0 0 1-1.4-1.4V9l-1.8.8L4.8 5.6z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8.2h10.4a1.6 1.6 0 0 1 1.6 1.6v8.2a1.6 1.6 0 0 1-1.6 1.6H6z"/><path d="M6 8.2V6a1.6 1.6 0 0 1 1.6-1.6h7"/></svg>',
  books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 5.6A2 2 0 0 1 6.4 3.6H19v16.8H6.4a2 2 0 0 0-2 2z"/><path d="M4.4 5.6v14.4"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11.4 3.6H20v8.6l-8.2 8.2a1.6 1.6 0 0 1-2.3 0l-6.3-6.3a1.6 1.6 0 0 1 0-2.3z"/><circle cx="16.2" cy="7.8" r="1.3"/></svg>'
};

const catIcon = (c) => {
  if (c === 'all' || !c) return ICON.all;
  if (/إلكترون/.test(c)) return ICON.tech;
  if (/أزياء|ملابس|موضة/.test(c)) return ICON.fashion;
  if (/منزل|أدوات/.test(c)) return ICON.home;
  if (/كتب|كتاب/.test(c)) return ICON.books;
  return ICON.tag;
};

const renderGrid = () => {
  const q = $('#q')?.value || '';
  let list = state.products.filter(
    (p) => (state.cat === 'all' || p.cat === state.cat) && productMatches(p, q)
  );
  if (state.sort === 'up') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'down') list.sort((a, b) => b.price - a.price);
  if (!state.products.length)
    return `<div class="empty-state"><p class="muted">${esc(T('empty.storeEmpty'))}</p></div>`;
  if (!list.length)
    return `<div class="empty-state"><p class="muted">${esc(T('empty.noProducts'))}</p><button class="btn btn-primary" data-a="reset-filter">${esc(T('empty.showAll'))}</button></div>`;
  return `<div class="grid">${list
    .map(
      (p) => `<article class="card" data-a="open" data-id="${p.id}">
        <div class="product-visual">
          <button class="card-pic" data-a="open" data-id="${p.id}" aria-label="${esc(pTitle(p))}">${productImage(p)}</button>
        </div>
        
        <button class="card-title" data-a="open" data-id="${p.id}">${esc(pTitle(p))}</button>
        <div class="card-footer">
          <div class="price">${money(p.price)}</div>
          <button class="btn add-btn" data-a="add" data-id="${p.id}" aria-label="${esc(pTitle(p))}"><span class="add-ico plus" aria-hidden="true">+</span><span class="add-ico check" aria-hidden="true">✓</span></button>
        </div>
      </article>`
    )
    .join('')}</div>`;
};

const renderHome = () => {
  const current = ($('#q')?.value || '').trim();
  const hasQuery = Boolean(current);
  const visible = state.products.filter(
    (p) => (state.cat === 'all' || p.cat === state.cat) && norm(`${p.t} ${p.d} ${p.cat}`).includes(norm(current))
  ).length;

  return `
    <section class="page-head">
      <h1 class="page-hero-title">${hasQuery ? esc(T('home.results')) : 'Boda Store'}</h1>
      <p class="page-sub">${hasQuery ? esc(T('home.resultsSub')) : esc(T('home.tagline'))}</p>
    </section>

    <div class="search-pill">
      <span class="search-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10.9" cy="10.9" r="6.6"/><path d="m15.9 15.9 4.3 4.3"/></svg></span>
      <input id="q" class="search-input" type="search" placeholder="${esc(T('home.searchPlaceholder'))}" aria-label="${esc(T('home.searchAria'))}" value="${esc(current)}">
      <button id="clear-q" class="clear-btn" type="button" aria-label="${esc(T('home.clearSearch'))}" ${hasQuery ? '' : 'hidden'}>×</button>
    </div>

    <div class="section-head" id="collection" ${state.products.length ? '' : 'hidden'}>
      <h2>${hasQuery ? esc(T('home.results')) : esc(T('home.featured'))}</h2>
      <button class="link-btn" data-a="reset-filter">${esc(T('home.viewAll'))}</button>
    </div>

    <div class="toolbar" ${state.products.length ? '' : 'hidden'}>
      <span class="muted">${esc(T('home.products', { n: visible }))}</span>
      <select id="sort" class="select" aria-label="${esc(T('home.sortAria'))}">
        <option value="">${esc(T('home.sortDefault'))}</option>
        <option value="up" ${state.sort === 'up' ? 'selected' : ''}>${esc(T('home.sortUp'))}</option>
        <option value="down" ${state.sort === 'down' ? 'selected' : ''}>${esc(T('home.sortDown'))}</option>
      </select>
    </div>

    <div id="grid-wrap">${renderGrid()}</div>

    <section class="promise-strip">
      <div><span class="promise-icon">✧</span><b>${esc(T('home.p1t'))}</b><small>${esc(T('home.p1s'))}</small></div>
      <div><span class="promise-icon">◇</span><b>${esc(T('home.p2t'))}</b><small>${esc(T('home.p2s'))}</small></div>
      <div><span class="promise-icon">↗</span><b>${esc(T('home.p3t'))}</b><small>${esc(T('home.p3s'))}</small></div>
    </section>
  `;
};

const renderItem = () => {
 const p=findProduct(state.selectedId); if(!p) return `<div class="empty-state"><p class="muted">${esc(T('empty.productGone'))}</p><button class="btn btn-primary" data-a="home">${esc(T('empty.backToStore'))}</button></div>`;
 return `<div class="breadcrumb"><button data-a="home">${esc(T('detail.home'))}</button><span>/</span><b>${esc(pTitle(p))}</b></div><div class="panel detail-panel"><div class="detail-layout"><div class="detail-visual">${productImage(p)}</div><div class="detail-copy"><h1 class="page-title">${esc(pTitle(p))}</h1>${pDesc(p) ? `<p class="detail-description">${esc(pDesc(p))}</p>` : ''}<div class="detail-price">${money(p.price)}</div>${p.size ? `<div class="detail-sizes"><span class="muted">${esc(T('detail.sizes'))}</span><b>${esc(p.size)}</b></div>` : ''}${p.cod ? `<div class="detail-cod">◇ ${esc(p.cod)}</div>` : ''}<div class="actions-row"><button class="btn btn-primary detail-add" data-a="add" data-id="${p.id}">${esc(T('detail.add'))} <span>↗</span></button><button class="btn" data-a="home">${esc(T('invoice.continue'))}</button></div></div></div></div>`;
};

const renderCart = () => {
  const items = cartLines();
  if (!items.length) {
    return `
      <div class="empty-state">
        <h2 class="section-title" style="margin:0">${esc(T('empty.cartEmpty'))}</h2>
        <p class="muted">${esc(T('empty.cartEmptySub'))}</p>
        <button class="btn btn-primary" data-a="home">${esc(T('empty.browse'))}</button>
      </div>
    `;
  }

  const sub = cartSubtotal();
  const ship = shippingCost();
  const total = sub + ship;

  return `
    <h1 class="page-title">${esc(T('cart.title'))}</h1>
    <div class="panel">
      ${items
        .map(
          ({ p, qty }) => `
        <div class="row">
          <div>
            <strong>${esc(p.e)} ${esc(pTitle(p))}</strong>
            <div class="muted cart-unit">${money(p.price)}${qty > 1 ? ' × ' + qty : ''}</div>
            ${p.cod ? `<div class="muted cart-cod">${esc(p.cod)}</div>` : ''}
          </div>
          <div class="qty-control">
            <button class="btn" data-a="sub" data-id="${p.id}" aria-label="${esc(T('cart.decrease'))}">−</button>
            <span class="${state.popId === p.id ? 'qty-pop' : ''}">${qty}</span>
            <button class="btn" data-a="add" data-id="${p.id}" aria-label="${esc(T('cart.increase'))}">+</button>
          </div>
          <button class="btn qty-remove" type="button" data-a="remove-hold" data-id="${p.id}" aria-label="${esc(T('cart.remove'))}" title="${esc(T('cart.holdHint'))}">
            <span class="hold-fill" aria-hidden="true"></span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 6.6h14.8"/><path d="M9.2 6.6V4.8h5.6v1.8"/><path d="M6.6 6.6 7.5 20a1.4 1.4 0 0 0 1.4 1.3h6.2A1.4 1.4 0 0 0 16.5 20l.9-13.4"/></svg>
          </button>
          <div class="price">${money(p.price * qty)}</div>
        </div>
      `
        )
        .join('')}
      <div class="row">
        <span class="muted">${esc(T('cart.subtotal'))}</span>
        <span>${money(sub)}</span>
      </div>
      <div class="row">
        <span class="muted">${esc(T('cart.shipping'))}</span>
        <span>${ship ? money(ship) : esc(T('cart.free'))}</span>
      </div>
      <div class="row">
        <strong>${esc(T('cart.total'))}</strong>
        <strong class="price">${money(total)}</strong>
      </div>
    </div>

    <div class="panel">
      <h2 class="section-title">${esc(T('cart.checkoutTitle'))}</h2>
      <div class="form-grid">
        <div class="field">
          <label for="nm">${esc(T('cart.name'))}</label>
          <input id="nm" class="input" value="${esc(state.checkoutForm.nm)}" placeholder="${esc(T('cart.namePh'))}">
        </div>
        <div class="field">
          <label for="ph">${esc(T('cart.phone'))}</label>
          <input id="ph" class="input" value="${esc(state.checkoutForm.ph)}" placeholder="01xxxxxxxxx" inputmode="tel" aria-describedby="ph-hint">
          <p class="field-hint" id="ph-hint">${esc(T('cart.phoneHint'))}</p>
        </div>
        <div class="field">
          <label for="ad">${esc(T('cart.address'))}</label>
          <input id="ad" class="input" value="${esc(state.checkoutForm.ad)}" placeholder="${esc(T('cart.addressPh'))}">
        </div>
        <div class="field">
          <label for="gv">${esc(T('cart.governorate'))}</label>
          <select id="gv" class="input gov-select">
            <option value="">${esc(T('cart.governoratePh'))}</option>
            ${GOVS.map(
              (g) => `<option value="${g.code}"${state.checkoutForm.gv === g.code ? ' selected' : ''}>${esc(
                I18N.lang === 'en' ? g.en : g.ar
              )}</option>`
            ).join('')}
          </select>
        </div>
        <input id="hp" class="hp-field" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div id="form-err" class="err-msg" role="alert"></div>
        <div>
          <button class="btn btn-primary" data-a="order">${esc(T('cart.confirm'))}</button>
        </div>
      </div>
    </div>
  `;
};

/* =========================================================
   حركات صغيرة على الأزرار
   ========================================================= */
const reducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const flashLabel = (btn, label, ms = 1300) => {
  if (!btn) return;
  if (btn.dataset.prevLabel == null) btn.dataset.prevLabel = btn.textContent;
  btn.classList.add('is-done');
  btn.textContent = label;
  clearTimeout(btn._labelTimer);
  btn._labelTimer = setTimeout(() => {
    btn.classList.remove('is-done');
    if (btn.dataset.prevLabel != null) btn.textContent = btn.dataset.prevLabel;
    btn.dataset.prevLabel = '';
  }, ms);
};

const burstConfetti = () => {
  if (reducedMotion()) return;
  const wrap = document.createElement('div');
  wrap.className = 'confetti';
  const colors = ['#86dccb', '#6fd0bd', '#3fa392', '#ddf4ef', '#fdfefe'];
  for (let i = 0; i < 18; i += 1) {
    const bit = document.createElement('i');
    bit.style.left = 50 + (Math.random() * 26 - 13) + '%';
    bit.style.background = colors[i % colors.length];
    bit.style.setProperty('--dx', (Math.random() * 240 - 120).toFixed(0) + 'px');
    bit.style.setProperty('--dy', (140 + Math.random() * 220).toFixed(0) + 'px');
    bit.style.setProperty('--rot', (Math.random() * 540 - 270).toFixed(0) + 'deg');
    bit.style.animationDelay = (Math.random() * 120).toFixed(0) + 'ms';
    wrap.appendChild(bit);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 1700);
};

/* =========================================================
   الحساب: إنشاء حساب ودخول بالإيميل والباسورد
   ========================================================= */
const authOrbs = () =>
  '<span class="auth-orb a" aria-hidden="true"></span><span class="auth-orb b" aria-hidden="true"></span><span class="auth-orb c" aria-hidden="true"></span>';

const authBackBtn = (action, label) => `
      <button class="auth-back" type="button" data-a="${action}" aria-label="${esc(label)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.6 5.4 8 12l6.6 6.6"/></svg>
        <span>${esc(label)}</span>
      </button>`;

const icoMail = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.2" width="18" height="13.6" rx="3.2"/><path d="m3.9 7.4 7.1 5.2a1.8 1.8 0 0 0 2 0l7.1-5.2"/></svg>`;
const icoLock = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.6" y="10.4" width="14.8" height="10" rx="3"/><path d="M8.4 10.4V7.9a3.6 3.6 0 0 1 7.2 0v2.5"/></svg>`;
const icoEye = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="3.1"/></svg>`;

const authApi = async (path, body) => {
  const res = await fetch(SB.url + path, {
    method: 'POST',
    headers: { apikey: SB.key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    data = {};
  }
  if (!res.ok) {
    const err = new Error(data.msg || data.error_description || data.error || data.message || 'HTTP ' + res.status);
    err.code = data.error_code || data.error || '';
    err.status = res.status;
    throw err;
  }
  return data;
};

const sessionFrom = (data, email) => ({
  email: ((data.user && data.user.email) || email || '').toLowerCase(),
  access: data.access_token || '',
  id: (data.user && data.user.id) || '',
  refresh: data.refresh_token || '',
  exp: Date.now() + (Number(data.expires_in) || 3600) * 1000
});

const accErr = (msg) => {
  const el = $('#acc-err');
  if (el) el.textContent = msg || '';
};

const busyBtn = (selector, on) => {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.disabled = Boolean(on);
  btn.classList.toggle('is-busy', Boolean(on));
};

const afterCustomerAuth = async (cust) => {
  state.customer = cust;
  writeCustomer(cust);
  try {
    await refreshOwnerFlag();
  } catch (e) {
    /* لو الاستعلام فشل، الشاشة بتفضل شاشة عميل */
  }
  state.customerOrders = [];
  try {
    await loadCustomerOrders();
  } catch (e) {
    /* الطلبات هتظهر لما الاتصال يرجع */
  }
  if (isOwner()) {
    try {
      await loadSellerOrders();
    } catch (e) {
      /* قراءة طلبات المتجر مش هتوقف الدخول */
    }
  }
  render();
};

const doCustomerSignIn = async () => {
  const email = ($('#acc-email')?.value || '').trim().toLowerCase();
  const pass = $('#acc-pass')?.value || '';
  accErr('');
  if (!email || !pass) return accErr(T('acc.errEmpty'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return accErr(T('acc.errEmail'));
  busyBtn('[data-a="acc-signin"]', true);
  try {
    const data = await authApi('/auth/v1/token?grant_type=password', { email, password: pass });
    await afterCustomerAuth(sessionFrom(data, email));
    showToast(T('auth.hello'));
  } catch (e) {
    busyBtn('[data-a="acc-signin"]', false);
    if (e.code === 'email_not_confirmed') {
      state.pendingEmail = email;
      state.authStage = 'check';
      render();
      return;
    }
    accErr(e.code === 'invalid_credentials' || e.status === 400 ? T('acc.errCreds') : T('acc.errNet'));
  }
};

const doCustomerSignUp = async () => {
  const email = ($('#acc-email')?.value || '').trim().toLowerCase();
  const pass = $('#acc-pass')?.value || '';
  const pass2 = $('#acc-pass2')?.value || '';
  accErr('');
  if (!email || !pass) return accErr(T('acc.errEmpty'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return accErr(T('acc.errEmail'));
  if (pass.length < 8) return accErr(T('acc.errPass'));
  if (pass !== pass2) return accErr(T('acc.errMatch'));
  busyBtn('[data-a="acc-signup"]', true);
  try {
    const data = await authApi('/auth/v1/signup', { email, password: pass });
    if (data.access_token) {
      await afterCustomerAuth(sessionFrom(data, email));
      showToast(T('acc.welcome'));
      return;
    }
    /* تأكيد الإيميل شغال: بنوديه لشاشة «تأكد من إيميلك» */
    busyBtn('[data-a="acc-signup"]', false);
    state.pendingEmail = email;
    state.authStage = 'check';
    render();
  } catch (e) {
    busyBtn('[data-a="acc-signup"]', false);
    const msg = String(e.message || '').toLowerCase();
    if (e.status === 422 || msg.indexOf('already') !== -1 || msg.indexOf('registered') !== -1) {
      accErr(T('acc.errExists'));
    } else {
      accErr(T('acc.errNet'));
    }
  }
};

const renderCheckEmail = () => {
  const email = state.pendingEmail || '';
  return `
  <section class="auth-page" data-stage="check">
    ${authOrbs()}
    <div class="auth-card">
      ${authBackBtn('acc-go-signin', T('auth.back'))}
      <div class="auth-head">
        <div class="auth-mark" aria-hidden="true">${icoMail}</div>
        <h1 class="auth-title">${esc(T('acc.checkTitle'))}</h1>
        <p class="auth-sub">${esc(T('acc.checkSub', { email }))}</p>
      </div>
      <button class="auth-btn" type="button" data-a="acc-resend">
        <span class="auth-btn-label">${esc(T('acc.checkResend'))}</span>
      </button>
      <div class="auth-links">
        <button class="auth-ghost" type="button" data-a="acc-go-signin">${esc(T('acc.checkBack'))}</button>
      </div>
    </div>
  </section>
`;
};

const resendConfirmation = async () => {
  const email = state.pendingEmail || ($('#acc-email')?.value || '').trim().toLowerCase();
  if (!email) return;
  busyBtn('[data-a="acc-resend"]', true);
  try {
    await authApi('/auth/v1/resend', { type: 'signup', email });
    showToast(T('acc.checkResent'));
  } catch (e) {
    showToast(T('acc.checkResendFail'));
  }
  busyBtn('[data-a="acc-resend"]', false);
};

const renderAccountAuth = (stage) => {
  if (stage === 'check') return renderCheckEmail();
  const isSignup = stage === 'signup';
  return `
  <section class="auth-page" data-stage="${stage}">
    ${authOrbs()}
    <div class="auth-card">
      ${authBackBtn('home', T('auth.back'))}
      <div class="auth-head">
        <div class="auth-mark" aria-hidden="true"><span>B</span></div>
        <h1 class="auth-title">${esc(isSignup ? T('acc.signupTitle') : T('acc.signinTitle'))}</h1>
        <p class="auth-sub">${esc(isSignup ? T('acc.signupSub') : T('acc.signinSub'))}</p>
      </div>
      <form class="auth-form" id="acc-form" data-stage="${stage}" novalidate>
        <label class="auth-label" for="acc-email">${esc(T('acc.email'))}</label>
        <div class="auth-field">
          ${icoMail}
          <input id="acc-email" class="auth-input" type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="you@example.com" dir="ltr">
        </div>
        <label class="auth-label" for="acc-pass">${esc(T('acc.password'))}</label>
        <div class="auth-field">
          ${icoLock}
          <input id="acc-pass" class="auth-input" type="password" autocomplete="${isSignup ? 'new-password' : 'current-password'}" placeholder="••••••" dir="ltr">
          <button class="acc-eye" type="button" data-a="acc-eye" aria-label="${esc(T('acc.show'))}" aria-pressed="false">${icoEye}</button>
        </div>
        ${
          isSignup
            ? `<label class="auth-label" for="acc-pass2">${esc(T('acc.confirm'))}</label>
        <div class="auth-field">
          ${icoLock}
          <input id="acc-pass2" class="auth-input" type="password" autocomplete="new-password" placeholder="••••••" dir="ltr">
        </div>`
            : ''
        }
        <div id="acc-err" class="auth-err" role="alert"></div>
        <button class="auth-btn" type="button" data-a="${isSignup ? 'acc-signup' : 'acc-signin'}">
          <span class="auth-btn-label">${esc(isSignup ? T('acc.signup') : T('acc.signin'))}</span>
          <svg class="auth-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12.4 5.6 6.4 6.4-6.4 6.4"/></svg>
        </button>
      </form>
      <div class="auth-links">
        <button class="auth-ghost" type="button" data-a="${isSignup ? 'acc-go-signin' : 'acc-go-signup'}">${esc(isSignup ? T('acc.toSignin') : T('acc.toSignup'))}</button>
      </div>
      <div class="auth-or"><span>${esc(T('auth.or'))}</span></div>
      <div class="auth-links">
        <button class="auth-ghost" type="button" data-a="orders">${esc(T('auth.myOrders'))}</button>
        <span class="auth-dot" aria-hidden="true"></span>
        <button class="auth-ghost" type="button" data-a="home">${esc(T('auth.guest'))}</button>
      </div>
      <p class="auth-note">${esc(T('auth.note'))}</p>
    </div>
  </section>
`;
};

const renderAccountHome = (c) => {
  const orders = state.customerOrders || [];
  const initial = String(c.email || '?').trim().charAt(0).toUpperCase();
  const total = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const recent = orders.slice(0, 3);
  return `
  <section class="auth-page" data-stage="home">
    ${authOrbs()}
    <div class="auth-card">
      ${authBackBtn('home', T('auth.home'))}
      <div class="auth-head">
        <div class="auth-avatar" aria-hidden="true">${esc(initial)}</div>
        <h1 class="auth-title">${esc(T('auth.hello'))}</h1>
        <p class="auth-sub"><strong class="auth-email-chip" dir="ltr">${esc(c.email)}</strong></p>
      </div>
      <div class="auth-stats">
        <div class="auth-stat"><strong>${orders.length}</strong><span>${esc(T('auth.ordersCount'))}</span></div>
        <div class="auth-stat"><strong>${esc(money(total))}</strong><span>${esc(T('auth.totalSpent'))}</span></div>
      </div>
      ${
        recent.length
          ? recent
              .map(
                (o) => `
        <div class="auth-order">
          <div>
            <strong>#${esc(String(o.id).slice(0, 6))}</strong>
            <div class="muted">${esc(I18N.fmtDate(o.created_at))}</div>
          </div>
          <strong>${esc(money(o.total))}</strong>
        </div>`
              )
              .join('')
          : `<div class="auth-empty">${esc(T('auth.noOrders'))}</div>`
      }
      <div class="auth-links">
        <button class="auth-ghost" type="button" data-a="orders">${esc(T('auth.myOrders'))}</button>
        <span class="auth-dot" aria-hidden="true"></span>
        <button class="auth-ghost" type="button" data-a="cust-signout">${esc(T('auth.signout'))}</button>
      </div>
      <button class="auth-btn auth-btn-soft" type="button" data-a="seller">
        <span class="auth-btn-label">${esc(T('auth.ownerPanel'))}</span>
      </button>
    </div>
  </section>
`;
};

const renderAccount = () => {
  const c = state.customer;
  if (c && c.email) return renderAccountHome(c);
  const stage = state.authStage === 'signup' ? 'signup' : state.authStage === 'check' ? 'check' : 'signin';
  return renderAccountAuth(stage);
};

document.addEventListener('submit', (e) => {
  if (e.target && e.target.id === 'acc-form') {
    e.preventDefault();
    if (e.target.dataset.stage === 'signup') doCustomerSignUp();
    else doCustomerSignIn();
  }
});

const renderOrders = () => {
  if (isOwner()) {
    return `
      <h1 class="page-title">${esc(T('orders.title'))}</h1>
      ${renderSellerOrders()}`;
  }
  if (state.customer && state.customerOrders.length) {
    return `
      <h1 class="page-title">${esc(T('orders.title'))}</h1>
      ${state.customerOrders
        .map(
          (o) => `
        <div class="panel order-card is-tappable" data-a="open-order" data-id="${esc(o.id)}" role="button" tabindex="0">
          <div class="row" style="padding-top:0">
            <strong>#${esc(String(o.id).slice(0, 6))}</strong>
            <span class="muted">${esc(I18N.fmtDate(o.created_at))}</span>
          </div>
          <div class="row">
            <div>
              <div>${esc((o.items || []).map((it) => `${it.t} × ${it.q}`).join('، '))}</div>
              <div class="muted" style="margin-top:4px">${esc(o.address || '')}</div>
            </div>
            <div class="price">${money(o.total)}</div>
          </div>
          <span class="status-chip status-${esc(o.status || 'new')}">${esc(statusLabel(o.status))}</span>
        </div>
      `
        )
        .join('')}
    `;
  }
  if (!state.orders.length) {
    return `
      <h1 class="page-title">${esc(T('orders.title'))}</h1>
      <div class="empty-state">
        <p class="muted">${esc(T('empty.noOrders'))}</p>
        <button class="btn btn-primary" data-a="home">${esc(T('empty.startShopping'))}</button>
      </div>
    `;
  }
  return `
    <h1 class="page-title">${esc(T('orders.title'))}</h1>
    ${state.orders
      .map(
        (o) => `
      <div class="panel">
        <div class="row" style="padding-top:0">
          <strong>${esc(T('orders.orderNo', { n: o.no }))}</strong>
          <span class="muted">${esc(o.date)}</span>
        </div>
        <div class="row">
          <div>
            <div>${esc(o.items)}</div>
            <div class="muted" style="margin-top:4px">${esc(T('orders.deliverTo', { name: o.nm, addr: o.ad }))}</div>
          </div>
          <div class="price">${money(o.total)}</div>
        </div>
      </div>
    `
      )
      .join('')}
  `;
};

const visibleCount = () => {
  const q = $('#q')?.value || '';
  return state.products.filter((p) => (state.cat === 'all' || p.cat === state.cat) && productMatches(p, q)).length;
};

const syncDock = () => {
  const active = state.view === 'item' ? 'home' : state.view === 'order' ? 'seller' : state.view;
  const sellerTab = document.querySelector('.dock-item[data-nav="seller"]');
  if (sellerTab) sellerTab.hidden = !isOwner();
  document.querySelectorAll('.dock-item').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.nav === active);
  });
};

const render = () => {
  applyTheme();
  if (state.view === 'seller' && !isOwner()) state.view = 'seller-denied';
  if (isOwner()) startOrderWatch();
  renderIncoming();
  const views = {
    home: renderHome,
    item: renderItem,
    cart: renderCart,
    orders: renderOrders,
    seller: renderSeller,
    order: renderOrderDetail,
    account: renderAccount,
    invoice: renderInvoice,
    'seller-denied': renderNotSeller
  };

  const prev = $('#q');
  const qValue = prev ? prev.value : '';
  const wasFocused = Boolean(prev) && document.activeElement === prev;
  const caret = wasFocused && prev.selectionStart != null ? prev.selectionStart : null;

  $('#app').innerHTML = (views[state.view] || renderHome)();

  if (state.view === 'home') {
    const q = $('#q');
    if (q) {
      q.value = qValue;
      if (wasFocused) {
        q.focus();
        if (caret != null) {
          try {
            q.setSelectionRange(caret, caret);
          } catch (err) {
            /* some engines refuse selection on search inputs */
          }
        }
      }
    }
  }

  document.body.classList.toggle('auth-mode', state.view === 'account');
  $('#cart-count').textContent = cartLines().reduce((s, l) => s + l.qty, 0);
  const clear = $('#clear-q');
  if (clear) clear.hidden = !(($('#q')?.value || '').trim());
  syncDock();
  const sellerNav = document.querySelector('[data-nav="seller"]');
  if (sellerNav) sellerNav.hidden = !isOwner();
};

const sha256 = async (str) => {
  if (!window.crypto || !crypto.subtle) return '';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

const openAuth = () => {
  const modal = $('#auth-modal');
  if (!modal) return;
  modal.hidden = false;
  const email = $('#auth-email');
  if (email && isOwner() && state.session && state.session.email) email.value = state.session.email;
  setTimeout(() => {
    const pass = $('#auth-pass');
    if (pass) pass.focus();
  }, 60);
};

const checkAccessCode = async (value) => {
  const code = String(value || '').trim();
  if (code.length < 4 || code.length > 24 || !CFG.ACCESS_CODE_SHA256) return;
  const hash = await sha256(code);
  if (hash !== CFG.ACCESS_CODE_SHA256) return;
  const q = $('#q');
  if (q) q.value = '';
  const wrap = $('#grid-wrap');
  if (wrap) wrap.innerHTML = renderGrid();
  openAuth();
};

const doSignIn = async () => {
  const email = ($('#auth-email')?.value || '').trim();
  const password = $('#auth-pass')?.value || '';
  const err = $('#auth-err');
  if (err) err.textContent = '';
  if (!email || !password) {
    if (err) err.textContent = T('auth.errEmpty');
    return;
  }
  try {
    await signIn(email, password);
    await refreshOwnerFlag();
    if (!isOwner()) {
      state.session = null;
      writeSession(null);
      if (err) err.textContent = T('auth.errNotOwner');
      return;
    }
    $('#auth-modal').hidden = true;
    if ($('#auth-pass')) $('#auth-pass').value = '';
    await loadSellerOrders();
    render();
    showToast(T('auth.welcome'));
  } catch (e) {
    if (err) err.textContent = T('auth.errWrong');
  }
};

const readCustomer = () => {
  try {
    return JSON.parse(localStorage.getItem('sq_cust') || 'null');
  } catch (e) {
    return null;
  }
};
const writeCustomer = (c) => {
  try {
    c ? localStorage.setItem('sq_cust', JSON.stringify(c)) : localStorage.removeItem('sq_cust');
  } catch (e) {}
};

/* =========================================================
   تجديد الجلسة
   توكن سوبابيز بيموت بعد ساعة. من غير التجديد، الطلب بيتفشل
   بـ JWT expired والمتجر بيفضل فاضي — فبنجدد قبل ما ينتهي.
   ========================================================= */
const SESSION_SKEW_MS = 90 * 1000;
let refreshInFlight = null;

const sessionFresh = (s) => Boolean(s && s.access && s.exp && s.exp - Date.now() > SESSION_SKEW_MS);

const refreshSession = async (s, save) => {
  if (!s || !s.refresh) return null;
  try {
    const data = await authApi('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh });
    const next = sessionFrom(data, s.email);
    if (!next.id) next.id = s.id || '';
    save(next);
    return next;
  } catch (e) {
    /* التوكن خلص خلاص: بنمسح الجلسة ونكمل كزائر بدل ما كل طلب يفشل */
    if (e && (e.status === 400 || e.status === 401)) save(null);
    return null;
  }
};

const ensureFreshAuth = async () => {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    if (state.session && !sessionFresh(state.session)) {
      const next = await refreshSession(state.session, (s) => {
        state.session = s;
        writeSession(s);
      });
      if (!next) {
        state.session = null;
        writeSession(null);
      }
    }
    if (state.customer && !sessionFresh(state.customer)) {
      const next = await refreshSession(state.customer, (s) => {
        state.customer = s;
        writeCustomer(s);
      });
      if (!next) {
        state.customer = null;
        writeCustomer(null);
      }
    }
    return ownerToken();
  })();
  try {
    return await refreshInFlight;
  } finally {
    refreshInFlight = null;
  }
};

const loadCustomerOrders = async () => {
  if (!state.customer || !state.customer.access) return;
  try {
    const uid = state.customer.id || '';
    const own = uid ? '&user_id=eq.' + encodeURIComponent(uid) : '';
    const rows = await sbCall('/rest/v1/orders?select=*' + own + '&order=created_at.desc', {
      headers: { Authorization: 'Bearer ' + state.customer.access }
    });
    state.customerOrders = Array.isArray(rows) ? rows : [];
  } catch (e) {
    state.customerOrders = [];
  }
};

const trCache = (id) => {
  try {
    return JSON.parse(localStorage.getItem('sq_tr_' + id) || 'null');
  } catch (e) {
    return null;
  }
};

const autoTranslateMissing = async () => {
  if (I18N.lang !== 'en') return;
  const pending = state.products.filter((p) => !(p.title_i18n && String(p.title_i18n.en || '').trim()));
  if (!pending.length) return;
  let changed = false;
  for (const p of pending.slice(0, 3)) {
    const cached = trCache(p.id);
    if (cached && cached.title) {
      p.title_i18n = Object.assign({}, p.title_i18n, { en: cached.title });
      if (cached.desc) p.desc_i18n = Object.assign({}, p.desc_i18n, { en: cached.desc });
      changed = true;
      continue;
    }
    try {
      const title = await translateText(p.t || '');
      const desc = (p.d || '').trim() ? await translateText(p.d) : '';
      if (title) {
        p.title_i18n = Object.assign({}, p.title_i18n, { en: title });
        if (desc) p.desc_i18n = Object.assign({}, p.desc_i18n, { en: desc });
        try {
          localStorage.setItem('sq_tr_' + p.id, JSON.stringify({ title, desc }));
        } catch (e) {}
        changed = true;
        if (isOwner()) {
          try {
            await sbCall('/rest/v1/products?id=eq.' + p.id, {
              method: 'PATCH',
              headers: { Authorization: 'Bearer ' + ownerToken(), 'Content-Type': 'application/json' },
              body: JSON.stringify({ title_i18n: p.title_i18n, desc_i18n: p.desc_i18n })
            });
          } catch (e) {}
        }
      }
    } catch (e) {
      break;
    }
  }
  if (changed) render();
};

const translateText = async (text) => {
  const q = encodeURIComponent(text);
  /* 1) خدمة جوجل العامة (بدون مفتاح) — جودة أعلى */
  try {
    const res = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q=' + q);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const out = data[0].map((s) => (s && s[0]) || '').join('').trim();
        if (out) return out;
      }
    }
  } catch (e) {
    /* نجرّب الخدمة التانية */
  }
  /* 2) MyMemory كخطة بديلة */
  const res2 = await fetch('https://api.mymemory.translated.net/get?q=' + q + '&langpair=ar|en');
  if (!res2.ok) throw new Error('translate http ' + res2.status);
  const d2 = await res2.json();
  const out2 = d2 && d2.responseData && d2.responseData.translatedText;
  if (!out2 || (d2.responseStatus && Number(d2.responseStatus) !== 200)) throw new Error('translate bad response');
  return String(out2).trim();
};

const translateDraftToEnglish = async () => {
  const t = (state.draft.title_i18n && state.draft.title_i18n.ar) || '';
  const d = (state.draft.desc_i18n && state.draft.desc_i18n.ar) || '';
  if (!t.trim()) {
    showToast(T('editor.translateEmpty'));
    return;
  }
  const btn = document.querySelector('[data-a="ed-translate"]');
  if (btn) {
    btn.disabled = true;
    btn.textContent = T('editor.translating');
  }
  try {
    const title = await translateText(t);
    const desc = d.trim() ? await translateText(d) : '';
    state.draft.title_i18n = state.draft.title_i18n || {};
    state.draft.desc_i18n = state.draft.desc_i18n || {};
    if (title) state.draft.title_i18n.en = title;
    if (desc) state.draft.desc_i18n.en = desc;
    state.draftLang = 'en';
    render();
    showToast(T('editor.translateDone'));
  } catch (err) {
    showToast(T('editor.translateFail'));
    if (btn) {
      btn.disabled = false;
      btn.textContent = T('editor.translate');
    }
  }
};

const saveDraftProduct = async () => {
  const d = state.draft;
  const anyTitle = Object.values(d.title_i18n || {}).some((v) => String(v || '').trim());
  if (!anyTitle || !(Number(d.price) > 0)) {
    showToast(T('editor.needFields'));
    return;
  }
  const btn = document.querySelector('[data-a="ed-save"]');
  if (btn) btn.textContent = T('editor.saving');
  try {
    await saveProduct(d);
    state.draft = { title_i18n: {}, desc_i18n: {}, price: '', size: '', file: null, preview: '' };
    await loadProducts();
    render();
    showToast(T('toast.productSaved'));
  } catch (e) {
    showToast(T('toast.productFail'));
    if (btn) btn.textContent = T('editor.save');
  }
};

const refreshSeller = async () => {
  try {
    await loadSellerOrders();
    render();
  } catch (e) {
    showToast(T('toast.ordersFail'));
  }
};

const deleteOrder = async (id) => {
  try {
    await sbCall('/rest/v1/orders?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + ownerToken(), Prefer: 'return=minimal' }
    });
  } catch (e) {
    showToast(T('seller.deleteFailed'));
    return;
  }
  state.sellerOrders = (state.sellerOrders || []).filter((o) => String(o.id) !== String(id));
  state.selectedOrderId = null;
  state.view = 'seller';
  render();
  showToast(T('seller.deleted'));
};

/* الحذف بالضغط المطوّل: ضغطة عادية مش بتحذف */
const ORDER_HOLD_MS = 900;
let orderHoldTimer = null;
let orderHoldBtn = null;
const cancelOrderHold = () => {
  clearTimeout(orderHoldTimer);
  if (orderHoldBtn) orderHoldBtn.classList.remove('is-holding');
  orderHoldBtn = null;
};
const startOrderHold = (btn) => {
  cancelOrderHold();
  orderHoldBtn = btn;
  btn.classList.add('is-holding');
  orderHoldTimer = setTimeout(() => {
    const id = btn.dataset.id;
    btn.classList.remove('is-holding');
    orderHoldBtn = null;
    if (!id) return;
    try { if (navigator.vibrate) navigator.vibrate(24); } catch (err) {}
    deleteOrder(id);
  }, ORDER_HOLD_MS);
};
document.addEventListener('pointerdown', (e) => {
  const btn = e.target.closest ? e.target.closest('[data-hold="delete-order"]') : null;
  if (!btn) return;
  e.preventDefault();
  startOrderHold(btn);
});
document.addEventListener('pointerup', cancelOrderHold);
document.addEventListener('pointercancel', cancelOrderHold);
document.addEventListener('pointerleave', () => { if (orderHoldBtn) cancelOrderHold(); }, true);

const changeOrderStatus = async (id, status) => {
  try {
    await setOrderStatus(id, status);
    await loadSellerOrders();
    render();
    showToast(T('toast.statusOk'));
  } catch (e) {
    showToast(T('toast.statusFail'));
  }
};

const submitOrder = async () => {
  const nm = $('#nm').value.trim();
  const ph = normalizeDigits($('#ph').value.trim());
  const ad = $('#ad').value.trim();
  const gvCode = ($('#gv')?.value || '').trim();
  const errBox = $('#form-err');
  const honey = ($('#hp')?.value || '').trim();

  /* فخ للبوتات: الحقل ده مخفي ومفروض يفضل فاضي */
  if (honey) return;

  if (!/^01[0125]\d{8}$/.test(ph)) {
    if (errBox) errBox.textContent = T('cart.errPhone');
    return;
  }
  if (!nm || !ad || !gvCode) {
    if (errBox) errBox.textContent = T('cart.errInvalid');
    return;
  }
  if (nm.length > 80 || ad.length > 300) {
    if (errBox) errBox.textContent = T('cart.errInvalid');
    return;
  }

  const items = cartLines().map((l) => ({ product_id: l.p.id, qty: l.qty }));
  if (!items.length) return;

  const orderBtn = document.querySelector('[data-a="order"]');
  if (orderBtn) {
    orderBtn.disabled = true;
    orderBtn.classList.add('is-done');
    orderBtn.textContent = T('cart.thanks');
  }

  /* السيرفر هو اللي بيحدد السعر والإجمالي والشحن */
  const res = await placeOrder({ p_items: items, p_name: nm, p_phone: ph, p_address: ad, p_gov: gvCode });

  if (!res) {
    if (orderBtn) {
      orderBtn.disabled = false;
      orderBtn.classList.remove('is-done');
      orderBtn.textContent = T('cart.confirm');
    }
    showToast(T('toast.orderFail'));
    return;
  }

  const lines = (res.lines || []).map((l) => ({
    t: l.t,
    q: Number(l.q),
    price: Number(l.price),
    total: Number(l.total)
  }));
  const order = {
    no: res.public_ref,
    date: new Date().toLocaleString('ar-EG'),
    nm,
    ph,
    ad,
    gv: govName(gvCode),
    lines,
    itemsText: lines.map((l) => `${l.t} × ${l.q}`).join('، '),
    sub: Number(res.sub),
    ship: Number(res.ship),
    total: Number(res.total)
  };

  state.orders.unshift({ no: order.no, date: order.date, items: order.itemsText, total: order.total, nm, ad });
  state.lastOrder = order;
  state.cart = {};
  state.checkoutForm = { nm: '', ph: '', ad: '', gv: '' };
  state.view = 'invoice';
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  burstConfetti();
  showToast(T('toast.orderOk'));
};

const copyInvoice = async (btn) => {
  const o = state.lastOrder;
  if (!o) return;
  const body = [
    `${T('invoice.title')} #${o.no}`,
    o.date,
    '',
    ...(o.lines || []).map((l) => `${l.t} × ${l.q}: ${money(l.total)}`),
    '',
    `${T('invoice.total')}: ${money(o.total)}`,
    `${o.nm} — ${o.ph}`,
    o.ad
  ].join('\n');
  let ok = false;
  try {
    await navigator.clipboard.writeText(body);
    ok = true;
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = body;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    ta.remove();
  }
  flashLabel(btn, ok ? T('invoice.copied') : T('invoice.copyFail'), 1800);
};

let holdTimer = null;
let holdBtn = null;
const cancelHold = () => {
  clearTimeout(holdTimer);
  if (holdBtn) holdBtn.classList.remove('is-holding');
  holdBtn = null;
};
const startHold = (btn) => {
  holdBtn = btn;
  btn.classList.add('is-holding');
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => {
    const id = btn.dataset.id;
    btn.classList.remove('is-holding');
    holdBtn = null;
    if (!id) return;
    delete state.cart[id];
    saveState();
    render();
    showToast(T('cart.removed'));
  }, 700);
};

document.addEventListener('pointerdown', (e) => {
  const btn = e.target.closest ? e.target.closest('[data-a="remove-hold"]') : null;
  if (!btn) return;
  e.preventDefault();
  startHold(btn);
});
document.addEventListener('pointerup', cancelHold);
document.addEventListener('pointercancel', cancelHold);
document.addEventListener('pointerleave', () => { if (holdBtn) cancelHold(); }, true);

document.addEventListener('input', (e) => {
  const field = e.target.dataset ? e.target.dataset.field : null;
  if (!field) return;
  const active = state.draftLang || 'ar';
  if (field === 'name') {
    state.draft.title_i18n = state.draft.title_i18n || {};
    state.draft.title_i18n[active] = e.target.value;
  } else if (field === 'desc') {
    state.draft.desc_i18n = state.draft.desc_i18n || {};
    state.draft.desc_i18n[active] = e.target.value;
  } else {
    state.draft[field] = e.target.value;
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id !== 'ed-file') return;
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  state.draft.file = file;
  state.draft.preview = URL.createObjectURL(file);
  const visual = document.querySelector('.editor-visual');
  if (visual) visual.innerHTML = `<img src="${state.draft.preview}" alt="">`;
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-a]');
  if (!btn) return;

  const action = btn.dataset.a;
  const id = btn.dataset.id;

  if (['home', 'cart', 'orders', 'account', 'seller'].includes(action)) {
    state.view = action;
    if (String(location.hash).startsWith('#order=')) setHash('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'collection') {
    $('#collection')?.scrollIntoView({ behavior: 'smooth' });
    return;
  } else if (action === 'cat') {
    state.cat = id;
  } else if (action === 'reset-filter') {
    state.cat = 'all';
    $('#q').value = '';
  } else if (action === 'open') {
    state.selectedId = id;
    state.view = 'item';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'add') {
    const isCardBtn = btn.classList.contains('add-btn');
    if (btn.closest('.qty-control')) state.popId = id;
    if (!isCardBtn) flashLabel(btn, T('detail.added'));
    if (isCardBtn && btn.classList.contains('is-added')) return;
    state.cart[id] = (state.cart[id] || 0) + 1;
    showToast(T('toast.added'));
    if (isCardBtn) {
      btn.classList.add('is-added');
      const badge = $('#cart-count');
      if (badge) badge.textContent = cartLines().reduce((sum, line) => sum + line.qty, 0);
      saveState();
      clearTimeout(btn._resetTimer);
      clearTimeout(btn._revertTimer);
      btn.classList.remove('is-reverting');
      btn._resetTimer = setTimeout(() => {
        btn.classList.remove('is-added');
        btn.classList.add('is-reverting');
        btn._revertTimer = setTimeout(() => btn.classList.remove('is-reverting'), 360);
      }, 1100);
      return;
    }
  } else if (action === 'sub') {
    if (state.cart[id]) {
      state.cart[id] -= 1;
      if (state.cart[id] <= 0) delete state.cart[id];
    }
    if (btn.closest('.qty-control')) state.popId = id;
  } else if (action === 'auth-submit') {
    doSignIn();
    return;
  } else if (action === 'auth-close') {
    $('#auth-modal').hidden = true;
    return;
  } else if (action === 'signout') {
    signOut();
    return;
  } else if (action === 'ed-lang') {
    const inputs = document.querySelectorAll('.editor-fields .ed-input');
    inputs.forEach((inp) => {
      const f = inp.dataset.field;
      if (f === 'name') {
        state.draft.title_i18n = state.draft.title_i18n || {};
        state.draft.title_i18n[state.draftLang || 'ar'] = inp.value;
      } else if (f === 'desc') {
        state.draft.desc_i18n = state.draft.desc_i18n || {};
        state.draft.desc_i18n[state.draftLang || 'ar'] = inp.value;
      }
    });
    state.draftLang = btn.dataset.lang;
    render();
    return;
  } else if (action === 'ed-image') {
    const file = $('#ed-file');
    if (file) file.click();
    return;
  } else if (action === 'acc-signin') {
    doCustomerSignIn();
    return;
  } else if (action === 'acc-signup') {
    doCustomerSignUp();
    return;
  } else if (action === 'acc-go-signin') {
    state.authStage = 'signin';
    render();
    return;
  } else if (action === 'acc-resend') {
    resendConfirmation();
    return;
  } else if (action === 'acc-go-signup') {
    state.authStage = 'signup';
    render();
    return;
  } else if (action === 'acc-eye') {
    const pass = $('#acc-pass');
    const pass2 = $('#acc-pass2');
    const show = pass && pass.type === 'password';
    if (pass) pass.type = show ? 'text' : 'password';
    if (pass2) pass2.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', show ? 'true' : 'false');
    btn.setAttribute('aria-label', show ? T('acc.hide') : T('acc.show'));
    return;
  } else if (action === 'cust-signout') {
    state.customer = null;
    state.customerOrders = [];
    state.sellerOrders = [];
    writeCustomer(null);
    render();
    return;
  } else if (action === 'ed-translate') {
    translateDraftToEnglish();
    return;
  } else if (action === 'ed-save') {
    saveDraftProduct();
    return;
  } else if (action === 'seller-refresh') {
    refreshSeller();
    return;
  } else if (action === 'incoming-view') {
    dismissIncoming(true);
    return;
  } else if (action === 'incoming-dismiss') {
    dismissIncoming(false);
    return;
  } else if (action === 'seller-tab') {
    state.sellerTab = btn.dataset.tab === 'new' ? 'new' : 'orders';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'open-order') {
    state.selectedOrderId = btn.dataset.id;
    state.view = 'order';
    setHash('order=' + encodeURIComponent(btn.dataset.id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'order-status') {
    changeOrderStatus(btn.dataset.id, btn.dataset.status);
    return;
  } else if (action === 'invoice-copy') {
    copyInvoice(btn);
    return;
  } else if (action === 'invoice-print') {
    window.print();
    return;
  } else if (action === 'order') {
    submitOrder();
    return;
  } else if (action === 'order-legacy') {
    const nm = $('#nm').value.trim();
    const ph = normalizeDigits($('#ph').value.trim());
    const ad = $('#ad').value.trim();

    if (!nm || !/^01[0125]\d{8}$/.test(ph) || !ad) {
      $('#form-err').textContent = T('cart.errInvalid');
      return;
    }

    const itemsSummary = cartLines().map((l) => `${pTitle(l.p)} × ${l.qty}`).join('، ');
    state.orders.unshift({
      no: orderRef(),
      date: new Date().toLocaleDateString('ar-EG'),
      items: itemsSummary,
      total: cartSubtotal() + shippingCost(),
      nm,
      ad
    });
    state.cart = {};
    state.checkoutForm = { nm: '', ph: '', ad: '' };
    state.view = 'orders';
    showToast(T('toast.orderOk'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveState();
  render();
});

document.addEventListener('input', (e) => {
  if (e.target.id in state.checkoutForm) {
    state.checkoutForm[e.target.id] = e.target.value;
    saveState();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id !== 'gv') return;
  state.checkoutForm.gv = e.target.value;
  saveState();
  render();
});

document.addEventListener('input', (e) => {
  if (e.target.id !== 'q') return;
  checkAccessCode(e.target.value);
  state.view = 'home';
  const wrap = $('#grid-wrap');
  if (wrap) wrap.innerHTML = renderGrid();
  const clear = $('#clear-q');
  if (clear) clear.hidden = !e.target.value.trim();
  const counter = document.querySelector('.toolbar .muted');
  if (counter) counter.textContent = `${esc(T('home.products', { n: visibleCount() }))}`;
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('#clear-q')) return;
  const q = $('#q');
  if (q) {
    q.value = '';
    q.focus();
  }
  const wrap = $('#grid-wrap');
  if (wrap) wrap.innerHTML = renderGrid();
  const clear = $('#clear-q');
  if (clear) clear.hidden = true;
  const counter = document.querySelector('.toolbar .muted');
  if (counter) counter.textContent = `${esc(T('home.products', { n: visibleCount() }))}`;
});

const toggleTheme = (ev) => {
  const apply = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  };
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) {
    apply();
    return;
  }
  const x = ev && ev.clientX != null ? ev.clientX : window.innerWidth - 40;
  const y = ev && ev.clientY != null ? ev.clientY : 40;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const vt = document.startViewTransition(apply);
  vt.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    })
    .catch(() => {});
};

$('#theme-toggle').addEventListener('click', toggleTheme);

document.addEventListener('change', (e) => {
  if (e.target.id === 'sort') {
    state.sort = e.target.value;
    render();
  }
});

/* ---------- اختيار اللغة ---------- */
I18N.init();
const langBtn = $('#lang-btn');
if (langBtn) {
  langBtn.removeAttribute('aria-haspopup');
  langBtn.setAttribute('aria-expanded', 'false');
  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    I18N.setLang(I18N.lang === 'ar' ? 'en' : 'ar');
  });
}
window.onLangChange = () => {
  state.draftLang = I18N.lang;
  render();
  applyTheme();
  if (typeof autoTranslateMissing === 'function') autoTranslateMissing();
};

if (!sbReady()) {
  console.error(
    '[Boda Store] site-config.js ناقص أو القيم فاضية — Supabase متوقف والموقع شغال على الداتا التجريبية بس.'
  );
  markDb('noconfig');
  showStoreWarning(T('config.missing'));
}

(function pickupCustomerFromUrl() {
  try {
    const h = location.hash || '';
    if (h.indexOf('access_token=') === -1) return;
    const p = new URLSearchParams(h.slice(1));
    const access = p.get('access_token');
    if (!access) return;
    const cust = { email: '', access, id: '' };
    state.customer = cust;
    writeCustomer(cust);
    const confirmed = p.get('type') === 'signup';
    history.replaceState(null, '', location.pathname + location.search);
    fetch(SB.url + '/auth/v1/user', { headers: { apikey: SB.key, Authorization: 'Bearer ' + access } })
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (u && u.email) {
          state.customer.email = u.email;
          state.customer.id = u.id || '';
          writeCustomer(state.customer);
          if (confirmed) showToast(T('acc.confirmed'));
          if (state.customer.id) loadCustomerOrders().then(() => render()).catch(() => render());
          else render();
        }
      })
      .catch(() => {});
  } catch (e) {}
})();

state.customer = readCustomer();
if (state.customer && state.customer.email) loadCustomerOrders().then(() => render());

state.session = readSession();
if (state.session && !state.session.access) {
  state.session = null;
  writeSession(null);
}
if ((state.session && state.session.access) || (state.customer && state.customer.access)) {
  refreshOwnerFlag().then(() => render());
}

const setHash = (v) => {
  const next = v ? '#' + v : location.pathname + location.search;
  try {
    history.replaceState(null, '', next);
  } catch (e) {}
};

const hashRaw = location.hash.replace('#', '');
/* لينك مباشر لفاتورة طلب: #order=<id> — بيفتح الفاتورة بعد ما تحمّل الطلبات */
const hashOrder = /^order=(.+)$/.exec(hashRaw);
const hashView = hashOrder ? '' : hashRaw;
if (['home', 'cart', 'orders', 'item', 'account'].includes(hashView)) {
  state.view = hashView;
  if (hashView === 'item') state.selectedId = state.products[0] && state.products[0].id;
}
if (hashOrder) {
  state.selectedOrderId = decodeURIComponent(hashOrder[1]);
  state.view = 'order';
}

render();

Promise.all([loadProducts(), loadRates()])
  .then(() => refreshOwnerFlag())
  .then(() => (isOwner() ? loadSellerOrders() : null))
  .then(() => {
    render();
    autoTranslateMissing();
  })
  .catch(() => render());
