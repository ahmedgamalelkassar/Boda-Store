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

const money = (n) => `${Number(n || 0).toLocaleString('ar-EG')} ج.م`;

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

const seedProducts = [
  ['🎧', 'سماعة لاسلكية', 'إلكترونيات', 850, 'صوت نقي وبطارية تدوم طويلًا.'],
  ['📱', 'هاتف ذكي', 'إلكترونيات', 7900, 'شاشة كبيرة وكاميرا مزدوجة.'],
  ['⌚', 'ساعة ذكية', 'إلكترونيات', 1450, 'تتابع خطواتك وإشعاراتك.'],
  ['👟', 'حذاء رياضي', 'أزياء', 990, 'خفيف ومريح للمشي اليومي.'],
  ['👜', 'حقيبة يد', 'أزياء', 620, 'تصميم عملي بجيوب متعددة.'],
  ['👕', 'تيشيرت قطن', 'أزياء', 220, 'قطن ناعم بمقاسات متعددة.'],
  ['☕', 'ماكينة قهوة', 'المنزل', 2300, 'قهوتك جاهزة في دقائق.'],
  ['🍳', 'طقم طهي', 'المنزل', 1750, 'أوانٍ غير لاصقة.'],
  ['💡', 'مصباح مكتب', 'المنزل', 340, 'إضاءة قابلة للتعديل.'],
  ['📚', 'مجموعة روايات', 'كتب', 275, 'ثلاث روايات عربية.']
].map((item, i) => ({
  id: i + 1,
  e: item[0],
  t: item[1],
  cat: item[2],
  price: item[3],
  d: item[4]
})).map((p) => ({ ...p, image: ({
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
})[p.id] || '' }));

const state = {
  products: load('p', seedProducts),
  cart: load('c', {}),
  orders: load('o', []),
  checkoutForm: load('form', { nm: '', ph: '', ad: '' }),
  theme: localStorage.getItem('sq_theme') || 'light',
  view: 'home',
  cat: 'الكل',
  sort: '',
  selectedId: null,
  editingId: null,
  pendingDeleteId: null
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
  return image ? `<img src="${esc(image)}" alt="${esc(p.t)}" loading="lazy" onerror="this.style.display='none';this.parentElement.classList.add('image-fallback')">` : `<span class="product-emoji" aria-hidden="true">${esc(p.e || '✧')}</span>`;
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
  if (toggleBtn) toggleBtn.setAttribute('aria-label', state.theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الليلي');
};

/* =========================================================
   3. View Components
   ========================================================= */
const renderShippingBar = () => {
  const sub = cartSubtotal();
  const remaining = Math.max(0, FREE_SHIPPING_MIN - sub);
  const text =
    sub >= FREE_SHIPPING_MIN
      ? 'تم تفعيل الشحن المجاني لطلبك'
      : sub === 0
      ? `الشحن مجاني للطلبات من ${money(FREE_SHIPPING_MIN)}`
      : `أضف منتجات بقيمة ${money(remaining)} للحصول على شحن مجاني`;
  return `<p class="shipping-line${sub >= FREE_SHIPPING_MIN ? ' is-free' : ''}">${text}</p>`;
};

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
  if (c === 'الكل') return ICON.all;
  if (/إلكترون/.test(c)) return ICON.tech;
  if (/أزياء|ملابس|موضة/.test(c)) return ICON.fashion;
  if (/منزل|أدوات/.test(c)) return ICON.home;
  if (/كتب|كتاب/.test(c)) return ICON.books;
  return ICON.tag;
};

