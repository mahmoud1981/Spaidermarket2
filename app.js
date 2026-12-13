
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const products = [
    { id: 1, name: "سماعات لاسلكية", en: "Wireless headphones", category: "electronics", price: 24.90, currency: "JOD", symbol: "🎧", description: "صوت واضح وتصميم مريح" },
    { id: 2, name: "ساعة ذكية", en: "Smart watch", category: "electronics", price: 39.00, currency: "JOD", symbol: "⌚", description: "تابع نشاطك اليومي" },
    { id: 3, name: "حقيبة يومية", en: "Everyday bag", category: "fashion", price: 18.50, currency: "JOD", symbol: "👜", description: "عملية للاستخدام اليومي" },
    { id: 4, name: "حذاء رياضي", en: "Sport shoes", category: "fashion", price: 32.00, currency: "JOD", symbol: "👟", description: "راحة وأناقة" },
    { id: 5, name: "مصباح مكتبي", en: "Desk lamp", category: "home", price: 12.75, currency: "JOD", symbol: "💡", description: "إضاءة مناسبة للعمل" },
    { id: 6, name: "كوب حراري", en: "Thermal mug", category: "home", price: 8.00, currency: "JOD", symbol: "☕", description: "يحافظ على حرارة مشروبك" },
    { id: 7, name: "لوحة مفاتيح", en: "Keyboard", category: "electronics", price: 21.00, currency: "JOD", symbol: "⌨️", description: "كتابة مريحة وسريعة" },
    { id: 8, name: "نظارة شمسية", en: "Sunglasses", category: "fashion", price: 15.00, currency: "JOD", symbol: "🕶️", description: "تصميم عصري" }
  ];

  const assets = [
    { code: "JOD", name: "الدينار الأردني", en: "Jordanian Dinar", symbol: "JD" },
    { code: "USD", name: "الدولار الأمريكي", en: "US Dollar", symbol: "$" },
    { code: "EUR", name: "اليورو", en: "Euro", symbol: "€" },
    { code: "SAR", name: "الريال السعودي", en: "Saudi Riyal", symbol: "﷼" },
    { code: "AED", name: "الدرهم الإماراتي", en: "UAE Dirham", symbol: "د.إ" },
    { code: "BTC", name: "بيتكوين", en: "Bitcoin", symbol: "₿" }
  ];

  const translations = {
    home: ["الرئيسية", "Home"], market: ["السوق", "Market"], sellers: ["التجار", "Sellers"],
    wallet: ["المحفظة", "Wallet"], login: ["دخول", "Log in"], join: ["انضم الآن", "Join now"],
    eyebrow: ["منصة واحدة • تجار متعددون • خيارات دفع متنوعة", "One platform • Multiple merchants • Flexible payments"],
    heroTitle: ["كل ما تحتاجه،<br><em>في سوق واحد.</em>", "Everything you need,<br><em>in one marketplace.</em>"],
    heroText: ["اكتشف المنتجات والخدمات من تجار متعددين، وأدر مشترياتك وطلباتك من مكان واحد.", "Discover products and services from multiple merchants and manage your orders in one place."],
    browse: ["تصفح السوق", "Browse market"], becomeSeller: ["انضم كتاجر", "Become a seller"],
    available: ["متاح دائماً", "Always available"], currencies: ["عملات مدعومة مبدئياً", "Initial supported currencies"],
    commission: ["عمولة المنصة الافتراضية", "Default platform commission"], marketplace: ["سوقك الرقمي", "Your digital marketplace"],
    secureExperience: ["تجربة تسوق موحدة", "One shopping experience"], discover: ["اكتشف", "Discover"],
    featured: ["منتجات مختارة", "Featured products"], search: ["ابحث عن منتج...", "Search products..."],
    all: ["الكل", "All"], electronics: ["إلكترونيات", "Electronics"], fashion: ["أزياء", "Fashion"],
    homeGoods: ["المنزل", "Home"], forMerchants: ["لأصحاب الأعمال", "For businesses"],
    growBusiness: ["وسّع تجارتك مع Spider Market", "Grow your business with Spider Market"],
    merchantText: ["أنشئ متجرك، أضف منتجاتك، وتابع الطلبات والمبيعات من لوحة تحكم واحدة.", "Create your store, add products, and manage orders and sales from one dashboard."],
    createStore: ["ابدأ كتاجر", "Start selling"], platform: ["المنصة", "Platform"],
    tools: ["أدوات لكل مستخدم", "Tools for everyone"], customerAccount: ["حساب العميل", "Customer account"],
    customerDesc: ["تصفح المنتجات، إدارة السلة، ومتابعة الطلبات.", "Browse products, manage your cart, and track orders."],
    merchantDashboard: ["لوحة التاجر", "Merchant dashboard"],
    merchantDesc: ["إدارة المنتجات والمخزون والطلبات والأرباح.", "Manage products, inventory, orders, and earnings."],
    walletManagement: ["إدارة المحفظة", "Wallet management"],
    walletDesc: ["عرض أرصدة منفصلة وسجل عمليات لكل عملة.", "View separate balances and transaction history for each currency."],
    walletPreview: ["معاينة المحفظة", "Wallet preview"], multiCurrency: ["محفظة متعددة العملات", "Multi-currency wallet"],
    demo: ["بيانات تجريبية", "Demo data"], availableBalance: ["الرصيد المتاح", "Available balance"],
    connectBackend: ["تظهر الأرصدة الفعلية بعد ربط الخادم ومزود الحفظ المرخص.", "Real balances will appear after connecting a backend and a licensed custodian."],
    walletNotice: ["هذه واجهة توضيحية فقط. لا توجد تحويلات أو عمليات حفظ أصول حقيقية في هذه النسخة.", "This is a visual demo only. No real transfers or asset custody are available in this version."],
    rights: ["جميع الحقوق محفوظة.", "All rights reserved."], footerNote: ["نسخة تطوير أولية", "Early development version"],
    fullName: ["الاسم الكامل", "Full name"], email: ["البريد الإلكتروني", "Email address"],
    password: ["كلمة المرور", "Password"], continue: ["متابعة", "Continue"],
    demoForm: ["نموذج واجهة تجريبية؛ لا يتم إنشاء حساب فعلي.", "Demo form only; no real account is created."]
  };

  let language = "ar";
  let activeCategory = "all";
  let cartCount = 0;
  let accountMode = "register";
  const config = window.SPIDER_MARKET_CONFIG || {};
  const backendReady = !!(window.supabase && config.supabaseUrl && config.supabaseAnonKey &&
    !config.supabaseUrl.includes("YOUR_") && !config.supabaseAnonKey.includes("YOUR_"));
  const supabase = backendReady
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      })
    : null;

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function renderProducts() {
    const grid = $("#productGrid");
    if (!grid) return;
    const term = ($("#searchInput")?.value || "").trim().toLocaleLowerCase();
    const filtered = products.filter(product => {
      const categoryMatch = activeCategory === "all" || product.category === activeCategory;
      const text = `${product.name} ${product.en} ${product.description}`.toLocaleLowerCase();
      return categoryMatch && (!term || text.includes(term));
    });

    if (!filtered.length) {
      grid.innerHTML = `<p class="notice">${language === "ar" ? "لا توجد منتجات مطابقة لبحثك." : "No products match your search."}</p>`;
      return;
    }

    grid.innerHTML = filtered.map(product => `
      <article class="product">
        <div class="product-art" aria-hidden="true">${product.symbol}</div>
        <div class="product-info">
          <small>${language === "ar" ? "منتج تجريبي" : "Demo product"}</small>
          <h3>${language === "ar" ? product.name : product.en}</h3>
          <small>${language === "ar" ? product.description : "Sample marketplace listing"}</small>
          <div class="product-bottom">
            <span class="price">${product.price.toFixed(2)} JD</span>
            <button class="add-btn" type="button" data-add="${product.id}">${language === "ar" ? "أضف للسلة" : "Add to cart"}</button>
          </div>
        </div>
      </article>`).join("");
  }

  function renderAssets() {
    const list = $("#assetList");
    if (!list) return;
    list.innerHTML = assets.map(asset => `
      <div class="asset">
        <span class="asset-icon">${asset.symbol}</span>
        <div><b>${asset.code}</b><small>${language === "ar" ? asset.name : asset.en}</small></div>
      </div>`).join("");
  }

  function applyLanguage(nextLanguage) {
    language = nextLanguage;
    const isEnglish = language === "en";
    document.documentElement.lang = language;
    document.documentElement.dir = isEnglish ? "ltr" : "rtl";
    const langButton = $("#langBtn");
    if (langButton) langButton.textContent = isEnglish ? "AR" : "EN";

    $$("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;
      if (translations[key]) element.innerHTML = translations[key][isEnglish ? 1 : 0];
    });
    $$("[data-i18n-placeholder]").forEach(element => {
      const key = element.dataset.i18nPlaceholder;
      if (translations[key]) element.placeholder = translations[key][isEnglish ? 1 : 0];
    });
    renderProducts();
    renderAssets();
  }

  function openDialog(mode) {
    const dialog = $("#accountDialog");
    if (!dialog) return;
    accountMode = mode;
    const isSeller = mode === "seller";
    const isLogin = mode === "login";
    const title = $("#dialogTitle");
    const password = $("#accountPassword");
    const fullNameField = $("#fullNameField");
    const fullNameInput = $("#fullName");
    const merchantFields = $("#merchantFields");
    const businessName = $("#businessName");
    const formHint = $("#formHint");
    if (title) title.textContent = language === "ar"
      ? (isLogin ? "تسجيل الدخول" : isSeller ? "طلب انضمام تاجر" : "إنشاء حساب عميل")
      : (isLogin ? "Log in" : isSeller ? "Merchant application" : "Create customer account");
    if (merchantFields) merchantFields.hidden = !isSeller;
    if (businessName) businessName.required = isSeller;
    if (fullNameField) fullNameField.hidden = isLogin;
    if (fullNameInput) fullNameInput.required = !isLogin;
    if (password) password.autocomplete = isLogin ? "current-password" : "new-password";
    if (formHint) formHint.textContent = backendReady
      ? (language === "ar" ? "بياناتك تُرسل إلى خدمة الحسابات الآمنة. قد يُطلب تأكيد البريد الإلكتروني." : "Your details are sent to secure authentication. Email confirmation may be required.")
      : (language === "ar" ? "الخادم غير مربوط بعد. أضف بيانات Supabase في assets/js/config.js لتفعيل التسجيل الحقيقي." : "Backend is not configured. Add Supabase credentials in assets/js/config.js.");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else showToast(language === "ar" ? "المتصفح لا يدعم نافذة التسجيل." : "Your browser does not support this dialog.");
  }

  async function submitAccount(form) {
    if (!backendReady || !supabase) {
      showToast(language === "ar" ? "لم يتم ربط قاعدة البيانات بعد؛ لم يتم حفظ أي بيانات." : "Database is not connected; no data was saved.");
      return;
    }
    const fullName = $("#fullName")?.value.trim();
    const email = $("#emailAddress")?.value.trim();
    const password = $("#accountPassword")?.value;
    const isSeller = accountMode === "seller";
    const isLogin = accountMode === "login";
    const submit = $("#dialogSubmit");
    if (submit) { submit.disabled = true; submit.textContent = language === "ar" ? "جارٍ التنفيذ..." : "Please wait..."; }
    try {
      let result;
      if (isLogin) {
        result = await supabase.auth.signInWithPassword({ email, password });
      } else {
        const metadata = { full_name: fullName, account_type: isSeller ? "merchant" : "customer" };
        if (isSeller) {
          metadata.business_name = $("#businessName")?.value.trim();
          metadata.contact_phone = $("#contactPhone")?.value.trim() || "";
        }
        result = await supabase.auth.signUp({ email, password, options: { data: metadata } });
      }
      if (result.error) throw result.error;
      const needsConfirmation = !isLogin && !result.data.session;
      showToast(language === "ar"
        ? (needsConfirmation ? "تم استلام التسجيل. تحقق من بريدك لتأكيد الحساب." : isSeller ? "تم إنشاء الحساب وإرسال طلب التاجر للمراجعة." : "تم إنشاء الحساب بنجاح.")
        : (needsConfirmation ? "Registration received. Check your email to confirm." : isSeller ? "Account created; merchant application submitted." : "Account created successfully."));
      $("#accountDialog")?.close();
      form.reset();
    } catch (error) {
      showToast(language === "ar" ? `تعذر إكمال العملية: ${error.message || "خطأ غير معروف"}` : `Could not complete: ${error.message || "Unknown error"}`);
    } finally {
      if (submit) { submit.disabled = false; submit.textContent = language === "ar" ? "متابعة" : "Continue"; }
    }
  }

  document.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      cartCount += 1;
      showToast(language === "ar" ? `تمت إضافة المنتج للسلة التجريبية (${cartCount})` : `Added to demo cart (${cartCount})`);
      return;
    }

    const filterButton = event.target.closest("[data-category]");
    if (filterButton) {
      activeCategory = filterButton.dataset.category;
      $$(".filter").forEach(button => button.classList.toggle("active", button === filterButton));
      renderProducts();
    }
  });

  $("#searchInput")?.addEventListener("input", renderProducts);
  $("#langBtn")?.addEventListener("click", () => applyLanguage(language === "ar" ? "en" : "ar"));
  $("#loginBtn")?.addEventListener("click", () => openDialog("login"));
  $("#registerBtn")?.addEventListener("click", () => openDialog("register"));
  $("#sellerBtn")?.addEventListener("click", () => openDialog("seller"));

  $("#closeDialogBtn")?.addEventListener("click", () => $("#accountDialog")?.close());
  $("#accountDialog")?.addEventListener("click", event => {
    if (event.target === $("#accountDialog")) $("#accountDialog").close();
  });
  $("#accountDialog form")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    submitAccount(form);
  });

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  renderProducts();
  renderAssets();
})();
