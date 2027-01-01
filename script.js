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
}));

const state = {
  products: load('p', seedProducts),
  cart: load('c', {}),
  orders: load('o', []),
  checkoutForm: load('form', { nm: '', ph: '', ad: '' }),
  theme: localStorage.getItem('sq_theme') || 'dark',
  view: 'home',
  cat: 'الكل',
  sort: '',
  selectedId: null,
  editingId: null,
  pendingDeleteId: null
};

const findProduct = (id) => state.products.find((p) => String(p.id) === String(id));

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
  if (toggleBtn) toggleBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
};

/* =========================================================
   3. View Components
   ========================================================= */
const renderShippingBar = () => {
  const sub = cartSubtotal();
  const remaining = Math.max(0, FREE_SHIPPING_MIN - sub);
  const pct = Math.min(100, Math.round((sub / FREE_SHIPPING_MIN) * 100));
  const text =
    sub >= FREE_SHIPPING_MIN
      ? 'تم تفعيل الشحن المجاني لطلبك!'
      : sub === 0
      ? `الشحن مجاني للطلبات من ${money(FREE_SHIPPING_MIN)}`
      : `أضف منتجات بقيمة ${money(remaining)} للحصول على شحن مجاني`;

  return `
    <div class="shipping-banner">
      <div class="muted">${text}</div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    </div>
  `;
};

const renderGrid = () => {
  const q = norm($('#q').value.trim());
  let list = state.products.filter(
    (p) =>
      (state.cat === 'الكل' || p.cat === state.cat) &&
      norm(`${p.t} ${p.d} ${p.cat}`).includes(q)
  );

  if (state.sort === 'up') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'down') list.sort((a, b) => b.price - a.price);

  if (!list.length) {
    return `
      <div class="empty-state">
        <p class="muted">لا توجد منتجات مطابقة لبحثك.</p>
        <button class="btn" data-a="reset-filter">عرض كل المنتجات</button>
      </div>
    `;
  }

  return `
    <div class="grid">
      ${list
        .map(
          (p) => `
        <article class="card">
          <button class="card-pic" data-a="open" data-id="${p.id}" aria-label="تفاصيل ${esc(p.t)}">
            ${esc(p.e)}
          </button>
          <div class="card-meta">
            <span>${esc(p.cat)}</span>
          </div>
          <div class="card-title">${esc(p.t)}</div>
          <div class="card-footer">
            <div class="price">${money(p.price)}</div>
            <button class="btn btn-primary" data-a="add" data-id="${p.id}">أضف للسلة</button>
          </div>
        </article>
      `
        )
        .join('')}
    </div>
  `;
};

const renderHome = () => {
  const cats = ['الكل', ...new Set(state.products.map((p) => p.cat))];
  return `
    ${renderShippingBar()}
    <div class="toolbar">
      <div class="cats">
        ${cats
          .map(
            (c) => `
          <button class="cat-btn ${c === state.cat ? 'active' : ''}" data-a="cat" data-id="${esc(c)}">
            ${esc(c)}
          </button>
        `
          )
          .join('')}
      </div>
      <select id="sort" class="select" aria-label="ترتيب المنتجات">
        <option value="">الترتيب المقترح</option>
        <option value="up" ${state.sort === 'up' ? 'selected' : ''}>الأقل سعرًا</option>
        <option value="down" ${state.sort === 'down' ? 'selected' : ''}>الأعلى سعرًا</option>
      </select>
    </div>
    ${renderGrid()}
  `;
};

const renderItem = () => {
  const p = findProduct(state.selectedId);
  if (!p) {
    return `
      <div class="empty-state">
        <p class="muted">المنتج غير موجود.</p>
        <button class="btn btn-primary" data-a="home">العودة للمتجر</button>
      </div>
    `;
  }
  return `
    <div class="panel">
      <div class="detail-layout">
        <div class="card-pic detail-pic">${esc(p.e)}</div>
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="muted">${esc(p.cat)}</div>
          <h1 class="page-title" style="margin:0">${esc(p.t)}</h1>
          <p class="muted">${esc(p.d || 'لا يوجد وصف مضاف لهذا المنتج.')}</p>
          <div class="price" style="font-size:1.5rem">${money(p.price)}</div>
          <div class="actions-row">
            <button class="btn btn-primary" data-a="add" data-id="${p.id}">أضف للسلة</button>
            <button class="btn" data-a="home">رجوع للمتجر</button>
          </div>
        </div>
      </div>
    </div>
  `;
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
    <h1 class="page-title">لوحة البائع</h1>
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
        <div class="field">
          <label for="p-emoji">رمز تعبيري (Emoji)</label>
          <input id="p-emoji" class="input" value="${esc(editing?.e || '')}" placeholder="📦">
        </div>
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

const render = () => {
  applyTheme();
  const views = {
    home: renderHome,
    item: renderItem,
    cart: renderCart,
    orders: renderOrders,
    admin: renderAdmin
  };
  $('#app').innerHTML = (views[state.view] || renderHome)();
  $('#cart-count').textContent = cartLines().reduce((s, l) => s + l.qty, 0);
  $('#clear-q').hidden = !$('#q').value.trim();
};

/* =========================================================
   4. Event Handlers
   ========================================================= */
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
    state.cart[id] = (state.cart[id] || 0) + 1;
    showToast('تمت الإضافة للسلة');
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
    const eEmoji = $('#p-emoji').value.trim() || '📦';
    const d = $('#p-desc').value.trim();

    if (!t || !(price > 0)) {
      $('#admin-err').textContent = 'اكتب اسم المنتج وسعرًا أكبر من صفر.';
      return;
    }

    if (state.editingId) {
      const idx = state.products.findIndex((p) => String(p.id) === String(state.editingId));
      if (idx > -1) {
        state.products[idx] = { ...state.products[idx], t, price, cat, e: eEmoji, d };
      }
      state.editingId = null;
      showToast('تم تعديل المنتج');
    } else {
      state.products.unshift({ id: Date.now(), t, price, cat, e: eEmoji, d });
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
  render();
});

document.addEventListener('input', (e) => {
  if (e.target.id in state.checkoutForm) {
    state.checkoutForm[e.target.id] = e.target.value;
    saveState();
  }
});

$('#q').addEventListener('input', () => {
  state.view = 'home';
  render();
});

$('#clear-q').addEventListener('click', () => {
  $('#q').value = '';
  render();
});

$('#theme-toggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'sort') {
    state.sort = e.target.value;
    render();
  }
});

render();