const renderGrid = () => {
  const q = norm(($('#q')?.value || '').trim());
  let list = state.products.filter(
    (p) => (state.cat === 'الكل' || p.cat === state.cat) && norm(`${p.t} ${p.d} ${p.cat}`).includes(q)
  );
  if (state.sort === 'up') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'down') list.sort((a, b) => b.price - a.price);
  if (!list.length)
    return `<div class="empty-state"><p class="muted">لا توجد منتجات مطابقة لبحثك.</p><button class="btn btn-primary" data-a="reset-filter">عرض كل المنتجات</button></div>`;
  return `<div class="grid">${list
    .map(
      (p) => `<article class="card">
        <div class="product-visual">
          <button class="card-pic" data-a="open" data-id="${p.id}" aria-label="تفاصيل ${esc(p.t)}">${productImage(p)}</button>
        </div>
        <div class="card-meta"><span>${esc(p.cat)}</span><span class="tiny-dot">●</span><span>سوقنا</span></div>
        <button class="card-title" data-a="open" data-id="${p.id}">${esc(p.t)}</button>
        <div class="card-footer">
          <div class="price">${money(p.price)}</div>
          <button class="btn add-btn" data-a="add" data-id="${p.id}" aria-label="أضف ${esc(p.t)} إلى السلة"><span class="add-ico plus" aria-hidden="true">+</span><span class="add-ico check" aria-hidden="true">✓</span></button>
        </div>
      </article>`
    )
    .join('')}</div>`;
};

const renderHome = () => {
  const cats = ['الكل', ...new Set(state.products.map((p) => p.cat))];
  const current = ($('#q')?.value || '').trim();
  const hasQuery = Boolean(current);
  const visible = state.products.filter(
    (p) => (state.cat === 'الكل' || p.cat === state.cat) && norm(`${p.t} ${p.d} ${p.cat}`).includes(norm(current))
  ).length;

  return `
    <section class="page-head">
      <h1 class="page-hero-title">${hasQuery ? 'نتائج البحث' : 'سوقنا'}</h1>
      <p class="page-sub">${hasQuery ? 'كل ما يطابق بحثك في مكان واحد' : 'اختيارات تستحقّها'}</p>
    </section>

    <div class="search-pill">
      <span class="search-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10.9" cy="10.9" r="6.6"/><path d="m15.9 15.9 4.3 4.3"/></svg></span>
      <input id="q" class="search-input" type="search" placeholder="ابحث عن منتجات، ماركات..." aria-label="بحث عن منتج" value="${esc(current)}">
      <button id="clear-q" class="clear-btn" type="button" aria-label="مسح البحث" ${hasQuery ? '' : 'hidden'}>×</button>
    </div>

    <div class="chips" role="tablist" aria-label="أقسام المتجر">
      ${cats
        .map(
          (c) => `<button class="chip ${c === state.cat ? 'active' : ''}" data-a="cat" data-id="${esc(c)}" role="tab" aria-selected="${c === state.cat}">${catIcon(c)}<span>${esc(c)}</span></button>`
        )
        .join('')}
    </div>

    ${renderShippingBar()}

    <div class="section-head" id="collection">
      <h2>${hasQuery ? 'نتائج البحث' : 'منتجات مميزة'}</h2>
      <button class="link-btn" data-a="reset-filter">عرض الكل</button>
    </div>

    <div class="toolbar">
      <span class="muted">${visible} منتج</span>
      <select id="sort" class="select" aria-label="ترتيب المنتجات">
        <option value="">الترتيب المقترح</option>
        <option value="up" ${state.sort === 'up' ? 'selected' : ''}>الأقل سعرًا</option>
        <option value="down" ${state.sort === 'down' ? 'selected' : ''}>الأعلى سعرًا</option>
      </select>
    </div>

    <div id="grid-wrap">${renderGrid()}</div>

    <section class="promise-strip">
      <div><span class="promise-icon">✧</span><b>اختيارات منتقاة</b><small>منتجات تستحق اهتمامك</small></div>
      <div><span class="promise-icon">◇</span><b>تجربة سهلة</b><small>تسوّق ببساطة وراحة</small></div>
      <div><span class="promise-icon">↗</span><b>توصيل موثوق</b><small>حتى باب منزلك</small></div>
    </section>
  `;
};

