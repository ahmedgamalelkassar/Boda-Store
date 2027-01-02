/* =========================================================
   Boda Store — الترجمة / i18n (ar, en, ru, it)
   ========================================================= */
(function () {
  const LANGS = ['ar', 'en'];
  const META = {
    ar: { name: 'العربية', short: 'ع', dir: 'rtl', locale: 'ar-EG', flag: 'AR' },
    en: { name: 'English', short: 'EN', dir: 'ltr', locale: 'en-GB', flag: 'EN' },
    ru: { name: 'Русский', short: 'RU', dir: 'ltr', locale: 'ru-RU', flag: 'RU' },
    it: { name: 'Italiano', short: 'IT', dir: 'ltr', locale: 'it-IT', flag: 'IT' }
  };

  const DICT = {
    ar: {
      'lang.label': 'اللغة',
      'nav.home': 'الرئيسية',
      'nav.seller': 'الطلبات',
      'nav.orders': 'طلباتي',
      'nav.cart': 'السلة',
      'nav.main': 'التنقل الرئيسي',
      'brand.aria': 'الرئيسية',
      'theme.toggle': 'تبديل المظهر',
      'theme.light': 'الوضع الفاتح',
      'theme.dark': 'الوضع الليلي',
      'home.tagline': 'اختيارات تستحقّها',
      'home.searchPlaceholder': 'ابحث عن منتجات، ماركات...',
      'home.searchAria': 'بحث عن منتج',
      'home.clearSearch': 'مسح البحث',
      'home.results': 'نتائج البحث',
      'home.resultsSub': 'كل ما يطابق بحثك في مكان واحد',
      'home.featured': 'منتجات مميزة',
      'home.viewAll': 'عرض الكل',
      'home.sortAria': 'ترتيب المنتجات',
      'home.sortDefault': 'الترتيب المقترح',
      'home.sortUp': 'الأقل سعرًا',
      'home.sortDown': 'الأعلى سعرًا',
      'home.products': '{n} منتج',
      'home.p1t': 'اختيارات منتقاة',
      'home.p1s': 'منتجات تستحق اهتمامك',
      'home.p2t': 'تجربة سهلة',
      'home.p2s': 'تسوّق ببساطة وراحة',
      'home.p3t': 'توصيل موثوق',
      'home.p3s': 'حتى باب منزلك',
      'empty.storeEmpty': 'مفيش منتجات معروضة حاليًا.',
      'nav.account': 'حسابي',
      'account.title': 'حسابي',
      'account.sub': 'سجّل بإيميلك وهيوصلك كود من ٦ أرقام. الحساب اختياري — تقدر تشتري كزائر من غير تسجيل.',
      'account.sendCode': 'أرسل الكود',
      'account.codeSent': 'بعتنالك كود من ٦ أرقام على {email}. اكتبه هنا:',
      'account.codeSentToast': 'تم إرسال الكود على إيميلك',
      'account.code': 'الكود',
      'account.verify': 'تأكيد',
      'account.changeEmail': 'تغيير الإيميل',
      'account.signedInAs': 'مسجّل دخول بـ',
      'account.signout': 'تسجيل الخروج',
      'account.welcome': 'أهلاً بيك',
      'account.errEmail': 'اكتب إيميل صحيح.',
      'account.errSend': 'مقدرتش أبعت الكود — جرّب تاني.',
      'account.errCode': 'اكتب الكود المكوّن من ٦ أرقام.',
      'account.errVerify': 'الكود غلط أو انتهت صلاحيته.',
      'auth.back': 'رجوع',
      'cart.remove': 'احذف',
      'cart.holdHint': 'اضغط باستمرار للحذف',
      'cart.removed': 'اتشال من السلة',
      'cart.thanks': 'شكرًا!',
      'detail.added': 'اتضاف ✓',
      'invoice.copy': 'نسخ الفاتورة',
      'invoice.copied': 'اتنسخ ✓',
      'invoice.copyFail': 'مقدرتش أنسخ',
      'acc.signinTitle': 'تسجيل الدخول',
      'acc.signinSub': 'ادخل بإيميلك والباسورد.',
      'acc.signupTitle': 'إنشاء حساب',
      'acc.signupSub': 'اعمل حسابك في ثانية — إيميل وباسورد وبس.',
      'acc.email': 'الإيميل',
      'acc.password': 'الباسورد',
      'acc.confirm': 'تأكيد الباسورد',
      'acc.signin': 'دخول',
      'acc.signup': 'إنشاء الحساب',
      'acc.toSignup': 'معندكش حساب؟ اعمل واحد',
      'acc.toSignin': 'عندك حساب؟ ادخل',
      'acc.show': 'إظهار الباسورد',
      'acc.hide': 'إخفاء الباسورد',
      'acc.welcome': 'أهلاً بيك',
      'acc.errEmpty': 'اكتب الإيميل والباسورد.',
      'acc.errEmail': 'اكتب إيميل صحيح.',
      'acc.errPass': 'الباسورد لازم ٦ حروف على الأقل.',
      'acc.errMatch': 'الباسوردين مش زي بعض.',
      'acc.errCreds': 'الإيميل أو الباسورد غلط.',
      'acc.errExists': 'الإيميل ده عليه حساب بالفعل — ادخل بدل ما تعمل حساب جديد.',
      'acc.errConfirm': 'الحساب اتعمل بس محتاج تأكيد الإيميل — فعّل الدخول المباشر أو جرّب تدخل.',
      'acc.errNet': 'حصلت مشكلة في الاتصال — جرّب تاني.',
      'auth.loginTitle': 'تسجيل الدخول',
      'auth.loginSub': 'اكتب إيميلك وهنبعتلك كود تسجيل. الحساب اختياري — تقدر تشتري كزائر في أي وقت.',
      'auth.emailLabel': 'الإيميل',
      'auth.continue': 'متابعة',
      'auth.or': 'أو',
      'auth.guest': 'تسوّق كزائر',
      'auth.myOrders': 'طلباتي',
      'auth.note': 'مفيش رسالة تأكيد — حسابك بيفتح على طول.',
      'auth.changeEmail': 'تغيير الإيميل',
      'auth.otpTitle': 'أكّد إيميلك',
      'auth.otpSub': 'بعتنالك كود من ٦ أرقام على',
      'auth.otpLabel': 'خانة',
      'auth.otpNote': 'مفيش كود في الرسالة؟ افتح اللينك اللي فيها وهيسجّلك دخول على طول.',
      'auth.verifyNow': 'تأكيد ودخول',
      'auth.resend': 'إعادة إرسال الكود',
      'auth.resendIn': 'إعادة الإرسال بعد {s} ث',
      'auth.resendOk': 'بعتنالك كود جديد',
      'auth.hello': 'أهلاً بيك',
      'auth.ordersCount': 'عدد الطلبات',
      'auth.totalSpent': 'إجمالي المشتريات',
      'auth.noOrders': 'مفيش طلبات على الإيميل ده لسه.',
      'auth.signout': 'تسجيل الخروج',
      'auth.ownerPanel': 'لوحة صاحب المتجر',
      'empty.noProducts': 'لا توجد منتجات مطابقة لبحثك.',
      'empty.showAll': 'عرض كل المنتجات',
      'empty.productGone': 'المنتج غير موجود.',
      'empty.cartEmpty': 'سلتك فارغة حاليًا',
      'empty.cartEmptySub': 'تصفح المنتجات وأضف ما يعجبك إلى السلة.',
      'empty.browse': 'تصفح المنتجات',
      'empty.noOrders': 'لا توجد طلبات مسجلة بعد.',
      'empty.startShopping': 'ابدأ التسوق',
      'empty.noInvoice': 'لا توجد فاتورة.',
      'empty.backToStore': 'العودة للمتجر',
      'detail.home': 'الرئيسية',
      'detail.eyebrow': 'اختيار Boda Store',
      'detail.defaultDesc': 'اختيار مميز من مجموعة Boda Store.',
      'detail.assurance': 'اختيار يستحقّ مكانه في يومك',
      'detail.add': 'أضف إلى السلة',
      'detail.continue': 'متابعة التسوق',
      'detail.cod': 'دفع عند الاستلام',
      'detail.freeShip': 'شحن مجاني فوق ١٬٠٠٠ ج.م',
      'cart.title': 'سلة التسوق',
      'cart.perPiece': '{price} للقطعة',
      'cart.decrease': 'إنقاص الكمية',
      'cart.increase': 'زيادة الكمية',
      'cart.subtotal': 'المجموع الفرعي',
      'cart.shipping': 'الشحن',
      'cart.total': 'الإجمالي النهائي',
      'cart.free': 'مجاني',
      'cart.checkoutTitle': 'بيانات التوصيل',
      'cart.name': 'الاسم بالكامل',
      'cart.namePh': 'مثال: أحمد جمال',
      'cart.phone': 'رقم الموبايل (مصري)',
      'cart.phonePh': '01xxxxxxxxx',
      'cart.address': 'العنوان بالتفصيل',
      'cart.addressPh': 'المدينة، الشارع، رقم العمارة',
      'cart.payment': 'طريقة الدفع: الدفع عند الاستلام',
      'cart.confirm': 'تأكيد الطلب',
      'cart.errInvalid': 'اكتب الاسم والعنوان ورقم موبايل مصري صحيح (11 رقمًا).',
      'orders.title': 'طلباتي',
      'orders.orderNo': 'طلب رقم #{n}',
      'orders.deliverTo': 'التوصيل إلى: {name} — {addr}',
      'invoice.title': 'فاتورة',
      'invoice.number': 'رقم الطلب: #{n}',
      'invoice.subtotal': 'المجموع الفرعي',
      'invoice.shipping': 'الشحن',
      'invoice.total': 'الإجمالي',
      'invoice.note': 'سيتم التواصل معك على واتساب أو تليفون لتأكيد الطلب في أقرب وقت.',
      'invoice.print': 'طباعة / حفظ PDF',
      'invoice.whatsapp': 'متابعة على واتساب',
      'invoice.continue': 'متابعة التسوق',
      'seller.title': 'طلبات العملاء',
      'seller.none': 'لا توجد طلبات بعد.',
      'seller.refresh': 'تحديث',
      'seller.count': '{n} طلب',
      'seller.phone': 'الموبايل',
      'seller.address': 'العنوان',
      'seller.items': 'المنتجات',
      'seller.total': 'الإجمالي',
      'seller.markContacted': 'تم التواصل',
      'seller.markDelivered': 'تم التسليم',
      'status.new': 'جديد',
      'status.contacted': 'تم التواصل',
      'status.delivered': 'تم التسليم',
      'editor.title': 'إضافة منتج جديد',
      'editor.add': 'إضافة منتج',
      'editor.signout': 'خروج',
      'editor.pickImage': 'اختيار صورة المنتج',
      'editor.hint': 'اضغط لاختيار صورة من جهازك',
      'editor.name': 'اسم المنتج',
      'editor.price': 'السعر',
      'editor.size': 'المقاس',
      'editor.desc': 'الوصف',
      'editor.save': 'حفظ المنتج',
      'editor.saving': 'بيتحفظ...',
      'editor.needFields': 'اكتب اسم المنتج وسعر أكبر من صفر',
      'editor.langHint': 'اكتب بيانات المنتج بكل لغة. لو سبت لغة فاضية، الزائر بيشوف العربي.',
      'editor.translate': 'اقتراح الترجمة الإنجليزية',
      'editor.translating': 'بيترجم...',
      'editor.translateDone': 'تم اقتراح الترجمة — راجعها وعدّلها لو حبيت',
      'editor.translateFail': 'خدمة الترجمة مش متاحة — اكتب الإنجليزي بنفسك',
      'editor.translateEmpty': 'اكتب الاسم بالعربي الأول',
      'auth.title': 'دخول صاحب المتجر',
      'auth.sub': 'سجّل دخولك بحساب المتجر عشان تقدر تضيف منتجات.',
      'auth.email': 'الإيميل',
      'auth.pass': 'الباسورد',
      'auth.submit': 'دخول',
      'auth.close': 'إغلاق',
      'auth.errEmpty': 'اكتب الإيميل والباسورد.',
      'auth.errNotOwner': 'الحساب ده مش حساب صاحب المتجر.',
      'auth.errWrong': 'الإيميل أو الباسورد غلط.',
      'auth.welcome': 'أهلاً بيك',
      'auth.signedOut': 'تم تسجيل الخروج',
      'toast.productSaved': 'تم حفظ المنتج',
      'toast.productFail': 'مقدرتش أحفظ المنتج',
      'toast.ordersFail': 'مقدرتش أجيب الطلبات',
      'toast.statusOk': 'تم تحديث حالة الطلب',
      'toast.statusFail': 'مقدرش يحدّث الحالة',
      'toast.added': 'تمت الإضافة للسلة',
      'toast.orderOk': 'تم تأكيد طلبك بنجاح',
      'toast.orderLocal': 'تم حفظ الطلب على جهازك، والربط هيتم لما النت يرجع',
      'wa.title': 'أوردر جديد من Boda Store',
      'wa.name': 'الاسم',
      'wa.phone': 'الموبايل',
      'wa.address': 'العنوان',
      'wa.items': 'المنتجات',
      'wa.total': 'الإجمالي',
      'cat.all': 'الكل',
      'search.hint': 'اكتب كلمة من أي لغة: شمس، sun، солнце، sole',
      'config.missing': 'إعدادات المتجر ناقصة (site-config.js) — الاتصال بقاعدة البيانات متوقف مؤقتًا.',
      'db.error': 'تعذّر الاتصال بقاعدة البيانات — بتراجع منتجات محفوظة على جهازك.'
    },

    en: {
      'lang.label': 'Language',
      'nav.home': 'Home',
      'nav.seller': 'Orders',
      'nav.orders': 'My orders',
      'nav.cart': 'Cart',
      'nav.main': 'Main navigation',
      'brand.aria': 'Home',
      'theme.toggle': 'Toggle theme',
      'theme.light': 'Light mode',
      'theme.dark': 'Dark mode',
      'home.tagline': 'Picks worth having',
      'home.searchPlaceholder': 'Search products, brands...',
      'home.searchAria': 'Search for a product',
      'home.clearSearch': 'Clear search',
      'home.results': 'Search results',
      'home.resultsSub': 'Everything that matches, in one place',
      'home.featured': 'Featured products',
      'home.viewAll': 'View all',
      'home.sortAria': 'Sort products',
      'home.sortDefault': 'Recommended',
      'home.sortUp': 'Lowest price',
      'home.sortDown': 'Highest price',
      'home.products': '{n} products',
      'home.p1t': 'Curated picks',
      'home.p1s': 'Things worth your attention',
      'home.p2t': 'Easy experience',
      'home.p2s': 'Shopping made simple',
      'home.p3t': 'Reliable delivery',
      'home.p3s': 'Right to your door',
      'empty.storeEmpty': 'No products yet.',
      'nav.account': 'Account',
      'account.title': 'My account',
      'account.sub': 'Sign in with your email and we will send you a 6-digit code. An account is optional — you can still order as a guest.',
      'account.sendCode': 'Send code',
      'account.codeSent': 'We sent a 6-digit code to {email}. Enter it here:',
      'account.codeSentToast': 'Code sent to your email',
      'account.code': 'Code',
      'account.verify': 'Verify',
      'account.changeEmail': 'Change email',
      'account.signedInAs': 'Signed in as',
      'account.signout': 'Sign out',
      'account.welcome': 'Welcome',
      'account.errEmail': 'Enter a valid email.',
      'account.errSend': 'Could not send the code — try again.',
      'account.errCode': 'Enter the 6-digit code.',
      'account.errVerify': 'Wrong or expired code.',
      'auth.back': 'Back',
      'cart.remove': 'Remove',
      'cart.holdHint': 'Press and hold to remove',
      'cart.removed': 'Removed from cart',
      'cart.thanks': 'Thanks!',
      'detail.added': 'Added ✓',
      'invoice.copy': 'Copy invoice',
      'invoice.copied': 'Copied ✓',
      'invoice.copyFail': 'Could not copy',
      'acc.signinTitle': 'Sign in',
      'acc.signinSub': 'Enter your email and password.',
      'acc.signupTitle': 'Create account',
      'acc.signupSub': 'It takes a second — email and password, that is all.',
      'acc.email': 'Email',
      'acc.password': 'Password',
      'acc.confirm': 'Confirm password',
      'acc.signin': 'Sign in',
      'acc.signup': 'Create account',
      'acc.toSignup': 'No account? Create one',
      'acc.toSignin': 'Already have an account? Sign in',
      'acc.show': 'Show password',
      'acc.hide': 'Hide password',
      'acc.welcome': 'Welcome',
      'acc.errEmpty': 'Enter your email and password.',
      'acc.errEmail': 'Enter a valid email.',
      'acc.errPass': 'Password must be at least 6 characters.',
      'acc.errMatch': 'The passwords do not match.',
      'acc.errCreds': 'Wrong email or password.',
      'acc.errExists': 'That email already has an account — sign in instead.',
      'acc.errConfirm': 'The account was created but needs email confirmation — turn on direct sign-in or try signing in.',
      'acc.errNet': 'Something went wrong — try again.',
      'auth.loginTitle': 'Sign in',
      'auth.loginSub': 'Enter your email and we will send you a sign-in code. An account is optional — you can still order as a guest.',
      'auth.emailLabel': 'Email',
      'auth.continue': 'Continue',
      'auth.or': 'or',
      'auth.guest': 'Shop as guest',
      'auth.myOrders': 'My orders',
      'auth.note': 'No confirmation email — your account works right away.',
      'auth.changeEmail': 'Change email',
      'auth.otpTitle': 'Confirm your email',
      'auth.otpSub': 'We sent a 6-digit code to',
      'auth.otpLabel': 'Digit',
      'auth.otpNote': 'No code in the email? Open the link inside it and you are signed in right away.',
      'auth.verifyNow': 'Verify and sign in',
      'auth.resend': 'Resend the code',
      'auth.resendIn': 'Resend in {s}s',
      'auth.resendOk': 'A new code is on its way',
      'auth.hello': 'Welcome back',
      'auth.ordersCount': 'Orders',
      'auth.totalSpent': 'Total spent',
      'auth.noOrders': 'No orders on this email yet.',
      'auth.signout': 'Sign out',
      'auth.ownerPanel': 'Store owner panel',
      'empty.noProducts': 'No products match your search.',
      'empty.showAll': 'Show all products',
      'empty.productGone': 'This product is no longer available.',
      'empty.cartEmpty': 'Your cart is empty',
      'empty.cartEmptySub': 'Browse the products and add what you like.',
      'empty.browse': 'Browse products',
      'empty.noOrders': 'No orders yet.',
      'empty.startShopping': 'Start shopping',
      'empty.noInvoice': 'No invoice found.',
      'empty.backToStore': 'Back to store',
      'detail.home': 'Home',
      'detail.eyebrow': 'A Boda Store pick',
      'detail.defaultDesc': 'A special pick from the Boda Store collection.',
      'detail.assurance': 'A pick that earns its place in your day',
      'detail.add': 'Add to cart',
      'detail.continue': 'Continue shopping',
      'detail.cod': 'Cash on delivery',
      'detail.freeShip': 'Free shipping over 1,000 EGP',
      'cart.title': 'Shopping cart',
      'cart.perPiece': '{price} each',
      'cart.decrease': 'Decrease quantity',
      'cart.increase': 'Increase quantity',
      'cart.subtotal': 'Subtotal',
      'cart.shipping': 'Shipping',
      'cart.total': 'Total',
      'cart.free': 'Free',
      'cart.checkoutTitle': 'Delivery details',
      'cart.name': 'Full name',
      'cart.namePh': 'e.g. Ahmed Gamal',
      'cart.phone': 'Mobile number (Egypt)',
      'cart.phonePh': '01xxxxxxxxx',
      'cart.address': 'Full address',
      'cart.addressPh': 'City, street, building number',
      'cart.payment': 'Payment: cash on delivery',
      'cart.confirm': 'Place order',
      'cart.errInvalid': 'Enter your name, address and a valid 11-digit Egyptian mobile number.',
      'orders.title': 'My orders',
      'orders.orderNo': 'Order #{n}',
      'orders.deliverTo': 'Delivering to: {name} — {addr}',
      'invoice.title': 'Invoice',
      'invoice.number': 'Order number: #{n}',
      'invoice.subtotal': 'Subtotal',
      'invoice.shipping': 'Shipping',
      'invoice.total': 'Total',
      'invoice.note': 'We will contact you on WhatsApp or by phone to confirm your order shortly.',
      'invoice.print': 'Print / save PDF',
      'invoice.whatsapp': 'Continue on WhatsApp',
      'invoice.continue': 'Continue shopping',
      'seller.title': 'Customer orders',
      'seller.none': 'No orders yet.',
      'seller.refresh': 'Refresh',
      'seller.count': '{n} orders',
      'seller.phone': 'Mobile',
      'seller.address': 'Address',
      'seller.items': 'Products',
      'seller.total': 'Total',
      'seller.markContacted': 'Contacted',
      'seller.markDelivered': 'Delivered',
      'status.new': 'New',
      'status.contacted': 'Contacted',
      'status.delivered': 'Delivered',
      'editor.title': 'Add a new product',
      'editor.add': 'Add product',
      'editor.signout': 'Sign out',
      'editor.pickImage': 'Choose product image',
      'editor.hint': 'Tap to pick an image from your device',
      'editor.name': 'Product name',
      'editor.price': 'Price',
      'editor.size': 'Size',
      'editor.desc': 'Description',
      'editor.save': 'Save product',
      'editor.saving': 'Saving...',
      'editor.needFields': 'Enter a product name and a price above zero',
      'editor.langHint': 'Fill in the product in each language. If one is left empty, visitors see Arabic.',
      'editor.translate': 'Suggest English translation',
      'editor.translating': 'Translating...',
      'editor.translateDone': 'Suggestion ready — review and edit it',
      'editor.translateFail': 'Translation service unavailable — type English yourself',
      'editor.translateEmpty': 'Type the Arabic name first',
      'auth.title': 'Store owner sign-in',
      'auth.sub': 'Sign in with the store account to add products.',
      'auth.email': 'Email',
      'auth.pass': 'Password',
      'auth.submit': 'Sign in',
      'auth.close': 'Close',
      'auth.errEmpty': 'Enter your email and password.',
      'auth.errNotOwner': 'This account is not the store owner.',
      'auth.errWrong': 'Wrong email or password.',
      'auth.welcome': 'Welcome back',
      'auth.signedOut': 'Signed out',
      'toast.productSaved': 'Product saved',
      'toast.productFail': 'Could not save the product',
      'toast.ordersFail': 'Could not load orders',
      'toast.statusOk': 'Order status updated',
      'toast.statusFail': 'Could not update the status',
      'toast.added': 'Added to cart',
      'toast.orderOk': 'Your order is confirmed',
      'toast.orderLocal': 'Order saved on your device; it will sync when the connection is back',
      'wa.title': 'New order from Boda Store',
      'wa.name': 'Name',
      'wa.phone': 'Mobile',
      'wa.address': 'Address',
      'wa.items': 'Products',
      'wa.total': 'Total',
      'cat.all': 'All',
      'search.hint': 'Try a word in any language: sun, شمس, солнце, sole',
      'config.missing': 'Store settings are missing (site-config.js) — the database connection is off.',
      'db.error': 'Could not reach the database — showing products saved on your device.'
    },

    ru: {
      'lang.label': 'Язык',
      'nav.home': 'Главная',
      'nav.seller': 'Заказы',
      'nav.orders': 'Мои заказы',
      'nav.cart': 'Корзина',
      'nav.main': 'Основная навигация',
      'brand.aria': 'Главная',
      'theme.toggle': 'Сменить тему',
      'theme.light': 'Светлая тема',
      'theme.dark': 'Тёмная тема',
      'home.tagline': 'Выбор, который стоит того',
      'home.searchPlaceholder': 'Поиск товаров и брендов...',
      'home.searchAria': 'Поиск товара',
      'home.clearSearch': 'Очистить поиск',
      'home.results': 'Результаты поиска',
      'home.resultsSub': 'Всё, что подходит, в одном месте',
      'home.featured': 'Избранные товары',
      'home.viewAll': 'Показать все',
      'home.sortAria': 'Сортировка товаров',
      'home.sortDefault': 'Рекомендуемые',
      'home.sortUp': 'Сначала дешёвые',
      'home.sortDown': 'Сначала дорогие',
      'home.products': 'Товаров: {n}',
      'home.p1t': 'Отобранные товары',
      'home.p1s': 'Вещи, достойные внимания',
      'home.p2t': 'Простой опыт',
      'home.p2s': 'Покупки без лишних шагов',
      'home.p3t': 'Надёжная доставка',
      'home.p3s': 'Прямо до двери',
      'empty.noProducts': 'По вашему запросу ничего не найдено.',
      'empty.showAll': 'Показать все товары',
      'empty.productGone': 'Товар больше недоступен.',
      'empty.cartEmpty': 'Корзина пока пуста',
      'empty.cartEmptySub': 'Посмотрите товары и добавьте то, что понравится.',
      'empty.browse': 'Смотреть товары',
      'empty.noOrders': 'Заказов пока нет.',
      'empty.startShopping': 'Начать покупки',
      'empty.noInvoice': 'Счёт не найден.',
      'empty.backToStore': 'Вернуться в магазин',
      'detail.home': 'Главная',
      'detail.eyebrow': 'Выбор Boda Store',
      'detail.defaultDesc': 'Особый выбор из коллекции Boda Store.',
      'detail.assurance': 'Выбор, который заслуживает места в вашем дне',
      'detail.add': 'В корзину',
      'detail.continue': 'Продолжить покупки',
      'detail.cod': 'Оплата при получении',
      'detail.freeShip': 'Бесплатная доставка от 1 000 EGP',
      'cart.title': 'Корзина',
      'cart.perPiece': '{price} за штуку',
      'cart.decrease': 'Уменьшить количество',
      'cart.increase': 'Увеличить количество',
      'cart.subtotal': 'Промежуточный итог',
      'cart.shipping': 'Доставка',
      'cart.total': 'Итого',
      'cart.free': 'Бесплатно',
      'cart.checkoutTitle': 'Данные доставки',
      'cart.name': 'Полное имя',
      'cart.namePh': 'например, Ахмед Гамаль',
      'cart.phone': 'Номер мобильного (Египет)',
      'cart.phonePh': '01xxxxxxxxx',
      'cart.address': 'Полный адрес',
      'cart.addressPh': 'Город, улица, номер дома',
      'cart.payment': 'Оплата: при получении',
      'cart.confirm': 'Оформить заказ',
      'cart.errInvalid': 'Введите имя, адрес и правильный 11-значный номер мобильного Египта.',
      'orders.title': 'Мои заказы',
      'orders.orderNo': 'Заказ #{n}',
      'orders.deliverTo': 'Доставка: {name} — {addr}',
      'invoice.title': 'Счёт',
      'invoice.number': 'Номер заказа: #{n}',
      'invoice.subtotal': 'Промежуточный итог',
      'invoice.shipping': 'Доставка',
      'invoice.total': 'Итого',
      'invoice.note': 'Мы свяжемся с вами в WhatsApp или по телефону, чтобы подтвердить заказ.',
      'invoice.print': 'Печать / сохранить PDF',
      'invoice.whatsapp': 'Продолжить в WhatsApp',
      'invoice.continue': 'Продолжить покупки',
      'seller.title': 'Заказы клиентов',
      'seller.none': 'Заказов пока нет.',
      'seller.refresh': 'Обновить',
      'seller.count': 'Заказов: {n}',
      'seller.phone': 'Мобильный',
      'seller.address': 'Адрес',
      'seller.items': 'Товары',
      'seller.total': 'Итого',
      'seller.markContacted': 'Связались',
      'seller.markDelivered': 'Доставлено',
      'status.new': 'Новый',
      'status.contacted': 'Связались',
      'status.delivered': 'Доставлено',
      'editor.title': 'Добавить новый товар',
      'editor.add': 'Добавить товар',
      'editor.signout': 'Выйти',
      'editor.pickImage': 'Выбрать фото товара',
      'editor.hint': 'Нажмите, чтобы выбрать фото с устройства',
      'editor.name': 'Название товара',
      'editor.price': 'Цена',
      'editor.size': 'Размер',
      'editor.desc': 'Описание',
      'editor.save': 'Сохранить товар',
      'editor.saving': 'Сохраняется...',
      'editor.needFields': 'Введите название и цену больше нуля',
      'editor.langHint': 'Заполните товар на каждом языке. Если язык пустой, посетители увидят арабский.',
      'auth.title': 'Вход для владельца магазина',
      'auth.sub': 'Войдите в аккаунт магазина, чтобы добавлять товары.',
      'auth.email': 'Эл. почта',
      'auth.pass': 'Пароль',
      'auth.submit': 'Войти',
      'auth.close': 'Закрыть',
      'auth.errEmpty': 'Введите эл. почту и пароль.',
      'auth.errNotOwner': 'Этот аккаунт не принадлежит владельцу магазина.',
      'auth.errWrong': 'Неверная почта или пароль.',
      'auth.welcome': 'С возвращением',
      'auth.signedOut': 'Вы вышли',
      'toast.productSaved': 'Товар сохранён',
      'toast.productFail': 'Не удалось сохранить товар',
      'toast.ordersFail': 'Не удалось загрузить заказы',
      'toast.statusOk': 'Статус заказа обновлён',
      'toast.statusFail': 'Не удалось обновить статус',
      'toast.added': 'Добавлено в корзину',
      'toast.orderOk': 'Заказ подтверждён',
      'toast.orderLocal': 'Заказ сохранён на устройстве и отправится, когда появится связь',
      'wa.title': 'Новый заказ из Boda Store',
      'wa.name': 'Имя',
      'wa.phone': 'Мобильный',
      'wa.address': 'Адрес',
      'wa.items': 'Товары',
      'wa.total': 'Итого',
      'cat.all': 'Все',
      'search.hint': 'Попробуйте слово на любом языке: солнце, sun, شمس, sole',
      'config.missing': 'Настройки магазина отсутствуют (site-config.js) — подключение к базе данных отключено.',
      'db.error': 'Не удалось связаться с базой данных — показываем товары, сохранённые на устройстве.'
    },

    it: {
      'lang.label': 'Lingua',
      'nav.home': 'Home',
      'nav.seller': 'Ordini',
      'nav.orders': 'I miei ordini',
      'nav.cart': 'Carrello',
      'nav.main': 'Navigazione principale',
      'brand.aria': 'Home',
      'theme.toggle': 'Cambia tema',
      'theme.light': 'Tema chiaro',
      'theme.dark': 'Tema scuro',
      'home.tagline': 'Scelte che meritano',
      'home.searchPlaceholder': 'Cerca prodotti, marchi...',
      'home.searchAria': 'Cerca un prodotto',
      'home.clearSearch': 'Cancella ricerca',
      'home.results': 'Risultati della ricerca',
      'home.resultsSub': 'Tutto ciò che corrisponde, in un posto',
      'home.featured': 'Prodotti in evidenza',
      'home.viewAll': 'Vedi tutto',
      'home.sortAria': 'Ordina i prodotti',
      'home.sortDefault': 'Consigliati',
      'home.sortUp': 'Prezzo più basso',
      'home.sortDown': 'Prezzo più alto',
      'home.products': '{n} prodotti',
      'home.p1t': 'Scelte curate',
      'home.p1s': 'Cose che meritano attenzione',
      'home.p2t': 'Esperienza semplice',
      'home.p2s': 'Acquisti senza complicazioni',
      'home.p3t': 'Consegna affidabile',
      'home.p3s': 'Fino alla tua porta',
      'empty.noProducts': 'Nessun prodotto corrisponde alla ricerca.',
      'empty.showAll': 'Mostra tutti i prodotti',
      'empty.productGone': 'Questo prodotto non è più disponibile.',
      'empty.cartEmpty': 'Il carrello è vuoto',
      'empty.cartEmptySub': 'Sfoglia i prodotti e aggiungi quello che ti piace.',
      'empty.browse': 'Sfoglia i prodotti',
      'empty.noOrders': 'Nessun ordine per ora.',
      'empty.startShopping': 'Inizia a fare acquisti',
      'empty.noInvoice': 'Nessuna fattura trovata.',
      'empty.backToStore': 'Torna al negozio',
      'detail.home': 'Home',
      'detail.eyebrow': 'Una scelta Boda Store',
      'detail.defaultDesc': 'Una scelta speciale dalla collezione Boda Store.',
      'detail.assurance': 'Una scelta che merita un posto nella tua giornata',
      'detail.add': 'Aggiungi al carrello',
      'detail.continue': 'Continua gli acquisti',
      'detail.cod': 'Pagamento alla consegna',
      'detail.freeShip': 'Spedizione gratis sopra 1.000 EGP',
      'cart.title': 'Carrello',
      'cart.perPiece': '{price} cad.',
      'cart.decrease': 'Riduci quantità',
      'cart.increase': 'Aumenta quantità',
      'cart.subtotal': 'Subtotale',
      'cart.shipping': 'Spedizione',
      'cart.total': 'Totale',
      'cart.free': 'Gratis',
      'cart.checkoutTitle': 'Dati di consegna',
      'cart.name': 'Nome completo',
      'cart.namePh': 'es. Ahmed Gamal',
      'cart.phone': 'Numero di cellulare (Egitto)',
      'cart.phonePh': '01xxxxxxxxx',
      'cart.address': 'Indirizzo completo',
      'cart.addressPh': 'Città, via, numero civico',
      'cart.payment': 'Pagamento: alla consegna',
      'cart.confirm': 'Conferma ordine',
      'cart.errInvalid': 'Inserisci nome, indirizzo e un numero egiziano valido di 11 cifre.',
      'orders.title': 'I miei ordini',
      'orders.orderNo': 'Ordine #{n}',
      'orders.deliverTo': 'Consegna a: {name} — {addr}',
      'invoice.title': 'Fattura',
      'invoice.number': 'Numero ordine: #{n}',
      'invoice.subtotal': 'Subtotale',
      'invoice.shipping': 'Spedizione',
      'invoice.total': 'Totale',
      'invoice.note': 'Ti contatteremo su WhatsApp o per telefono per confermare l\'ordine.',
      'invoice.print': 'Stampa / salva PDF',
      'invoice.whatsapp': 'Continua su WhatsApp',
      'invoice.continue': 'Continua gli acquisti',
      'seller.title': 'Ordini dei clienti',
      'seller.none': 'Nessun ordine per ora.',
      'seller.refresh': 'Aggiorna',
      'seller.count': '{n} ordini',
      'seller.phone': 'Cellulare',
      'seller.address': 'Indirizzo',
      'seller.items': 'Prodotti',
      'seller.total': 'Totale',
      'seller.markContacted': 'Contattato',
      'seller.markDelivered': 'Consegnato',
      'status.new': 'Nuovo',
      'status.contacted': 'Contattato',
      'status.delivered': 'Consegnato',
      'editor.title': 'Aggiungi un nuovo prodotto',
      'editor.add': 'Aggiungi prodotto',
      'editor.signout': 'Esci',
      'editor.pickImage': 'Scegli immagine prodotto',
      'editor.hint': 'Tocca per scegliere un\'immagine dal dispositivo',
      'editor.name': 'Nome prodotto',
      'editor.price': 'Prezzo',
      'editor.size': 'Taglia',
      'editor.desc': 'Descrizione',
      'editor.save': 'Salva prodotto',
      'editor.saving': 'Salvataggio...',
      'editor.needFields': 'Inserisci un nome e un prezzo maggiore di zero',
      'editor.langHint': 'Compila il prodotto in ogni lingua. Se una è vuota, i visitatori vedono l\'arabo.',
      'auth.title': 'Accesso proprietario',
      'auth.sub': 'Accedi con l\'account del negozio per aggiungere prodotti.',
      'auth.email': 'Email',
      'auth.pass': 'Password',
      'auth.submit': 'Accedi',
      'auth.close': 'Chiudi',
      'auth.errEmpty': 'Inserisci email e password.',
      'auth.errNotOwner': 'Questo account non è il proprietario del negozio.',
      'auth.errWrong': 'Email o password errati.',
      'auth.welcome': 'Bentornato',
      'auth.signedOut': 'Disconnesso',
      'toast.productSaved': 'Prodotto salvato',
      'toast.productFail': 'Impossibile salvare il prodotto',
      'toast.ordersFail': 'Impossibile caricare gli ordini',
      'toast.statusOk': 'Stato dell\'ordine aggiornato',
      'toast.statusFail': 'Impossibile aggiornare lo stato',
      'toast.added': 'Aggiunto al carrello',
      'toast.orderOk': 'Ordine confermato',
      'toast.orderLocal': 'Ordine salvato sul dispositivo, si sincronizzerà appena torna la connessione',
      'wa.title': 'Nuovo ordine da Boda Store',
      'wa.name': 'Nome',
      'wa.phone': 'Cellulare',
      'wa.address': 'Indirizzo',
      'wa.items': 'Prodotti',
      'wa.total': 'Totale',
      'cat.all': 'Tutti',
      'search.hint': 'Prova una parola in qualsiasi lingua: sole, sun, شمس, солнце',
      'config.missing': 'Impostazioni del negozio mancanti (site-config.js) — connessione al database disattivata.',
      'db.error': 'Impossibile raggiungere il database — mostro i prodotti salvati sul dispositivo.'
    }
  };

  /* ---------- مفاهيم البحث المشتركة بين اللغات ---------- */
  const CONCEPTS = [
    ['شمس', 'شمسية', 'نهار', 'sun', 'sunny', 'солнце', 'солнечный', 'sole', 'solare'],
    ['بحر', 'موج', 'مياه', 'ازرق', 'sea', 'ocean', 'blue', 'море', 'волна', 'синий', 'mare', 'onda', 'blu'],
    ['جمل', 'ابل', 'صحراء', 'بدوي', 'camel', 'desert', 'верблюд', 'пустыня', 'cammello', 'deserto'],
    ['قمر', 'ليل', 'فضي', 'هلال', 'moon', 'night', 'silver', 'луна', 'ночь', 'серебро', 'luna', 'notte', 'argento'],
    ['نخل', 'نخيل', 'واحة', 'palm', 'oasis', 'пальма', 'оазис', 'palma', 'oasi'],
    ['وردة', 'زهرة', 'ورد', 'نبات', 'rose', 'flower', 'plant', 'роза', 'цветок', 'растение', 'rosa', 'fiore', 'pianta'],
    ['ذهب', 'ذهبي', 'اصفر', 'gold', 'golden', 'yellow', 'золото', 'золотой', 'желтый', 'oro', 'dorato', 'giallo'],
    ['سماعة', 'سماعات', 'صوت', 'headphone', 'headphones', 'audio', 'наушники', 'звук', 'cuffie', 'audio'],
    ['ساعة', 'watch', 'часы', 'orologio'],
    ['موبايل', 'هاتف', 'تليفون', 'phone', 'smartphone', 'телефон', 'смартфон', 'telefono', 'cellulare'],
    ['حذاء', 'shoes', 'sneakers', 'обувь', 'кроссовки', 'scarpe', 'sneakers'],
    ['حقيبة', 'شنطة', 'bag', 'сумка', 'borsa'],
    ['قهوة', 'coffee', 'кофе', 'caffè', 'caffe'],
    ['كتب', 'كتاب', 'روايات', 'book', 'books', 'novel', 'книга', 'книги', 'роман', 'libro', 'libri', 'romanzo']
  ];

  const conceptMap = {};
  CONCEPTS.forEach((group) => {
    const all = group.map(normWord);
    all.forEach((w) => {
      conceptMap[w] = conceptMap[w] || [];
      all.forEach((x) => {
        if (!conceptMap[w].includes(x)) conceptMap[w].push(x);
      });
    });
  });

  function normWord(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[ًٌٍَُِّْـ]/g, '')
      .trim();
  }

  let current = 'ar';

  function fromUrl() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      return q && LANGS.includes(q) ? q : null;
    } catch (e) {
      return null;
    }
  }

  function detect() {
    const urlLang = fromUrl();
    if (urlLang) {
      try {
        localStorage.setItem('bodastore.lang', urlLang);
      } catch (e) {}
      return urlLang;
    }
    try {
      const saved = localStorage.getItem('bodastore.lang');
      if (saved && LANGS.includes(saved)) return saved;
    } catch (e) {}
    /* الموقع عربي بالأساس — الزائر يغيّر اللغة بنفسه من السويتشر */
    return 'ar';
  }

  function t(key, vars) {
    const table = DICT[current] || DICT.ar;
    let out = table[key];
    if (out == null) out = DICT.ar[key];
    if (out == null) return key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return out;
  }

  function money(n) {
    const v = Number(n || 0);
    const locale = META[current].locale;
    let num;
    try {
      num = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(v);
    } catch (e) {
      num = String(v);
    }
    return current === 'ar' ? num + ' ج.م' : num + ' EGP';
  }

  function fmtDate(value) {
    const d = value ? new Date(value) : new Date();
    try {
      return new Intl.DateTimeFormat(META[current].locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(d);
    } catch (e) {
      return d.toLocaleDateString();
    }
  }

  function fmtDateTime(value) {
    const d = value ? new Date(value) : new Date();
    try {
      return new Intl.DateTimeFormat(META[current].locale, {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(d);
    } catch (e) {
      return d.toLocaleString();
    }
  }

  /* اختيار نص المنتج حسب اللغة، مع الرجوع للعربي أو أول لغة متاحة */
  function pickText(obj, fallback) {
    if (obj && typeof obj === 'object') {
      if (obj[current] && String(obj[current]).trim()) return obj[current];
      if (obj.ar && String(obj.ar).trim()) return obj.ar;
      for (const l of LANGS) {
        if (obj[l] && String(obj[l]).trim()) return obj[l];
      }
    }
    return fallback || '';
  }

  function expandQuery(word) {
    const w = normWord(word);
    const out = conceptMap[w] ? conceptMap[w].slice() : [];
    if (!out.includes(w)) out.push(w);
    return out;
  }

  function apply(doc) {
    const d = doc || document;
    const meta = META[current];
    d.documentElement.lang = current;
    d.documentElement.dir = meta.dir;
    d.documentElement.setAttribute('data-lang', current);
    d.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    d.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    d.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    d.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });
    const label = d.querySelector('#lang-current');
    if (label) label.textContent = meta.short;
    d.querySelectorAll('[data-lang-opt]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-lang-opt') === current);
    });
    try {
      document.title = 'Boda Store | ' + t('home.tagline');
    } catch (e) {}
  }

  function setLang(lang) {
    if (!LANGS.includes(lang)) return;
    current = lang;
    try {
      localStorage.setItem('bodastore.lang', lang);
    } catch (e) {}
    apply();
    if (typeof window.onLangChange === 'function') window.onLangChange(lang);
  }

  function init() {
    current = detect();
    apply();
  }

  window.I18N = {
    LANGS,
    META,
    get lang() {
      return current;
    },
    t,
    money,
    fmtDate,
    fmtDateTime,
    pickText,
    expandQuery,
    normWord,
    setLang,
    apply,
    init
  };
  window.t = t;
})();
