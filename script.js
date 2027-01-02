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
const FREE_SHIPPING_MIN = 1000;
const SHIPPING_FEE = 60;

const seedProducts = [];

const state = {
  products: [],
  usingSeed: true,
  cart: load('c', {}),
  orders: load('o', []),
  checkoutForm: load('form', { nm: '', ph: '', ad: '' }),
  theme: localStorage.getItem('sq_theme') || 'light',
  view: 'home',
  cat: 'all',
  sort: '',
  draftLang: 'ar',
  selectedId: null,
  session: null,
  customer: null,
  customerOrders: [],
  otpEmail: '',
  otpStage: 'email',
  otpResendAt: 0,
  sellerOrders: [],
  lastOrder: null,
  draft: { title_i18n: {}, desc_i18n: {}, price: '', size: '', file: null, preview: '' }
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
const OWNER_LIST = (() => {
  const raw = Array.isArray(CFG.OWNER_EMAILS) ? CFG.OWNER_EMAILS : String(CFG.OWNER_EMAILS || CFG.OWNER_EMAIL || '');
  return (Array.isArray(raw) ? raw : String(raw).split(','))
    .map((e) => String(e || '').trim().toLowerCase())
    .filter(Boolean);
})();
const SB = {
  url: String(CFG.SUPABASE_URL || '').replace(/\/$/, ''),
  key: CFG.SUPABASE_ANON_KEY || '',
  owner: OWNER_LIST[0] || '',
  owners: OWNER_LIST,
  bucket: CFG.STORAGE_BUCKET || 'product-images',
  whatsapp: String(CFG.WHATSAPP_NUMBER || '').replace(/[^\d]/g, '')
};

const sbReady = () => Boolean(SB.url && SB.key);
const isOwner = () => {
  const email = state.session && state.session.email ? String(state.session.email).trim().toLowerCase() : '';
  if (!email) return false;
  if (SB.owners.length) return SB.owners.includes(email);
  return Boolean(SB.owner && email === SB.owner);
};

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
  const res = await fetch(SB.url + path, {
    ...opts,
    headers: { apikey: SB.key, 'Content-Type': 'application/json', ...(opts.headers || {}) }
  });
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
      Authorization: 'Bearer ' + state.session.access,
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
    headers: { Authorization: 'Bearer ' + state.session.access, Prefer: 'return=minimal' },
    body: JSON.stringify({
      title: draft.title_i18n.ar || Object.values(draft.title_i18n)[0] || '',
      price: Number(draft.price),
      description: draft.desc_i18n.ar || Object.values(draft.desc_i18n)[0] || '',
      size: draft.size,
      image_url: imageUrl,
      title_i18n: cleanI18n(draft.title_i18n),
      desc_i18n: cleanI18n(draft.desc_i18n)
    })
  });
};

const loadSellerOrders = async () => {
  const rows = await sbCall('/rest/v1/orders?select=*&order=created_at.desc', {
    headers: { Authorization: 'Bearer ' + state.session.access }
  });
  state.sellerOrders = Array.isArray(rows) ? rows : [];
};

const placeOrder = async (order) => {
  try {
    await sbCall('/rest/v1/orders', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + SB.key, Prefer: 'return=minimal' },
      body: JSON.stringify(order)
    });
    return true;
  } catch (err) {
    return false;
  }
};