const renderItem = () => {
 const p=findProduct(state.selectedId); if(!p) return `<div class="empty-state"><p class="muted">المنتج غير موجود.</p><button class="btn btn-primary" data-a="home">العودة للمتجر</button></div>`;
 return `<div class="breadcrumb"><button data-a="home">الرئيسية</button><span>/</span><span>${esc(p.cat)}</span><span>/</span><b>${esc(p.t)}</b></div><div class="panel detail-panel"><div class="detail-layout"><div class="detail-visual">${productImage(p)}</div><div class="detail-copy"><span class="eyebrow">${esc(p.cat)} · اختيار سوقنا</span><h1 class="page-title">${esc(p.t)}</h1><p class="detail-description">${esc(p.d||'اختيار مميز من مجموعة سوقنا.')}</p><div class="detail-price">${money(p.price)}</div><div class="detail-assurance"><span>✧</span> اختيار يستحقّ مكانه في يومك</div><div class="actions-row"><button class="btn btn-primary detail-add" data-a="add" data-id="${p.id}">أضف إلى السلة <span>↗</span></button><button class="btn" data-a="home">متابعة التسوق</button></div><div class="detail-benefits"><span>◇ دفع عند الاستلام</span><span>◇ شحن مجاني فوق ١٬٠٠٠ ج.م</span></div></div></div></div>`;
};

const renderCart = () => {
  const items = cartLines();
  if (!items.length) {
    return `
      <div class="empty-state">
        <h2 class="section-title" style="margin:0">سلتك فارغة حاليًا</h2>
        <p class="muted">تصفح المنتجات وأضف ما يعجبك إلى السلة.</p>
        <button class="btn btn-primary" data-a="home">تصفح المنتجات</button>
      </div>
    `;
  }

  const sub = cartSubtotal();
  const ship = shippingCost();
  const total = sub + ship;

  return `
    <h1 class="page-title">سلة التسوق</h1>
    ${renderShippingBar()}
    <div class="panel">
      ${items
        .map(
          ({ p, qty }) => `
        <div class="row">
          <div>
            <strong>${esc(p.e)} ${esc(p.t)}</strong>
            <div class="muted">${money(p.price)} للقطعة</div>
          </div>
          <div class="qty-control">
            <button class="btn" data-a="sub" data-id="${p.id}" aria-label="إنقاص الكمية">−</button>
            <span>${qty}</span>
            <button class="btn" data-a="add" data-id="${p.id}" aria-label="زيادة الكمية">+</button>
          </div>
          <div class="price">${money(p.price * qty)}</div>
        </div>
      `
        )
        .join('')}
      <div class="row">
        <span class="muted">المجموع الفرعي</span>
        <span>${money(sub)}</span>
      </div>
      <div class="row">
        <span class="muted">الشحن</span>
        <span>${ship ? money(ship) : 'مجاني'}</span>
      </div>
      <div class="row">
        <strong>الإجمالي النهائي</strong>
        <strong class="price">${money(total)}</strong>
      </div>
    </div>

    <div class="panel">
      <h2 class="section-title">بيانات التوصيل</h2>
      <div class="form-grid">
        <div class="field">
          <label for="nm">الاسم بالكامل</label>
          <input id="nm" class="input" value="${esc(state.checkoutForm.nm)}" placeholder="مثال: أحمد جمال">
        </div>
        <div class="field">
          <label for="ph">رقم الموبايل (مصري)</label>
          <input id="ph" class="input" value="${esc(state.checkoutForm.ph)}" placeholder="01xxxxxxxxx" inputmode="tel">
        </div>
        <div class="field">
          <label for="ad">العنوان بالتفصيل</label>
          <input id="ad" class="input" value="${esc(state.checkoutForm.ad)}" placeholder="المدينة، الشارع، رقم العمارة">
        </div>
        <div class="muted">طريقة الدفع: الدفع عند الاستلام</div>
        <div id="form-err" class="err-msg" role="alert"></div>
        <div>
          <button class="btn btn-primary" data-a="order">تأكيد الطلب</button>
        </div>
      </div>
    </div>
  `;
};

const renderOrders = () => {
  if (!state.orders.length) {
    return `
      <h1 class="page-title">طلباتي</h1>
      <div class="empty-state">
        <p class="muted">لا توجد طلبات مسجلة بعد.</p>
        <button class="btn btn-primary" data-a="home">ابدأ التسوق</button>
      </div>
    `;
  }
  return `
    <h1 class="page-title">طلباتي</h1>
    ${state.orders
      .map(
        (o) => `
      <div class="panel">
        <div class="row" style="padding-top:0">
          <strong>طلب رقم #${o.no}</strong>
          <span class="muted">${esc(o.date)}</span>
        </div>
        <div class="row">
          <div>
            <div>${esc(o.items)}</div>
            <div class="muted" style="margin-top:4px">التوصيل إلى: ${esc(o.nm)} — ${esc(o.ad)}</div>
          </div>
          <div class="price">${money(o.total)}</div>
        </div>
      </div>
    `
      )
      .join('')}
  `;
};

