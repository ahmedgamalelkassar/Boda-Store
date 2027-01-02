/* =========================================================
   Boda Store — إعدادات الموقع (غيّر القيم هنا وبس)
   ========================================================= */
window.SITE_CONFIG = {
  SUPABASE_URL: 'https://jssvrhnditwdjnyecftj.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_oRdGc5Kk985FzYLKBzIn1A_8sP4wHa5',
  // إيميلات صاحب المتجر — دول بس اللي بيشوفوا المحرر
  OWNER_EMAILS: [
    'abdallahmahmoud1562007@gmail.com',
    'rassaklelamagdem7a@gmail.com'
  ],
  // متوافق مع الكود القديم
  OWNER_EMAIL: 'abdallahmahmoud1562007@gmail.com',
  // أسعار الشحن لكل محافظة بالجنيه المصري. المفتاح هو كود المحافظة (من قائمة GOVS في script.js).
  // أي محافظة مش مكتوبة هنا بتاخد قيمة DEFAULT.
  // لحد ما الأسعار الحقيقية توصل: كل المحافظات بنفس السعر (60).
  SHIPPING_RATES: {
    DEFAULT: 60
  },
  // رقم واتساب صاحب المتجر بصيغة دولية بدون + وبدون مسافات
  WHATSAPP_NUMBER: '201044563269',
  // كود فتح شاشة الدخول (متخزن كـ SHA-256 مش كنص)
  ACCESS_CODE_SHA256: 'cf812e5b655443f2c8869a36898d613cad53b093553fcfb6c91ae26f0ec5d3e1',
  STORAGE_BUCKET: 'product-images'
};