const setOrderStatus = async (id, status) => {
  await sbCall('/rest/v1/orders?id=eq.' + encodeURIComponent(id), {
    method: 'PATCH',
    headers: { Authorization: 'Bearer ' + state.session.access, Prefer: 'return=minimal' },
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
        </div>
      </div>
      <div class="editor-actions">
        <button class="btn btn-sm ed-translate" type="button" data-a="ed-translate">${esc(T('editor.translate'))}</button>
        <button class="btn btn-primary" type="button" data-a="ed-save">${esc(T('editor.save'))}</button>
      </div>
    </section>
  `;
};

const renderSeller = () => {
  if (!isOwner()) return renderHome();
  const orders = state.sellerOrders || [];
  if (!orders.length) {
    return `
      <h1 class="page-title">${esc(T('seller.title'))}</h1>
      <div class="empty-state">
        <p class="muted">${esc(T('seller.none'))}</p>
        <button class="btn" type="button" data-a="seller-refresh">${esc(T('seller.refresh'))}</button>
      </div>`;
  }
  return `
    <h1 class="page-title">${esc(T('seller.title'))}</h1>
    <div class="toolbar"><span class="muted">${esc(T('seller.count', { n: orders.length }))}</span><button class="link-btn" type="button" data-a="seller-refresh">${esc(T('seller.refresh'))}</button></div>
    ${orders
      .map((o) => {
        const items = Array.isArray(o.items) ? o.items : [];
        const when = o.created_at ? new Date(o.created_at).toLocaleString('ar-EG') : '';
        return `
        <article class="panel order-card">
          <div class="row" style="padding-top:0">
            <strong>${esc(o.customer_name || '')}</strong>
            <span class="muted">${esc(when)}</span>
          </div>
          <div class="row"><span class="muted">${esc(T('seller.phone'))}</span><span dir="ltr">${esc(o.phone || '')}</span></div>
          <div class="row"><span class="muted">${esc(T('seller.address'))}</span><span>${esc(o.address || '')}</span></div>
          <div class="row" style="align-items:flex-start">
            <span class="muted">${esc(T('seller.items'))}</span>
            <span style="text-align:left">${items.map((it) => `${esc(it.t)} × ${esc(it.q)}`).join('<br>')}</span>
          </div>
          <div class="row"><span class="muted">${esc(T('seller.total'))}</span><strong class="price">${money(o.total)}</strong></div>
          <div class="status-row">
            <span class="status-chip status-${esc(o.status || 'new')}">${esc(statusLabel(o.status))}</span>
            <div class="actions-row" style="margin:0">
              <button class="btn btn-sm" type="button" data-a="order-status" data-id="${esc(o.id)}" data-status="contacted">${esc(T('seller.markContacted'))}</button>
              <button class="btn btn-sm" type="button" data-a="order-status" data-id="${esc(o.id)}" data-status="delivered">${esc(T('seller.markDelivered'))}</button>
            </div>
          </div>
        </article>`;
      })
      .join('')}
  `;
};

const waLink = (order) => {
  if (!SB.whatsapp || !order) return '';
  const lines = [
    T('wa.title'),
    T('wa.name') + ': ' + (order.nm || ''),
    T('wa.phone') + ': ' + (order.ph || ''),
    T('wa.address') + ': ' + (order.ad || ''),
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
          <span>${esc(o.ad)}</span>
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

const shippingCost = () => {
  const sub = cartSubtotal();
  if (sub === 0) return 0;
  return sub >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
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
      (p) => `<article class="card">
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

    ${isOwner() ? renderEditor() : ''}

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
 return `<div class="breadcrumb"><button data-a="home">${esc(T('detail.home'))}</button><span>/</span><b>${esc(pTitle(p))}</b></div><div class="panel detail-panel"><div class="detail-layout"><div class="detail-visual">${productImage(p)}</div><div class="detail-copy"><span class="eyebrow">${esc(T('detail.eyebrow'))}</span><h1 class="page-title">${esc(pTitle(p))}</h1><p class="detail-description">${esc(pDesc(p) || T('detail.defaultDesc'))}</p><div class="detail-price">${money(p.price)}</div><div class="detail-assurance"><span>✧</span> ${esc(T('detail.assurance'))}</div><div class="actions-row"><button class="btn btn-primary detail-add" data-a="add" data-id="${p.id}">${esc(T('detail.add'))} <span>↗</span></button><button class="btn" data-a="home">${esc(T('invoice.continue'))}</button></div><div class="detail-benefits"><span>◇ ${esc(T('detail.cod'))}</span><span>◇ ${esc(T('detail.freeShip'))}</span></div></div></div></div>`;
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
            <div class="muted">${esc(T('cart.perPiece', { price: money(p.price) }))}</div>
          </div>
          <div class="qty-control">
            <button class="btn" data-a="sub" data-id="${p.id}" aria-label="${esc(T('cart.decrease'))}">−</button>
            <span>${qty}</span>
            <button class="btn" data-a="add" data-id="${p.id}" aria-label="${esc(T('cart.increase'))}">+</button>
          </div>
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
          <input id="ph" class="input" value="${esc(state.checkoutForm.ph)}" placeholder="01xxxxxxxxx" inputmode="tel">
        </div>
        <div class="field">
          <label for="ad">${esc(T('cart.address'))}</label>
          <input id="ad" class="input" value="${esc(state.checkoutForm.ad)}" placeholder="${esc(T('cart.addressPh'))}">
        </div>
        <div class="muted">${esc(T('cart.payment'))}</div>
        <div id="form-err" class="err-msg" role="alert"></div>
        <div>
          <button class="btn btn-primary" data-a="order">${esc(T('cart.confirm'))}</button>
        </div>
      </div>
    </div>
  `;
};

/* =========================================================
   صفحة تسجيل الدخول الكاملة
   ========================================================= */
let resendTimer = null;
const resendLeft = () => Math.max(0, Math.ceil(((state.otpResendAt || 0) - Date.now()) / 1000));

const authOrbs = () =>
  '<span class="auth-orb a" aria-hidden="true"></span><span class="auth-orb b" aria-hidden="true"></span><span class="auth-orb c" aria-hidden="true"></span>';

const authBackBtn = (action, label) => `
      <button class="auth-back" type="button" data-a="${action}" aria-label="${esc(label)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.6 5.4 8 12l6.6 6.6"/></svg>
        <span>${esc(label)}</span>
      </button>`;

const otpBoxes = () => Array.from(document.querySelectorAll('.otp-box'));
const otpValue = () => otpBoxes().map((b) => b.value || '').join('').replace(/\D/g, '').slice(0, 6);

const syncOtpUi = () => {
  const boxes = otpBoxes();
  const filled = otpValue().length === 6;
  boxes.forEach((b) => b.classList.toggle('is-filled', Boolean(b.value)));
  const btn = document.querySelector('[data-a="cust-verify"]');
  if (btn) btn.disabled = !filled;
};

const startResendCountdown = () => {
  clearInterval(resendTimer);
  const tick = () => {
    const btn = document.getElementById('otp-resend');
    if (!btn) {
      clearInterval(resendTimer);
      return;
    }
    const left = resendLeft();
    btn.disabled = left > 0;
    btn.textContent = left > 0 ? T('auth.resendIn', { s: left }) : T('auth.resend');
    if (left <= 0) clearInterval(resendTimer);
  };
  tick();
  resendTimer = setInterval(tick, 1000);
};

const renderAccountEmail = () => `
  <section class="auth-page" data-stage="email">
    ${authOrbs()}
    <div class="auth-card">
      ${authBackBtn('home', T('auth.back'))}
      <div class="auth-head">
        <div class="auth-mark" aria-hidden="true"><span>B</span></div>
        <h1 class="auth-title">${esc(T('auth.loginTitle'))}</h1>
        <p class="auth-sub">${esc(T('auth.loginSub'))}</p>
      </div>
      <form class="auth-form" id="auth-form" novalidate>
        <label class="auth-label" for="cust-email">${esc(T('auth.emailLabel'))}</label>
        <div class="auth-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.2" width="18" height="13.6" rx="3.2"/><path d="m3.9 7.4 7.1 5.2a1.8 1.8 0 0 0 2 0l7.1-5.2"/></svg>
          <input id="cust-email" class="auth-input" type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="you@example.com" dir="ltr" value="${esc(state.otpEmail || '')}">
        </div>
        <div id="otp-err" class="auth-err" role="alert"></div>
        <button class="auth-btn" type="button" data-a="cust-send">
          <span class="auth-btn-label">${esc(T('auth.continue'))}</span>
          <svg class="auth-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12.4 5.6 6.4 6.4-6.4 6.4"/></svg>
        </button>
      </form>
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

const renderAccountCode = () => `
  <section class="auth-page" data-stage="code">
    ${authOrbs()}
    <div class="auth-card">
      ${authBackBtn('cust-back', T('auth.changeEmail'))}
      <div class="auth-head">
        <div class="auth-mark is-soft" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.2" width="18" height="13.6" rx="3.2"/><path d="m3.9 7.4 7.1 5.2a1.8 1.8 0 0 0 2 0l7.1-5.2"/></svg>
        </div>
        <h1 class="auth-title">${esc(T('auth.otpTitle'))}</h1>
        <p class="auth-sub">${esc(T('auth.otpSub'))}<br><strong class="auth-email-chip" dir="ltr">${esc(state.otpEmail)}</strong></p>
      </div>
      <div class="otp-row" id="otp-row" role="group" aria-label="${esc(T('auth.otpLabel'))}">
        ${[0, 1, 2, 3, 4, 5]
          .map(
            (i) =>
              `<input class="otp-box" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="${i === 0 ? 'one-time-code' : 'off'}" aria-label="${esc(T('auth.otpLabel'))} ${i + 1}">`
          )
          .join('')}
      </div>
      <div id="otp-err" class="auth-err" role="alert"></div>
      <button class="auth-btn" type="button" data-a="cust-verify" disabled>
        <span class="auth-btn-label">${esc(T('auth.verifyNow'))}</span>
      </button>
      <div class="auth-links">
        <button class="auth-ghost" type="button" data-a="cust-resend" id="otp-resend" disabled>${esc(T('auth.resendIn', { s: resendLeft() }))}</button>
      </div>
      <p class="auth-note">${esc(T('auth.otpNote'))}</p>
    </div>
  </section>
`;

const renderAccountHome = (c) => {
  const orders = state.customerOrders || [];
  const initial = String(c.email || '?').trim().charAt(0).toUpperCase();
  const total = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const recent = orders.slice(0, 3);
  return `
  <section class="auth-page" data-stage="home">
    ${authOrbs()}
    <div class="auth-card">
      ${authBackBtn('home', T('auth.back'))}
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
    </div>
  </section>
`;
};

const renderAccount = () => {
  const c = state.customer;
  if (c && c.email) return renderAccountHome(c);
  if (state.otpStage === 'code') return renderAccountCode();
  return renderAccountEmail();
};

const resendCustomerCode = async () => {
  if (resendLeft() > 0 || !state.otpEmail) return;
  const btn = document.getElementById('otp-resend');
  const err = $('#otp-err');
  if (btn) btn.disabled = true;
  try {
    await sendOtp(state.otpEmail);
    state.otpResendAt = Date.now() + 30000;
    startResendCountdown();
    showToast(T('auth.resendOk'));
  } catch (e) {
    if (err) err.textContent = T('account.errSend');
    if (btn) btn.disabled = false;
  }
};

const moveOtpFocus = (box, dir) => {
  const boxes = otpBoxes();
  const i = boxes.indexOf(box);
  const next = boxes[i + dir];
  if (next) next.focus();
};

document.addEventListener('input', (e) => {
  const box = e.target && e.target.closest ? e.target.closest('.otp-box') : null;
  if (!box) return;
  const digits = (box.value || '').replace(/\D/g, '');
  if (digits.length > 1) {
    const boxes = otpBoxes();
    const start = boxes.indexOf(box);
    digits.split('').forEach((d, i) => {
      const b = boxes[start + i];
      if (b) b.value = d;
    });
    const after = boxes[Math.min(start + digits.length, boxes.length - 1)];
    if (after) after.focus();
  } else {
    box.value = digits;
    if (digits) moveOtpFocus(box, 1);
  }
  syncOtpUi();
});

document.addEventListener('keydown', (e) => {
  const box = e.target && e.target.closest ? e.target.closest('.otp-box') : null;
  if (!box) return;
  if (e.key === 'Backspace' && !box.value) {
    e.preventDefault();
    const prev = otpBoxes()[otpBoxes().indexOf(box) - 1];
    if (prev) {
      prev.value = '';
      prev.focus();
      syncOtpUi();
    }
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    moveOtpFocus(box, -1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    moveOtpFocus(box, 1);
  }
});

document.addEventListener('paste', (e) => {
  const box = e.target && e.target.closest ? e.target.closest('.otp-box') : null;
  if (!box) return;
  const text = (e.clipboardData || window.clipboardData).getData('text') || '';
  const digits = text.replace(/\D/g, '').slice(0, 6);
  if (!digits) return;
  e.preventDefault();
  const boxes = otpBoxes();
  digits.split('').forEach((d, i) => {
    if (boxes[i]) boxes[i].value = d;
  });
  const last = boxes[Math.min(digits.length, boxes.length - 1)];
  if (last) last.focus();
  syncOtpUi();
});

document.addEventListener('submit', (e) => {
  if (e.target && e.target.id === 'auth-form') {
    e.preventDefault();
    sendCustomerCode();
  }
});

const renderOrders = () => {
  if (state.customer && state.customerOrders.length) {
    return `
      <h1 class="page-title">${esc(T('orders.title'))}</h1>
      ${state.customerOrders
        .map(
          (o) => `
        <div class="panel">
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
  const active = state.view === 'item' ? 'home' : state.view;
  const sellerTab = document.querySelector('.dock-item[data-nav="seller"]');
  if (sellerTab) sellerTab.hidden = !isOwner();
  document.querySelectorAll('.dock-item').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.nav === active);
  });
};

const render = () => {
  applyTheme();
  if (state.view === 'seller' && !isOwner()) state.view = 'home';
  const views = {
    home: renderHome,
    item: renderItem,
    cart: renderCart,
    orders: renderOrders,
    seller: renderSeller,
    account: renderAccount,
    invoice: renderInvoice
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
  if (state.view === 'account') {
    if (state.otpStage === 'code' && !(state.customer && state.customer.email)) {
      startResendCountdown();
      const firstBox = document.querySelector('.otp-box');
      if (firstBox) firstBox.focus();
    } else {
      clearInterval(resendTimer);
    }
  } else {
    clearInterval(resendTimer);
  }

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
  if (email && isOwner()) email.value = state.session.email;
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

const sendOtp = async (email) => {
  const res = await fetch(SB.url + '/auth/v1/otp', {
    method: 'POST',
    headers: { apikey: SB.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, create_user: true })
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || 'otp failed');
  }
  return true;
};

const verifyOtp = async (email, token) => {
  const res = await fetch(SB.url + '/auth/v1/verify', {
    method: 'POST',
    headers: { apikey: SB.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'email', email, token })
  });
  if (!res.ok) throw new Error('verify failed');
  const data = await res.json();
  if (!data || !data.access_token) throw new Error('no session');
  return { email: (data.user && data.user.email) || email, access: data.access_token, id: data.user && data.user.id };
};

const loadCustomerOrders = async () => {
  if (!state.customer || !state.customer.access) return;
  try {
    const rows = await sbCall('/rest/v1/orders?select=*&order=created_at.desc', {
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
              headers: { Authorization: 'Bearer ' + state.session.access, 'Content-Type': 'application/json' },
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

const sendCustomerCode = async () => {
  const el = $('#cust-email');
  const email = (el && el.value || '').trim().toLowerCase();
  const err = $('#otp-err');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (err) err.textContent = T('account.errEmail');
    return;
  }
  const btn = document.querySelector('[data-a="cust-send"]');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('is-busy');
  }
  try {
    await sendOtp(email);
    state.otpEmail = email;
    state.otpStage = 'code';
    state.otpResendAt = Date.now() + 30000;
    render();
    showToast(T('account.codeSentToast'));
  } catch (e) {
    if (err) err.textContent = T('account.errSend');
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('is-busy');
    }
  }
};

const verifyCustomerCode = async () => {
  const code = otpValue();
  const err = $('#otp-err');
  if (code.length !== 6) {
    if (err) err.textContent = T('account.errCode');
    return;
  }
  const btn = document.querySelector('[data-a="cust-verify"]');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('is-busy');
  }
  try {
    const cust = await verifyOtp(state.otpEmail, code);
    state.customer = cust;
    writeCustomer(cust);
    state.otpStage = 'email';
    await loadCustomerOrders();
    render();
    showToast(T('account.welcome'));
  } catch (e) {
    if (err) err.textContent = T('account.errVerify');
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('is-busy');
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
  const errBox = $('#form-err');

  if (!nm || !/^01[0125]\d{8}$/.test(ph) || !ad) {
    if (errBox) errBox.textContent = T('cart.errInvalid');
    return;
  }

  const lines = cartLines().map((l) => ({ t: pTitle(l.p), q: l.qty, price: l.p.price, total: l.p.price * l.qty }));
  const sub = cartSubtotal();
  const ship = shippingCost();
  const order = {
    no: 1001 + state.orders.length,
    date: new Date().toLocaleString('ar-EG'),
    nm,
    ph,
    ad,
    lines,
    itemsText: lines.map((l) => `${l.t} × ${l.q}`).join('، '),
    sub,
    ship,
    total: sub + ship
  };

  state.orders.unshift({ no: order.no, date: order.date, items: order.itemsText, total: order.total, nm, ad });
  state.lastOrder = order;
  state.cart = {};
  state.checkoutForm = { nm: '', ph: '', ad: '' };
  state.view = 'invoice';
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  const saved = await placeOrder({
    customer_name: nm,
    phone: ph,
    address: ad,
    items: lines,
    total: order.total
  });
  showToast(saved ? T('toast.orderOk') : T('toast.orderLocal'));
};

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

  if (['home', 'cart', 'orders', 'account'].includes(action)) {
    state.view = action;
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
  } else if (action === 'cust-send') {
    sendCustomerCode();
    return;
  } else if (action === 'cust-verify') {
    verifyCustomerCode();
    return;
  } else if (action === 'cust-back') {
    state.otpStage = 'email';
    state.otpResendAt = 0;
    render();
    return;
  } else if (action === 'cust-resend') {
    resendCustomerCode();
    return;
  } else if (action === 'cust-signout') {
    state.customer = null;
    state.customerOrders = [];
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
  } else if (action === 'order-status') {
    changeOrderStatus(btn.dataset.id, btn.dataset.status);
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
      no: 1001 + state.orders.length,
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
const langMenu = $('#lang-menu');
if (langBtn && langMenu) {
  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = langMenu.hidden;
    langMenu.hidden = !open;
    langBtn.setAttribute('aria-expanded', String(open));
  });
  langMenu.querySelectorAll('[data-lang-opt]').forEach((b) => {
    b.addEventListener('click', () => {
      I18N.setLang(b.dataset.langOpt);
      langMenu.hidden = true;
      langBtn.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.lang-wrap')) {
      langMenu.hidden = true;
      langBtn.setAttribute('aria-expanded', 'false');
    }
  });
}
window.onLangChange = () => {
  state.draftLang = I18N.lang;
  render();
  applyTheme();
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
    const cust = { email: '', access };
    state.customer = cust;
    writeCustomer(cust);
    history.replaceState(null, '', location.pathname + location.search);
    fetch(SB.url + '/auth/v1/user', { headers: { apikey: SB.key, Authorization: 'Bearer ' + access } })
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (u && u.email) {
          state.customer.email = u.email;
          writeCustomer(state.customer);
          render();
        }
      })
      .catch(() => {});
  } catch (e) {}
})();

state.customer = readCustomer();
if (state.customer && state.customer.email) loadCustomerOrders().then(() => render());

state.session = readSession();
if (state.session && !isOwner()) {
  state.session = null;
  writeSession(null);
}

const hashView = location.hash.replace('#', '');
if (['home', 'cart', 'orders', 'item', 'account'].includes(hashView)) {
  state.view = hashView;
  if (hashView === 'item') state.selectedId = state.products[0] && state.products[0].id;
}

render();

loadProducts()
  .then(() => (isOwner() ? loadSellerOrders() : null))
  .then(() => {
    render();
    autoTranslateMissing();
  })
  .catch(() => render());