const renderAdmin = () => {
  const editing = state.editingId ? findProduct(state.editingId) : null;
  return `
    <div class="admin-heading"><span class="eyebrow">إدارة المتجر</span><h1 class="page-title">لوحة البائع</h1><p class="muted">إدارة مجموعتك ومنتجاتك من مكان واحد.</p></div>
    <div class="panel">
      <h2 class="section-title">${editing ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
      <div class="form-grid">
        <div class="field">
          <label for="p-title">اسم المنتج</label>
          <input id="p-title" class="input" value="${esc(editing?.t || '')}" placeholder="مثال: لوحة مفاتيح ميكانيكية">
        </div>
        <div class="field">
          <label for="p-price">السعر (ج.م)</label>
          <input id="p-price" class="input" type="number" min="1" value="${esc(editing?.price || '')}" placeholder="500">
        </div>
        <div class="field">
          <label for="p-cat">القسم</label>
          <input id="p-cat" class="input" value="${esc(editing?.cat || '')}" placeholder="إلكترونيات">
        </div>
        <div class="field"><label for="p-image">رابط صورة المنتج</label><input id="p-image" class="input" type="url" value="${esc(editing?.image || '')}" placeholder="https://..."></div>
        <div class="field"><label for="p-emoji">رمز احتياطي عند عدم وجود صورة</label><input id="p-emoji" class="input" value="${esc(editing?.e || '')}" placeholder="✧"></div>
        <div class="field">
          <label for="p-desc">الوصف</label>
          <input id="p-desc" class="input" value="${esc(editing?.d || '')}" placeholder="وصف مختصر للمنتج">
        </div>
        <div id="admin-err" class="err-msg" role="alert"></div>
        <div class="actions-row">
          <button class="btn btn-primary" data-a="save-product">
            ${editing ? 'حفظ التعديلات' : 'إضافة المنتج'}
          </button>
          ${editing ? `<button class="btn" data-a="cancel-edit">إلغاء</button>` : ''}
        </div>
      </div>
    </div>

    <div class="panel">
      <h2 class="section-title">المنتجات الحالية (${state.products.length})</h2>
      ${state.products
        .map(
          (p) => `
        <div class="row">
          <div>
            <strong>${esc(p.e)} ${esc(p.t)}</strong>
            <div class="muted">${esc(p.cat)} · ${money(p.price)}</div>
          </div>
          <div class="actions-row" style="margin:0">
            <button class="btn" data-a="edit" data-id="${p.id}">تعديل</button>
            <button class="btn btn-danger" data-a="del" data-id="${p.id}">
              ${String(state.pendingDeleteId) === String(p.id) ? 'تأكيد الحذف؟' : 'حذف'}
            </button>
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;
};

const visibleCount = () => {
  const q = norm(($('#q')?.value || '').trim());
  return state.products.filter(
    (p) => (state.cat === 'الكل' || p.cat === state.cat) && norm(`${p.t} ${p.d} ${p.cat}`).includes(q)
  ).length;
};

const syncDock = () => {
  const active = state.view === 'item' ? 'home' : state.view;
  document.querySelectorAll('.dock-item').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.nav === active);
  });
};

const render = () => {
  applyTheme();
  const views = {
    home: renderHome,
    item: renderItem,
    cart: renderCart,
    orders: renderOrders,
    admin: renderAdmin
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

  $('#cart-count').textContent = cartLines().reduce((s, l) => s + l.qty, 0);
  const clear = $('#clear-q');
  if (clear) clear.hidden = !(($('#q')?.value || '').trim());
  syncDock();
};

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-a]');
  if (!btn) return;

  const action = btn.dataset.a;
  const id = btn.dataset.id;

  if (['home', 'cart', 'orders', 'admin'].includes(action)) {
    state.view = action;
    state.pendingDeleteId = null;
    if (action !== 'admin') state.editingId = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'collection') {
    $('#collection')?.scrollIntoView({ behavior: 'smooth' });
    return;
  } else if (action === 'cat') {
    state.cat = id;
  } else if (action === 'reset-filter') {
    state.cat = 'الكل';
    $('#q').value = '';
  } else if (action === 'open') {
    state.selectedId = id;
    state.view = 'item';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'add') {
    const isCardBtn = btn.classList.contains('add-btn');
    if (isCardBtn && btn.classList.contains('is-added')) return;
    state.cart[id] = (state.cart[id] || 0) + 1;
    showToast('تمت الإضافة للسلة');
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
  } else if (action === 'edit') {
    state.editingId = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'cancel-edit') {
    state.editingId = null;
  } else if (action === 'del') {
    if (String(state.pendingDeleteId) !== String(id)) {
      state.pendingDeleteId = id;
      const hashView = location.hash.replace('#', '');
if (['home', 'cart', 'orders', 'admin', 'item'].includes(hashView)) {
  state.view = hashView;
  if (hashView === 'item') state.selectedId = state.products[0] && state.products[0].id;
}

render();
      return;
    }
    state.products = state.products.filter((p) => String(p.id) !== String(id));
    delete state.cart[id];
    if (String(state.editingId) === String(id)) state.editingId = null;
    state.pendingDeleteId = null;
    showToast('تم حذف المنتج');
  } else if (action === 'save-product') {
    const t = $('#p-title').value.trim();
    const price = Number($('#p-price').value);
    const cat = $('#p-cat').value.trim() || 'متنوع';
    const eEmoji = $('#p-emoji').value.trim() || '✧';
    const image = $('#p-image').value.trim();
    const d = $('#p-desc').value.trim();

    if (!t || !(price > 0)) {
      $('#admin-err').textContent = 'اكتب اسم المنتج وسعرًا أكبر من صفر.';
      return;
    }

    if (state.editingId) {
      const idx = state.products.findIndex((p) => String(p.id) === String(state.editingId));
      if (idx > -1) {
        state.products[idx] = { ...state.products[idx], t, price, cat, e: eEmoji, image, d };
      }
      state.editingId = null;
      showToast('تم تعديل المنتج');
    } else {
      state.products.unshift({ id: Date.now(), t, price, cat, e: eEmoji, image, d });
      showToast('تمت إضافة المنتج');
    }
  } else if (action === 'order') {
    const nm = $('#nm').value.trim();
    const ph = normalizeDigits($('#ph').value.trim());
    const ad = $('#ad').value.trim();

    if (!nm || !/^01[0125]\d{8}$/.test(ph) || !ad) {
      $('#form-err').textContent = 'اكتب الاسم والعنوان ورقم موبايل مصري صحيح (11 رقمًا).';
      return;
    }

    const itemsSummary = cartLines().map((l) => `${l.p.t} × ${l.qty}`).join('، ');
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
    showToast('تم تأكيد طلبك بنجاح');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveState();
  const hashView = location.hash.replace('#', '');
if (['home', 'cart', 'orders', 'admin', 'item'].includes(hashView)) {
  state.view = hashView;
  if (hashView === 'item') state.selectedId = state.products[0] && state.products[0].id;
}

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
  state.view = 'home';
  const wrap = $('#grid-wrap');
  if (wrap) wrap.innerHTML = renderGrid();
  const clear = $('#clear-q');
  if (clear) clear.hidden = !e.target.value.trim();
  const counter = document.querySelector('.toolbar .muted');
  if (counter) counter.textContent = `${visibleCount()} منتج`;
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
  if (counter) counter.textContent = `${visibleCount()} منتج`;
});

$('#theme-toggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'sort') {
    state.sort = e.target.value;
    const hashView = location.hash.replace('#', '');
if (['home', 'cart', 'orders', 'admin', 'item'].includes(hashView)) {
  state.view = hashView;
  if (hashView === 'item') state.selectedId = state.products[0] && state.products[0].id;
}

render();
  }
});

const hashView = location.hash.replace('#', '');
if (['home', 'cart', 'orders', 'admin', 'item'].includes(hashView)) {
  state.view = hashView;
  if (hashView === 'item') state.selectedId = state.products[0] && state.products[0].id;
}

render();
