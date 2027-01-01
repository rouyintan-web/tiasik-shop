'use strict';

const DATA_LIMITS = { products: 500, cartLines: 100, orders: 1000, wishlist: 500, orderItems: 100 };
const startupWarnings = [];

const STORAGE_KEYS = {
  state: 'tiasik_storefront_state_v3',
  products: 'tiasik_products_v1',
  cart: 'tiasik_cart_v1',
  wishlist: 'tiasik_wishlist_v1',
  orders: 'tiasik_demo_orders_v1',
  settings: 'tiasik_store_settings_v1'
};

// Font presets use local fonts available on the visitor's device. No remote font/CDN requests.
const FONT_STACKS = Object.freeze({
  vazirmatn: "Vazirmatn, 'Segoe UI', 'Noto Sans Arabic', Tahoma, Arial, sans-serif",
  segoe: "'Segoe UI', 'Noto Sans Arabic', Tahoma, Arial, sans-serif",
  tahoma: "Tahoma, 'Noto Sans Arabic', Arial, sans-serif",
  system: "system-ui, 'Noto Sans Arabic', Tahoma, Arial, sans-serif",
  arial: "Arial, Tahoma, 'Noto Sans Arabic', sans-serif",
  noto: "'Noto Sans Arabic', 'Noto Naskh Arabic', Tahoma, Arial, sans-serif",
  trebuchet: "'Trebuchet MS', Tahoma, 'Noto Sans Arabic', Arial, sans-serif",
  georgia: "Georgia, 'Noto Naskh Arabic', Tahoma, serif",
  times: "'Times New Roman', 'Noto Naskh Arabic', Tahoma, serif",
  palatino: "'Palatino Linotype', 'Noto Naskh Arabic', Tahoma, serif"
});

const FONT_LABELS = Object.freeze({
  vazirmatn: 'وزیرمتن — مدرن و فارسی‌خوان',
  segoe: 'Segoe UI — مدرن و ساده',
  tahoma: 'Tahoma — خوانا و آشنا',
  system: 'System UI — هماهنگ با دستگاه',
  arial: 'Arial — ساده و عمومی',
  noto: 'Noto Sans Arabic — مناسب متن فارسی و عربی',
  trebuchet: 'Trebuchet MS — نرم و امروزی',
  georgia: 'Georgia — کلاسیک و شکیل',
  times: 'Times New Roman — رسمی و کتابی',
  palatino: 'Palatino Linotype — ظریف و ادبی'
});

const defaultSettings = {
  storeName: 'TIASIK',
  tagline: 'STYLE, YOUR WAY',
  heroLine1: 'استایل تو،',
  heroLine2: 'قانون توست.',
  heroDescription: 'انتخاب‌هایی برای هر روز؛ ساده، خوش‌ساخت و ماندگار. سبک خودت را پیدا کن و با خیال راحت انتخاب کن.',
  phone: '[شماره تماس فروشگاه]',
  email: '',
  address: '[نشانی فروشگاه]',
  accentColor: '#c3a36c',
  backgroundColor: '#f7f6f1',
  fontFamily: 'vazirmatn',
  cardStyle: 'soft',
  themeMode: 'light',
  logoImage: '',
  heroImage: ''
};

const seedProducts = [
  {id:'p01',title:'مانتو لینن آوید',category:'پوشاک',price:1890000,oldPrice:2290000,stock:12,badge:'پرفروش',rating:4.8,colors:['#d2c4ad','#303a32','#b9a08a'],sizes:['S','M','L','XL'],image:'assets/product-coat.svg',tryOnType:'outerwear',description:'مانتوی سبک و خوش‌فرم از پارچه لینن، مناسب استفاده روزمره و استایل مینیمال. امکان انتخاب سایز و رنگ وجود دارد.'},
  {id:'p02',title:'کیف دوشی آرتا',category:'کیف و کفش',price:2450000,oldPrice:0,stock:8,badge:'جدید',rating:4.9,colors:['#8c5b3e','#1f2824','#cdbb9c'],sizes:['فری‌سایز'],image:'assets/product-bag.svg',description:'کیف دوشی با فرم جمع‌وجور و طراحی ساده؛ انتخابی کاربردی برای استفاده روزانه.'},
  {id:'p03',title:'تیشرت مینیمال نوا',category:'پوشاک',price:790000,oldPrice:0,stock:24,badge:'محبوب',rating:4.7,colors:['#e8e5dc','#202a24','#b7aaa0'],sizes:['S','M','L','XL'],image:'assets/product-tshirt.svg',tryOnType:'top',description:'تیشرت مینیمال با برش راحت و پارچه لطیف؛ مناسب ست‌کردن با استایل روزمره.'},
  {id:'p04',title:'کتانی روزمره رِی',category:'کیف و کفش',price:3190000,oldPrice:3590000,stock:6,badge:'تخفیف ویژه',rating:4.8,colors:['#edeae1','#89918b'],sizes:['37','38','39','40','41','42'],image:'assets/product-sneaker.svg',description:'کتانی روزمره با طراحی اسپرت و زیره منعطف؛ مناسب پیاده‌روی و استفاده روزانه.'},
  {id:'p05',title:'عینک آفتابی آسا',category:'اکسسوری',price:1190000,oldPrice:0,stock:15,badge:'منتخب',rating:4.6,colors:['#252b27','#8b6b4c'],sizes:['فری‌سایز'],image:'assets/product-glasses.svg',description:'عینک آفتابی با فریم خوش‌فرم و طراحی ساده که به‌راحتی با استایل‌های مختلف هماهنگ می‌شود.'},
  {id:'p06',title:'شومیز کتان مانا',category:'پوشاک',price:1590000,oldPrice:0,stock:10,badge:'جدید',rating:4.9,colors:['#eee9dc','#9caa9e','#b58d78'],sizes:['S','M','L'],image:'assets/product-shirt.svg',tryOnType:'top',description:'شومیز کتان سبک با برش آزاد؛ مناسب استایل روزانه و نیمه‌رسمی.'},
  {id:'p07',title:'ساعت مینیمال تایم',category:'اکسسوری',price:2790000,oldPrice:0,stock:5,badge:'منتخب',rating:4.7,colors:['#d5bd8e','#222b26'],sizes:['فری‌سایز'],image:'assets/product-watch.svg',description:'ساعت با طراحی مینیمال و صفحه خوانا؛ مناسب استفاده روزمره و هدیه.'},
  {id:'p08',title:'شلوار پارچه‌ای رُزا',category:'پوشاک',price:1790000,oldPrice:1990000,stock:9,badge:'پرفروش',rating:4.8,colors:['#343c35','#d5cbbb','#777b78'],sizes:['S','M','L','XL'],image:'assets/product-pants.svg',tryOnType:'pants',description:'شلوار پارچه‌ای خوش‌دوخت با فرم آزاد و رنگ‌های کاربردی؛ مناسب استایل مینیمال.'}
];

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const fa = value => Number(value || 0).toLocaleString('fa-IR');
const money = value => `${fa(value)} تومان`;
const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch (error) { console.warn(`Could not read ${key}`, error); return fallback; }
};
function loadInitialSnapshot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.state);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return {
          products: parsed.products ?? seedProducts,
          cart: parsed.cart ?? [],
          wishlist: parsed.wishlist ?? [],
          orders: parsed.orders ?? [],
          settings: {...defaultSettings, ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {})}
        };
      }
    }
  } catch (error) { console.warn('Could not read consolidated TIASIK state; falling back to legacy data.', error); }
  // One-time compatibility path for data created by older TIASIK versions.
  return {
    products: readStore(STORAGE_KEYS.products, seedProducts),
    cart: readStore(STORAGE_KEYS.cart, []),
    wishlist: readStore(STORAGE_KEYS.wishlist, []),
    orders: readStore(STORAGE_KEYS.orders, []),
    settings: {...defaultSettings, ...readStore(STORAGE_KEYS.settings, {})}
  };
}

function persistSnapshot(snapshot) {
  try {
    // One localStorage key makes each state commit atomic at the storage API level:
    // if quota/security blocks setItem, the prior complete snapshot remains intact.
    localStorage.setItem(STORAGE_KEYS.state, JSON.stringify({
      version: 3,
      products: snapshot.products,
      cart: snapshot.cart,
      wishlist: snapshot.wishlist,
      orders: snapshot.orders,
      settings: snapshot.settings
    }));
    // Legacy keys are removed only after the consolidated snapshot was committed.
    for (const key of [STORAGE_KEYS.products, STORAGE_KEYS.cart, STORAGE_KEYS.wishlist, STORAGE_KEYS.orders, STORAGE_KEYS.settings]) {
      try { localStorage.removeItem(key); } catch (cleanupError) { console.warn(`Legacy key cleanup skipped: ${key}`, cleanupError); }
    }
    return true;
  } catch (error) {
    console.error('Could not persist TIASIK demo data', error);
    toast('ذخیره انجام نشد؛ فضای مرورگر یا دسترسی ذخیره‌سازی کافی نیست. تغییرات اعمال نشدند.');
    return false;
  }
}
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalizeDigits = value => String(value ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const normalizeIranPhone = value => normalizeDigits(value).replace(/[\s-]/g, '');

const safeImageValue = value => {
  const raw = String(value ?? '').trim();
  if (!raw) return 'assets/product-placeholder.svg';
  if (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(raw) && raw.length <= 1500000) return raw;
  if (raw.length <= 2048 && /^https:\/\/[^\s<>"']+$/i.test(raw)) return raw;
  if (/^assets\/[a-z0-9_-]+\.(?:svg|png|jpe?g|webp|gif)$/i.test(raw)) return raw;
  if (/^\/(?!\/)[a-z0-9_-]+\.(?:svg|png|jpe?g|webp|gif)$/i.test(raw)) return raw;
  return 'assets/product-placeholder.svg';
};
const asList = value => String(value ?? '').split(',').map(item => item.trim()).filter(Boolean).slice(0, 20);
const safeTryOnImage = value => {
  const raw = String(value ?? '').trim();
  if (!raw || raw.length > 240 || raw.includes('\\')) return '';
  const segments = raw.split('/');
  if (segments.some(segment => !segment || segment === '.' || segment === '..')) return '';
  if (/^assets\/[a-z0-9_/-]+\.(?:png|webp)$/i.test(raw)) return raw;
  return '';
};
function applyStoreSettings() {
  const themeMode = settings.themeMode === 'dark' ? 'dark' : 'light';
  document.body.dataset.theme = themeMode;
  document.documentElement.style.colorScheme = themeMode;
  const themeToggle = $('#themeToggleBtn');
  const themeIcon = $('#themeToggleIcon');
  if (themeToggle) {
    const nextLabel = themeMode === 'dark' ? 'فعال‌کردن حالت روشن' : 'فعال‌کردن حالت تاریک';
    themeToggle.setAttribute('aria-label', nextLabel);
    themeToggle.title = nextLabel;
  }
  if (themeIcon) themeIcon.textContent = themeMode === 'dark' ? '☀' : '☾';
  const themeMeta = $('meta[name="theme-color"]');
  if (themeMeta) themeMeta.content = themeMode === 'dark' ? '#071510' : '#f5f8f5';
  const color = /^#[0-9a-f]{6}$/i.test(settings.accentColor) ? settings.accentColor : defaultSettings.accentColor;
  document.documentElement.style.setProperty('--gold', color);
  document.documentElement.style.setProperty('--gold-light', `${color}55`);
  const bg = /^#[0-9a-f]{6}$/i.test(settings.backgroundColor) ? settings.backgroundColor : defaultSettings.backgroundColor;
  document.documentElement.style.setProperty('--store-background', bg);
  const selectedFontStack = FONT_STACKS[settings.fontFamily] || FONT_STACKS.vazirmatn;
  document.documentElement.style.setProperty('--store-font', selectedFontStack);
  document.documentElement.style.setProperty('--font', selectedFontStack);
  document.body.dataset.cardStyle = ['soft','sharp','minimal'].includes(settings.cardStyle) ? settings.cardStyle : 'soft';
  $$('.brand-mark').forEach(img => { img.src = safeImageValue(settings.logoImage || 'assets/tiasik-mark.svg'); img.style.display = 'block'; });
  const heroImage = $('.hero-image');
  if (heroImage) heroImage.src = safeImageValue(settings.heroImage || 'assets/hero-fashion.svg');
  document.title = `${settings.storeName} | فروشگاه اینترنتی`;
  const metaDescription = $('meta[name="description"]');
  if (metaDescription) metaDescription.content = `${settings.storeName}؛ ${settings.heroDescription}`;
  $$('.brand').forEach(el => el.setAttribute('aria-label', `${settings.storeName}، صفحه اصلی`));
  const aboutNav = $('.main-nav a[href="#about"]');
  if (aboutNav) aboutNav.textContent = `درباره ${settings.storeName}`;
  $$('.brand-word').forEach(el => {
    el.innerHTML = `${escapeHtml(settings.storeName)}<span class="brand-dot">.</span><small>${escapeHtml(settings.tagline)}</small>`;
  });
  const heroTitle = $('.hero-copy h1');
  if (heroTitle) heroTitle.innerHTML = `${escapeHtml(settings.heroLine1)}<br><em>${escapeHtml(settings.heroLine2)}</em>`;
  const heroDesc = $('.hero-copy > p');
  if (heroDesc) heroDesc.textContent = settings.heroDescription;
  const footerCaption = $('.footer-brand > p');
  if (footerCaption) footerCaption.textContent = settings.heroDescription;
  const footerCopyright = $('.footer-bottom > span:first-child');
  if (footerCopyright) footerCopyright.textContent = `© ${new Date().toLocaleDateString('fa-IR', {year:'numeric'})} ${settings.storeName} — تمامی حقوق محفوظ است.`;
  const phone = $('.contact-details > div:nth-child(1) strong');
  const email = $('.contact-details > div:nth-child(2) strong');
  const address = $('.contact-details > div:nth-child(3) strong');
  if (phone) phone.textContent = settings.phone || defaultSettings.phone;
  if (email) email.textContent = settings.email || '[ایمیل پشتیبانی]';
  if (address) address.textContent = settings.address || defaultSettings.address;
  const aboutTitle = $('.about-copy h2');
  if (aboutTitle && settings.storeName !== 'TIASIK') aboutTitle.setAttribute('aria-label', `درباره ${settings.storeName}`);
}
function fillStoreSettingsForm() {
  const form = $('#storeSettingsForm');
  if (!form) return;
  Object.entries({...defaultSettings, ...settings}).forEach(([key, value]) => {
    if (form.elements[key]) form.elements[key].value = value;
  });
  form.elements.logoUpload.value = '';
  form.elements.heroUpload.value = '';
  form.elements.clearLogo.checked = false;
  form.elements.clearHero.checked = false;
  renderAppearancePreview();
}

function renderAppearancePreview(event) {
  const form = $('#storeSettingsForm');
  const preview = $('#appearancePreview');
  if (!form || !preview) return;
  const value = name => String(form.elements[name]?.value ?? '');
  const accent = /^#[0-9a-f]{6}$/i.test(value('accentColor')) ? value('accentColor') : defaultSettings.accentColor;
  const background = /^#[0-9a-f]{6}$/i.test(value('backgroundColor')) ? value('backgroundColor') : defaultSettings.backgroundColor;
  const selectedFont = value('fontFamily');
  preview.style.setProperty('--preview-accent', accent);
  preview.style.setProperty('--preview-background', background);
  $('.appearance-preview-store', preview)?.style.setProperty('--preview-font', FONT_STACKS[selectedFont] || FONT_STACKS.vazirmatn);
  const fontLabel = $('#appearancePreviewFontName');
  if (fontLabel) fontLabel.textContent = `فونت انتخاب‌شده: ${FONT_LABELS[selectedFont] || FONT_LABELS.vazirmatn}`;
  const previewStore = $('.appearance-preview-store', preview);
  if (previewStore) previewStore.dataset.cardStyle = ['soft','sharp','minimal'].includes(value('cardStyle')) ? value('cardStyle') : 'soft';
  $('#appearancePreviewName').textContent = value('storeName') || 'نام فروشگاه';
  $('#appearancePreviewTagline').textContent = value('tagline') || 'شعار فروشگاه';
  $('#appearancePreviewHeadline').textContent = `${value('heroLine1') || 'عنوان اول'} ${value('heroLine2') || 'عنوان دوم'}`;
  $('#appearancePreviewDescription').textContent = value('heroDescription') || 'توضیح کوتاه فروشگاه در این قسمت نمایش داده می‌شود.';
  const loadPreview = (field, clearField, image, saved, fallback) => {
    const fileInput = form.elements[field];
    if (event?.target === fileInput && fileInput.files?.[0]) form.elements[clearField].checked = false;
    const file = fileInput?.files?.[0];
    if (form.elements[clearField].checked) { image.src = fallback; return; }
    if (event?.target === fileInput && file) {
      // Do not read large or unsupported files into memory just to preview them.
      if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 1024 * 1024) {
        image.src = saved || fallback;
        return;
      }
      const reader = new FileReader();
      reader.onload = () => { image.src = String(reader.result); };
      reader.onerror = () => { image.src = saved || fallback; };
      reader.readAsDataURL(file);
    } else if (event?.target === form.elements[clearField]) {
      image.src = file ? image.src : (saved || fallback);
    } else if (!file) { image.src = saved || fallback; }
  };
  loadPreview('logoUpload','clearLogo',$('#appearancePreviewLogo'),settings.logoImage,'assets/tiasik-mark.svg');
  loadPreview('heroUpload','clearHero',$('#appearancePreviewHero'),settings.heroImage,'assets/hero-fashion.svg');
}

function resetAppearanceForm() {
  const form = $('#storeSettingsForm');
  if (!form) return;
  Object.entries(defaultSettings).forEach(([key, value]) => {
    if (form.elements[key] && !['logoImage','heroImage'].includes(key)) form.elements[key].value = value;
  });
  form.elements.logoUpload.value = '';
  form.elements.heroUpload.value = '';
  form.elements.clearLogo.checked = true;
  form.elements.clearHero.checked = true;
  renderAppearancePreview();
  toast('پیش‌نمایش به حالت پیش‌فرض برگشت؛ برای ذخیره، دکمه ذخیره را بزن.');
}
function saveStoreSettings(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const next = {...settings};
  for (const key of Object.keys(defaultSettings)) {
    if (['logoImage','heroImage'].includes(key)) continue;
    next[key] = String(data.get(key) ?? '').trim();
  }
  if (!next.storeName || !next.tagline || !next.heroLine1 || !next.heroLine2 || !next.heroDescription) {
    toast('نام، شعار و متن صفحه اصلی را کامل وارد کن.'); return;
  }
  if (next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) { toast('ایمیل معتبر وارد کن یا فیلد را خالی بگذار.'); return; }
  if (!/^#[0-9a-f]{6}$/i.test(next.accentColor) || !/^#[0-9a-f]{6}$/i.test(next.backgroundColor)) { toast('کد رنگ معتبر نیست.'); return; }
  if (!Object.prototype.hasOwnProperty.call(FONT_STACKS, next.fontFamily)) { toast('فونت انتخاب‌شده معتبر نیست.'); return; }
  if (!['light','dark'].includes(next.themeMode)) { toast('حالت نمایش معتبر نیست.'); return; }
  const readImage = async file => {
    if (!file) return '';
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error('فقط تصویر PNG، JPG یا WebP قابل استفاده است.');
    if (file.size > 1024 * 1024) throw new Error('حجم هر تصویر باید حداکثر ۱ مگابایت باشد.');
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const isPng = file.type === 'image/png' && [137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
    const isJpeg = file.type === 'image/jpeg' && bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
    const isWebp = file.type === 'image/webp' && String.fromCharCode(...bytes.slice(0,4))==='RIFF' && String.fromCharCode(...bytes.slice(8,12))==='WEBP';
    if (!isPng && !isJpeg && !isWebp) throw new Error('محتوای فایل با نوع تصویر انتخاب‌شده مطابقت ندارد.');
    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      const width = bitmap.width, height = bitmap.height;
      const pixels = width * height;
      bitmap.close();
      if (pixels > 12000000 || width > 4096 || height > 4096) throw new Error('ابعاد تصویر بیش از حد مجاز است؛ حداکثر ۱۲ مگاپیکسل.');
    }
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('خواندن تصویر ناموفق بود.'));
      reader.readAsDataURL(file);
    });
  };
  Promise.all([readImage(form.elements.logoUpload.files[0]), readImage(form.elements.heroUpload.files[0])]).then(([logo, hero]) => {
    if (form.elements.clearLogo.checked) next.logoImage = '';
    else if (logo) next.logoImage = logo;
    if (form.elements.clearHero.checked) next.heroImage = '';
    else if (hero) next.heroImage = hero;
    if (persistSnapshot({products, cart, wishlist, orders, settings:next})) {
      settings = next;
      applyStoreSettings();
      form.elements.logoUpload.value = '';
      form.elements.heroUpload.value = '';
      form.elements.clearLogo.checked = false;
      form.elements.clearHero.checked = false;
      $('#adminSettingsPanel').hidden = true;
      toast('ظاهر فروشگاه ذخیره شد.');
    }
  }).catch(error => toast(error.message));
}

const initialSnapshot = loadInitialSnapshot();
let products = initialSnapshot.products;
let cart = initialSnapshot.cart;
let wishlist = initialSnapshot.wishlist;
let orders = initialSnapshot.orders;
let settings = initialSnapshot.settings;
let activeCategory = 'همه';
let currentSearch = '';
let productFilters = {size:'', color:'', maxPrice:null, inStock:false};
let maxPriceLimit = 0;
let currentProduct = null;
let selectedSize = '';
let selectedColor = '';
let viewerAngle = 0;
let viewerDragging = false;
let viewerPointerId = null;
let viewerDragStartX = 0;
let viewerDragStartAngle = 0;
let toastTimer;
let checkoutFormMarkup = '';
let virtualTryOnState = {open:false, age:'adult', gender:'female', zoom:1, offsetX:0, offsetY:0, rotation:0, height:170, bodyShape:'regular', topProductId:'', bottomProductId:'', topColor:'', bottomColor:''};
let virtualTryOnPhotoUrl = null;
let virtualTryOnPhotoImage = null;
let virtualTryOnRenderToken = 0;

function toast(message) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

const dialogReturnFocus = new WeakMap();
const openDialogs = [];
const focusableSelector = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function activateDialog(dialog, opener=document.activeElement) {
  if (!dialog) return;
  dialogReturnFocus.set(dialog, opener instanceof HTMLElement ? opener : null);
  dialog.setAttribute('aria-hidden','false');
  if (!openDialogs.includes(dialog)) openDialogs.push(dialog);
  const focusables = [...dialog.querySelectorAll(focusableSelector)].filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true' && el.getClientRects().length);
  const target = focusables[0] || dialog;
  target.focus({preventScroll:true});
}

function deactivateDialog(dialog) {
  if (!dialog) return;
  dialog.setAttribute('aria-hidden','true');
  const index = openDialogs.lastIndexOf(dialog);
  if (index >= 0) openDialogs.splice(index,1);
  const opener = dialogReturnFocus.get(dialog);
  dialogReturnFocus.delete(dialog);
  if (opener?.isConnected && !opener.closest('[aria-hidden="true"]')) opener.focus({preventScroll:true});
}
function closeTopDialog() {
  const dialog = openDialogs[openDialogs.length - 1];
  if (!dialog) return;
  if (dialog.id === 'cartDrawer') closeCart();
  else if (dialog.id === 'productModal') closeProduct();
  else if (dialog.id === 'checkoutModal') closeCheckout();
  else if (dialog.id === 'adminModal') closeAdmin();
}
function trapDialogFocus(event) {
  if (event.key === 'Escape' && openDialogs.length) { event.preventDefault(); closeTopDialog(); return; }
  if (event.key !== 'Tab' || !openDialogs.length) return;
  const dialog = openDialogs[openDialogs.length - 1];
  const nodes = [...dialog.querySelectorAll(focusableSelector)].filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true' && el.getClientRects().length);
  if (!nodes.length) { event.preventDefault(); dialog.focus(); return; }
  const first = nodes[0], last = nodes[nodes.length - 1];
  if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
}

function productById(id) { return products.find(product => product.id === id); }
function calculatePriceFilterState(rawMax, previousLimit, currentMaximum) {
  const limit = Math.max(1000, Math.ceil((Number(rawMax) || 0) / 100000) * 100000);
  const current = Number(currentMaximum);
  const wasShowingAll = currentMaximum === null || !Number.isFinite(current) || (previousLimit > 0 && current >= previousLimit);
  return {limit, maximum:wasShowingAll ? limit : Math.max(0, Math.min(limit, current))};
}
function refreshAdvancedFilterControls() {
  const sizeSelect = $('#sizeFilter');
  const colorSelect = $('#colorFilter');
  const priceRange = $('#priceMaxRange');
  if (!sizeSelect || !colorSelect || !priceRange) return;
  const prices = products.map(product => Number(product.price)).filter(price => Number.isFinite(price) && price >= 0);
  const rawMax = prices.length ? Math.max(...prices) : 0;
  const priceState = calculatePriceFilterState(rawMax, maxPriceLimit, productFilters.maxPrice);
  // Keep the full-price view open when products are added/edited; retain a real user cap otherwise.
  maxPriceLimit = priceState.limit;
  productFilters.maxPrice = priceState.maximum;
  const sizes = [...new Set(products.flatMap(product => Array.isArray(product.sizes) ? product.sizes : []))].filter(Boolean).sort((a,b)=>String(a).localeCompare(String(b),'fa'));
  const colors = [...new Set(products.flatMap(product => Array.isArray(product.colors) ? product.colors : []))].filter(color => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(color))).sort();
  const preserveOptions = (select, firstLabel, values, selected, labelFor) => {
    const safeSelected = values.includes(selected) ? selected : '';
    if (safeSelected !== selected) {
      if (select.id === 'sizeFilter') productFilters.size = '';
      else productFilters.color = '';
    }
    select.innerHTML = `<option value="">${firstLabel}</option>` + values.map((value,index) => `<option value="${escapeHtml(value)}">${escapeHtml(labelFor(value,index))}</option>`).join('');
    select.value = safeSelected;
  };
  preserveOptions(sizeSelect, 'همه سایزها', sizes, productFilters.size, value => value);
  preserveOptions(colorSelect, 'همه رنگ‌ها', colors, productFilters.color, (value,index) => `رنگ ${fa(index+1)} · ${value.toUpperCase()}`);
  priceRange.min = '0';
  priceRange.max = String(maxPriceLimit);
  priceRange.step = String(Math.max(10000, Math.round(maxPriceLimit / 100)));
  priceRange.value = String(productFilters.maxPrice);
  $('#priceMaxOutput').textContent = productFilters.maxPrice >= maxPriceLimit ? 'همه قیمت‌ها' : `تا ${money(productFilters.maxPrice)}`;
  $('#stockOnlyFilter').checked = productFilters.inStock;
  const activeCount = Number(Boolean(productFilters.size)) + Number(Boolean(productFilters.color)) + Number(productFilters.maxPrice < maxPriceLimit) + Number(productFilters.inStock);
  $('#activeAdvancedFilterCount').textContent = `${fa(activeCount)} فیلتر فعال`;
  $('#advancedFilterPanel').classList.toggle('has-active-filters', activeCount > 0);
}
function clearAdvancedFilters() {
  productFilters = {size:'', color:'', maxPrice:maxPriceLimit || null, inStock:false};
  renderProducts();
}
function filterCatalogProducts(sourceProducts, searchText, category, filters, sort='featured') {
  let list = [...sourceProducts];
  if (category !== 'همه') list = list.filter(item => item.category === category);
  if (String(searchText || '').trim()) {
    const q = String(searchText).trim().toLocaleLowerCase('fa-IR');
    list = list.filter(item => `${item.title} ${item.category} ${item.description}`.toLocaleLowerCase('fa-IR').includes(q));
  }
  if (filters.size) list = list.filter(item => (item.sizes || []).includes(filters.size));
  if (filters.color) list = list.filter(item => (item.colors || []).includes(filters.color));
  if (filters.maxPrice !== null && Number.isFinite(Number(filters.maxPrice))) list = list.filter(item => Number(item.price) <= Number(filters.maxPrice));
  if (filters.inStock) list = list.filter(item => Number(item.stock) > 0);
  if (sort === 'low') list.sort((a,b) => a.price - b.price);
  if (sort === 'high') list.sort((a,b) => b.price - a.price);
  // New products are inserted at the start of the catalogue; preserve that order instead of
  // sorting arbitrary imported IDs, which do not reliably encode dates.
  return list;
}
function renderProducts() {
  const grid = $('#productGrid');
  if (!grid) return;
  refreshAdvancedFilterControls();
  const sort = $('#sortSelect')?.value || 'featured';
  const list = filterCatalogProducts(products, currentSearch, activeCategory, productFilters, sort);
  grid.innerHTML = list.map((item,index) => {
    const discount = Number(item.oldPrice) > Number(item.price) ? Math.round((1 - Number(item.price) / Number(item.oldPrice)) * 100) : 0;
    const stockLabel = Number(item.stock) <= 0 ? 'ناموجود' : Number(item.stock) <= 3 ? 'موجودی محدود' : 'موجود';
    return `
    <article class="product-card" data-product-id="${escapeHtml(item.id)}">
      <div class="product-image-wrap" data-open-product="${escapeHtml(item.id)}" tabindex="0" aria-label="مشاهده جزئیات ${escapeHtml(item.title)}">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ''}>
        ${item.badge ? `<span class="product-badge">نمونه · ${escapeHtml(item.badge)}</span>` : ''}
        ${discount ? `<span class="product-discount-badge">${fa(discount)}٪ تخفیف نمونه</span>` : ''}
        <span class="product-viewer-cue" aria-hidden="true">QUICK VIEW</span>
        <div class="product-actions"><button type="button" data-wishlist="${escapeHtml(item.id)}" aria-label="افزودن به علاقه‌مندی‌ها">${wishlist.includes(item.id) ? '♥' : '♡'}</button></div>
        <button type="button" class="quick-add" data-quick-add="${escapeHtml(item.id)}">مشاهده و انتخاب گزینه‌ها</button>
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHtml(item.category)}</span>
        <div class="product-title-row"><h3>${escapeHtml(item.title)}</h3><span class="rating" aria-label="امتیاز نمایشی">★ ${escapeHtml(item.rating || '—')} <small>نمونه</small></span></div>
        <div class="product-price-row"><span class="product-price">${money(item.price)}</span>${item.oldPrice ? `<span class="product-old-price">${money(item.oldPrice)}</span>` : ''}</div>
        <div class="product-card-meta"><span class="product-stock-label ${Number(item.stock) <= 0 ? 'is-out' : Number(item.stock) <= 3 ? 'is-low' : ''}">${stockLabel} · نمونه</span><span class="product-card-variant-count">${fa((item.sizes || []).length)} سایز</span></div>
        <div class="product-colors">${(item.colors || []).slice(0,4).map(color => `<span class="color-dot" style="background:${escapeHtml(color)}"></span>`).join('')}</div>
      </div>
    </article>`;
  }).join('');
  $('#emptyState').hidden = list.length !== 0;
  $('#productGrid').hidden = list.length === 0;
  $('#visibleCount').textContent = fa(list.length);
  $('#allProductCount').textContent = fa(products.length);
  updateHeaderCounts();
}

function updateHeaderCounts() {
  $('#cartCount').textContent = fa(cart.reduce((sum,item) => sum + item.qty, 0));
  $('#wishlistCount').textContent = fa(wishlist.length);
}

function setCategory(category) {
  activeCategory = category;
  $$('.filter-chip').forEach(btn => btn.classList.toggle('active', btn.dataset.category === category));
  renderProducts();
  $('#products').scrollIntoView({behavior:'smooth', block:'start'});
}

function isProductSelectionComplete(product, size, color) {
  if (!product) return false;
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const colors = Array.isArray(product.colors) ? product.colors : [];
  return (!sizes.length || sizes.includes(String(size || ''))) && (!colors.length || colors.includes(String(color || '')));
}

function addToCart(id, size, color) {
  const product = productById(id);
  if (!product) return false;
  if (!Number.isInteger(Number(product.stock)) || Number(product.stock) < 1) { toast('این محصول فعلاً موجود نیست.'); return false; }
  if (!isProductSelectionComplete(product, size, color)) { toast('برای ادامه، سایز و رنگ دلخواه را انتخاب کن.'); return false; }
  const safeSize = String(size || product.sizes?.[0] || 'فری‌سایز');
  const safeColor = String(color || product.colors?.[0] || '');
  const key = `${id}|${safeSize}|${safeColor}`;
  const nextCart = cart.map(item => ({...item}));
  const totalForProduct = nextCart.reduce((sum,item) => sum + (item.id === id ? Number(item.qty) || 0 : 0), 0);
  if (totalForProduct >= product.stock) { toast('مجموع تعداد این کالا در همه رنگ‌ها و سایزها به سقف موجودی رسیده است.'); return false; }
  const existing = nextCart.find(item => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    if (nextCart.length >= DATA_LIMITS.cartLines) { toast('سبد دمو به حداکثر ۱۰۰ ردیف رسیده است.'); return false; }
    nextCart.push({key,id,qty:1,size:safeSize,color:safeColor});
  }
  if (!persistSnapshot({products, cart:nextCart, wishlist, orders, settings})) return false;
  cart = nextCart;
  renderCart();
  toast('به سبد خرید اضافه شد.');
  return true;
}

function renderCart() {
  const host = $('#cartItems');
  const count = cart.reduce((sum,item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum,item) => sum + ((productById(item.id)?.price || 0) * item.qty), 0);
  $('#drawerItemCount').textContent = `${fa(count)} کالا`;
  $('#cartSubtotal').textContent = money(subtotal);
  $('#checkoutTotal').textContent = money(subtotal);
  $('#cartEmpty').style.display = cart.length ? 'none' : 'flex';
  $('#drawerBottom').style.display = cart.length ? 'block' : 'none';
  host.innerHTML = cart.map(item => {
    const product = productById(item.id);
    if (!product) return '';
    return `<div class="cart-item"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}"><div><h4>${escapeHtml(product.title)}</h4><small>سایز: ${escapeHtml(item.size || 'فری‌سایز')} · رنگ: ${escapeHtml(item.color || 'انتخاب‌نشده')}</small><strong>${money(product.price)}</strong><div class="qty-control"><button data-qty="-1" data-key="${escapeHtml(item.key)}" aria-label="کم کردن">−</button><span>${fa(item.qty)}</span><button data-qty="1" data-key="${escapeHtml(item.key)}" aria-label="زیاد کردن">+</button></div></div><button class="remove-item" data-remove-cart="${escapeHtml(item.key)}" aria-label="حذف">×</button></div>`;
  }).join('');
  updateHeaderCounts();
}

function openCart() {
  $('#drawerBackdrop').classList.add('show');
  $('#cartDrawer').classList.add('open');
  activateDialog($('#cartDrawer'), $('#cartBtn'));
  renderCart();
}
function closeCart() {
  $('#drawerBackdrop').classList.remove('show');
  $('#cartDrawer').classList.remove('open');
  deactivateDialog($('#cartDrawer'));
}

function clearVirtualTryOnPhoto() {
  if (virtualTryOnPhotoUrl) {
    try { URL.revokeObjectURL(virtualTryOnPhotoUrl); } catch {}
  }
  virtualTryOnPhotoUrl = null;
  virtualTryOnPhotoImage = null;
  virtualTryOnRenderToken++;
  const canvas = $('#tryOnCanvas');
  const context = canvas?.getContext('2d');
  if (context) context.clearRect(0, 0, canvas.width, canvas.height);
}

function tryOnSvgData(age, gender) {
  const child = age === 'child';
  const teen = age === 'teen';
  const senior = age === 'senior';
  const skin = '#e7c3a7';
  const hair = senior ? '#aab0aa' : (gender === 'female' ? '#302c28' : '#343a35');
  const headY = child ? 158 : (teen ? 151 : 145);
  const headRx = child ? 82 : (teen ? 77 : 72);
  const headRy = child ? 98 : (senior ? 94 : 90);
  const shoulder = child ? 115 : (gender === 'female' ? 133 : 158);
  const torsoTop = child ? 292 : 282;
  const waistY = child ? 495 : 505;
  const hip = child ? 92 : (gender === 'female' ? 116 : 98);
  const legBottom = child ? 700 : (teen ? 722 : 744);
  const crotchY = child ? 575 : (teen ? 592 : 610);
  const handY = child ? 515 : (teen ? 535 : 552);
  const hairShape = gender === 'female'
    ? `<path d="M${300-headRx-13} ${headY+2} Q${300-headRx-30} ${headY-95} 300 ${headY-104} Q${300+headRx+28} ${headY-92} ${300+headRx+13} ${headY+22} L${300+headRx+8} ${headY+112} Q300 ${headY+132} ${300-headRx-8} ${headY+112} Z" fill="${hair}"/>`
    : `<path d="M${300-headRx-8} ${headY+2} Q${300-headRx-14} ${headY-91} 300 ${headY-96} Q${300+headRx+15} ${headY-90} ${300+headRx+8} ${headY+4} L${300+headRx-5} ${headY+22} Q300 ${headY-8} ${300-headRx+5} ${headY+24} Z" fill="${hair}"/>`;
  const torso = `<path d="M${300-shoulder} ${torsoTop+18} Q300 ${torsoTop-22} ${300+shoulder} ${torsoTop+18} L${300+hip-8} ${waistY+38} Q300 ${waistY+74} ${300-hip+8} ${waistY+38} Z" fill="#d6ded8" stroke="#aebdb3" stroke-width="5"/>`;
  const legs = `<path d="M${300-hip+12} ${waistY+30} L${300+hip-12} ${waistY+30} L${300+hip-25} ${legBottom} L315 ${legBottom} L300 ${crotchY} L285 ${legBottom} L${300-hip+25} ${legBottom} Z" fill="#46584e" stroke="#34483c" stroke-width="6" stroke-linejoin="round"/>`;
  const arms = `<path d="M${300-shoulder+9} ${torsoTop+30} Q${300-shoulder-35} 390 156 ${handY}" fill="none" stroke="${skin}" stroke-width="48" stroke-linecap="round"/><path d="M${300+shoulder-9} ${torsoTop+30} Q${300+shoulder+35} 390 444 ${handY}" fill="none" stroke="${skin}" stroke-width="48" stroke-linecap="round"/>`;
  const shoeY = legBottom - 2;
  const shoes = `<path d="M245 ${shoeY} Q210 ${shoeY+4} 207 ${shoeY+28} Q250 ${shoeY+41} 294 ${shoeY+28} L294 ${shoeY+6} Z M355 ${shoeY} Q390 ${shoeY+4} 393 ${shoeY+28} Q350 ${shoeY+41} 306 ${shoeY+28} L306 ${shoeY+6} Z" fill="#263c31"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f8f3"/><stop offset="1" stop-color="#dce9df"/></linearGradient><radialGradient id="halo"><stop stop-color="#b8ebce" stop-opacity=".7"/><stop offset="1" stop-color="#b8ebce" stop-opacity="0"/></radialGradient></defs><rect width="600" height="800" rx="34" fill="url(#bg)"/><circle cx="300" cy="350" r="255" fill="url(#halo)"/><circle cx="300" cy="350" r="220" fill="none" stroke="#b5d8c1" stroke-width="2" stroke-dasharray="5 12"/><ellipse cx="300" cy="767" rx="175" ry="20" fill="#203f2e" opacity=".12"/>${legs}${arms}<path d="M270 218h60v95h-60z" fill="${skin}"/>${torso}${hairShape}<ellipse cx="300" cy="${headY}" rx="${headRx}" ry="${headRy}" fill="${skin}" stroke="#c89c7d" stroke-width="4"/><path d="M${300-headRx+5} ${headY-33} Q300 ${headY-117} ${300+headRx-3} ${headY-31} L${300+headRx-9} ${headY-56} Q300 ${headY-132} ${300-headRx+9} ${headY-63} Z" fill="${hair}"/><path d="M${300-headRx-7} ${headY+10} Q${300-headRx-22} ${headY+70} ${300-headRx+1} ${headY+107}" fill="none" stroke="${hair}" stroke-width="12" stroke-linecap="round"/>${gender==='female'?`<path d="M${300+headRx+7} ${headY+10} Q${300+headRx+22} ${headY+70} ${300+headRx-1} ${headY+107}" fill="none" stroke="${hair}" stroke-width="12" stroke-linecap="round"/>`:''}<g stroke="#755b4d" stroke-width="5" stroke-linecap="round" fill="none"><path d="M268 ${headY-4}q12-8 24 0 M308 ${headY-4}q12-8 24 0"/><path d="M300 ${headY+3}l-4 23 9 2" stroke-width="3"/><path d="M283 ${headY+48}q17 12 34 0" stroke-width="4"/></g>${senior?`<path d="M267 ${headY+28}q12 5 18 0 M315 ${headY+28}q12 5 18 0" stroke="#b58d78" stroke-width="2" fill="none" opacity=".8"/>`:''}${shoes}<text x="300" y="36" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" letter-spacing="3" fill="#47745a">TIASIK VIRTUAL FITTING</text><text x="300" y="785" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" letter-spacing="2" fill="#5a7664">PREVIEW ONLY</text></svg>`;
}

function drawApproxGarment(ctx, type, color, age='adult') {
  const normalized = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(color||'')) ? color : '#b7c4b9';
  const gradient = ctx.createLinearGradient(150, 260, 460, 650);
  gradient.addColorStop(0, normalized);
  gradient.addColorStop(0.55, normalized);
  gradient.addColorStop(1, '#273d31');
  ctx.save();
  const fitScale = age === 'child' ? 0.82 : (age === 'teen' ? 0.92 : 1);
  if (fitScale !== 1) { ctx.translate(300,250); ctx.scale(fitScale,fitScale); ctx.translate(-300,-250); }
  ctx.fillStyle = gradient;
  ctx.strokeStyle = 'rgba(33,61,44,.52)';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(25,55,37,.15)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 8;
  ctx.beginPath();
  if (type === 'pants') {
    ctx.moveTo(205,505); ctx.lineTo(395,505); ctx.lineTo(381,755); ctx.lineTo(315,755); ctx.lineTo(300,620); ctx.lineTo(285,755); ctx.lineTo(219,755); ctx.closePath();
  } else if (type === 'dress') {
    ctx.moveTo(225,285); ctx.lineTo(180,320); ctx.lineTo(145,430); ctx.lineTo(190,450); ctx.lineTo(214,390); ctx.lineTo(198,730); ctx.lineTo(402,730); ctx.lineTo(386,390); ctx.lineTo(410,450); ctx.lineTo(455,430); ctx.lineTo(420,320); ctx.lineTo(375,285); ctx.lineTo(345,314); ctx.lineTo(255,314); ctx.closePath();
  } else if (type === 'outerwear') {
    ctx.moveTo(218,278); ctx.lineTo(168,309); ctx.lineTo(112,455); ctx.lineTo(165,480); ctx.lineTo(207,390); ctx.lineTo(190,650); ctx.lineTo(410,650); ctx.lineTo(393,390); ctx.lineTo(435,480); ctx.lineTo(488,455); ctx.lineTo(432,309); ctx.lineTo(382,278); ctx.lineTo(342,305); ctx.lineTo(258,305); ctx.closePath();
  } else {
    ctx.moveTo(222,285); ctx.lineTo(173,312); ctx.lineTo(126,420); ctx.lineTo(172,448); ctx.lineTo(207,390); ctx.lineTo(214,580); ctx.lineTo(386,580); ctx.lineTo(393,390); ctx.lineTo(428,448); ctx.lineTo(474,420); ctx.lineTo(427,312); ctx.lineTo(378,285); ctx.lineTo(342,310); ctx.lineTo(258,310); ctx.closePath();
  }
  ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 3; ctx.setLineDash([7,8]);
  if (type === 'pants') { ctx.beginPath(); ctx.moveTo(300,520); ctx.lineTo(300,610); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(300,320); ctx.lineTo(300,type==='outerwear'?635:560); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawFacePhoto(ctx, image) {
  if (!image) return;
  const cx = 300, cy = virtualTryOnState.age === 'child' ? 158 : (virtualTryOnState.age === 'teen' ? 151 : 145);
  const rx = virtualTryOnState.age === 'child' ? 68 : 62;
  const ry = virtualTryOnState.age === 'senior' ? 75 : 74;
  const boxW = rx * 2, boxH = ry * 2;
  const scale = Math.max(boxW / image.width, boxH / image.height) * virtualTryOnState.zoom;
  const drawW = image.width * scale, drawH = image.height * scale;
  const dx = cx - drawW/2 + virtualTryOnState.offsetX;
  const dy = cy - drawH/2 + virtualTryOnState.offsetY;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); ctx.clip();
  ctx.drawImage(image,dx,dy,drawW,drawH);
  ctx.restore();
  ctx.save(); ctx.strokeStyle='rgba(255,255,255,.92)'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); ctx.stroke(); ctx.restore();
}

function loadTryOnImage(src) {
  return new Promise((resolve,reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('تصویر لایه لباس بارگذاری نشد.'));
    image.src = src;
  });
}

function getTryOnType(product) {
  if (!product) return 'top';
  if (['top','outerwear','pants','dress'].includes(product.tryOnType)) return product.tryOnType;
  if (/شلوار/.test(product.title || '')) return 'pants';
  if (/مانتو|کت/.test(product.title || '')) return 'outerwear';
  return 'top';
}

function getTryOnCatalog(kind) {
  return products.filter(product => product.category === 'پوشاک' && (kind === 'bottom' ? getTryOnType(product) === 'pants' : ['top','outerwear','dress'].includes(getTryOnType(product))));
}

function renderTryOnProductOptions(kind, selectedId) {
  const list = getTryOnCatalog(kind);
  if (!list.length) return '<option value="">محصولی موجود نیست</option>';
  return list.map(product => `<option value="${escapeHtml(product.id)}" ${product.id === selectedId ? 'selected' : ''}>${escapeHtml(product.title)}</option>`).join('');
}

function renderTryOnColorOptions(productId, selectedColor) {
  const product = productById(productId);
  const colors = (product?.colors || ['#557b62']).filter(color => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(color)));
  if (!colors.length) return '<option value="#557b62">رنگ پیش‌فرض</option>';
  return colors.map((color, index) => `<option value="${escapeHtml(color)}" ${color === selectedColor ? 'selected' : ''}>رنگ ${fa(index + 1)}</option>`).join('');
}

function seedVirtualTryOnSelections() {
  const topItems = getTryOnCatalog('top');
  const bottomItems = getTryOnCatalog('bottom');
  const currentType = getTryOnType(currentProduct);
  const currentIsBottom = currentType === 'pants';
  const preferredTop = currentIsBottom ? topItems[0] : currentProduct;
  const preferredBottom = currentIsBottom ? currentProduct : bottomItems[0];
  if (!productById(virtualTryOnState.topProductId) || getTryOnType(productById(virtualTryOnState.topProductId)) === 'pants') {
    virtualTryOnState.topProductId = preferredTop?.id || topItems[0]?.id || '';
  }
  if (!productById(virtualTryOnState.bottomProductId) || getTryOnType(productById(virtualTryOnState.bottomProductId)) !== 'pants') {
    virtualTryOnState.bottomProductId = preferredBottom?.id || bottomItems[0]?.id || '';
  }
  const top = productById(virtualTryOnState.topProductId);
  const bottom = productById(virtualTryOnState.bottomProductId);
  if (!top?.colors?.includes(virtualTryOnState.topColor)) virtualTryOnState.topColor = (top === currentProduct && top?.colors?.includes(selectedColor)) ? selectedColor : (top?.colors || ['#557b62'])[0];
  if (!bottom?.colors?.includes(virtualTryOnState.bottomColor)) virtualTryOnState.bottomColor = (bottom === currentProduct && bottom?.colors?.includes(selectedColor)) ? selectedColor : (bottom?.colors || ['#303a34'])[0];
}

function getVirtualTryOn3DConfig() {
  const top = productById(virtualTryOnState.topProductId);
  const bottom = productById(virtualTryOnState.bottomProductId);
  return {
    age:virtualTryOnState.age,
    gender:virtualTryOnState.gender,
    bodyShape:virtualTryOnState.bodyShape,
    height:virtualTryOnState.height,
    rotation:virtualTryOnState.rotation,
    top:top ? {id:top.id,title:top.title,type:getTryOnType(top),color:virtualTryOnState.topColor || top.colors?.[0] || '#557b62'} : {type:'top',color:'#557b62'},
    bottom:bottom ? {id:bottom.id,title:bottom.title,type:'pants',color:virtualTryOnState.bottomColor || bottom.colors?.[0] || '#303a34'} : {type:'pants',color:'#303a34'},
    faceImage:virtualTryOnPhotoImage,
    faceCanvas:!!virtualTryOnPhotoImage,
    zoom:virtualTryOnState.zoom,
    offsetX:virtualTryOnState.offsetX,
    offsetY:virtualTryOnState.offsetY,
    onRotation:value => {
      virtualTryOnState.rotation = value;
      const slider = $('#tryOnRotation');
      const output = $('#tryOnRotationValue');
      if (slider) slider.value = String(Math.round(value));
      if (output) output.textContent = `${fa(Math.round(value))}°`;
    }
  };
}

function updateVirtualTryOn3D() {
  const canvas3d = $('#tryOn3DCanvas');
  const fallback = $('#tryOnCanvas');
  if (!canvas3d || !fallback) return false;
  const available = !!window.TIASIK3DFitting?.mount(canvas3d, getVirtualTryOn3DConfig());
  const mode = window.TIASIK3DFitting?.getMode?.() || 'none';
  canvas3d.hidden = mode !== 'webgl';
  fallback.hidden = available;
  const status = $('#tryOnStatus');
  const download = $('#tryOnDownload');
  if (mode === 'css') {
    if (status) status.textContent = 'نمایشگر سه‌بعدی سبک روی همین دستگاه با CSS فعال است؛ WebGL در این مرورگر در دسترس نیست. فایل دانلودی، تصویر دوبعدی پشتیبان است و زاویه چرخش سه‌بعدی را ثبت نمی‌کند.';
    if (download) download.textContent = 'دریافت تصویر پیش‌نمایش دوبعدی';
  } else if (mode === 'webgl') {
    if (download) download.textContent = 'دریافت تصویر سه‌بعدی';
  } else if (!available) {
    if (status) status.textContent = 'نمایشگر سه‌بعدی در این مرورگر فعال نشد؛ پیش‌نمایش دوبعدی پشتیبان نمایش داده می‌شود.';
    if (download) download.textContent = 'دریافت تصویر پیش‌نمایش دوبعدی';
  }
  return available;
}

function refreshTryOnWardrobeColors(kind) {
  const productId = kind === 'bottom' ? virtualTryOnState.bottomProductId : virtualTryOnState.topProductId;
  const key = kind === 'bottom' ? 'bottomColor' : 'topColor';
  const select = $(`#tryOn${kind === 'bottom' ? 'Bottom' : 'Top'}Color`);
  const product = productById(productId);
  if (!select || !product) return;
  if (!product.colors?.includes(virtualTryOnState[key])) virtualTryOnState[key] = product.colors?.[0] || '#557b62';
  select.innerHTML = renderTryOnColorOptions(productId, virtualTryOnState[key]);
  select.value = virtualTryOnState[key];
}

async function renderVirtualTryOn() {
  const canvas = $('#tryOnCanvas');
  if (!canvas || !currentProduct) return;
  const token = ++virtualTryOnRenderToken;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    $('#tryOnStatus').textContent = 'این مرورگر امکان ساخت پیش‌نمایش تصویری را فراهم نمی‌کند.';
    return;
  }
  ctx.clearRect(0,0,600,800);
  const svg = tryOnSvgData(virtualTryOnState.age, virtualTryOnState.gender);
  const blobUrl = URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try {
    const avatar = await loadTryOnImage(blobUrl);
    if (token !== virtualTryOnRenderToken) return;
    ctx.drawImage(avatar,0,0,600,800);
  } catch (error) {
    $('#tryOnStatus').textContent = 'ساخت آدمک با خطا روبه‌رو شد. صفحه را دوباره باز کن.';
    return;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
  const topProduct = productById(virtualTryOnState.topProductId) || currentProduct;
  const bottomProduct = productById(virtualTryOnState.bottomProductId);
  const topColor = virtualTryOnState.topColor || topProduct.colors?.[0] || selectedColor || '#b7c4b9';
  const bottomColor = virtualTryOnState.bottomColor || bottomProduct?.colors?.[0] || '#303a34';
  let exactLayer = false;
  let invalidLayerReason = '';
  if (topProduct.tryOnImage) {
    try {
      const garment = await loadTryOnImage(topProduct.tryOnImage);
      if (token !== virtualTryOnRenderToken) return;
      if (garment.naturalWidth !== 600 || garment.naturalHeight !== 800) throw new Error('لایه لباس باید دقیقاً ۶۰۰×۸۰۰ پیکسل باشد.');
      const layerScale = virtualTryOnState.age === 'child' ? 0.82 : (virtualTryOnState.age === 'teen' ? 0.92 : 1);
      ctx.save(); if (layerScale !== 1) { ctx.translate(300,250); ctx.scale(layerScale,layerScale); ctx.translate(-300,-250); }
      ctx.drawImage(garment,0,0,600,800); ctx.restore();
      exactLayer = true;
    } catch (error) {
      if (token !== virtualTryOnRenderToken) return;
      invalidLayerReason = 'لایه اختصاصی باید PNG/WebP معتبر و دقیقاً ۶۰۰×۸۰۰ پیکسل باشد؛ فعلاً فرم تقریبی نمایش داده می‌شود.';
    }
  }
  if (!exactLayer) drawApproxGarment(ctx,getTryOnType(topProduct),topColor,virtualTryOnState.age);
  if (bottomProduct && getTryOnType(topProduct) !== 'dress') drawApproxGarment(ctx,'pants',bottomColor,virtualTryOnState.age);
  if (token !== virtualTryOnRenderToken) return;
  drawFacePhoto(ctx,virtualTryOnPhotoImage);
  const status = $('#tryOnStatus');
  if (status) {
    if (invalidLayerReason) status.textContent = `${invalidLayerReason} ${virtualTryOnPhotoImage ? 'عکس چهره فقط روی همین دستگاه پردازش می‌شود.' : 'برای افزودن چهره، عکس واضح انتخاب کن.'}`;
    else if (virtualTryOnPhotoImage) status.textContent = `مدل سه‌بعدی با ${topProduct.title} و ${bottomProduct?.title || 'شلوار نمونه'} آماده است. عکس چهره فقط روی همین دستگاه پردازش می‌شود.`;
    else status.textContent = `مدل سه‌بعدی با ${topProduct.title} و ${bottomProduct?.title || 'شلوار نمونه'} آماده است؛ برای افزودن چهره، عکس واضح انتخاب کن.`;
  }
  const zoomOutput = $('#tryOnZoomValue');
  if (zoomOutput) zoomOutput.textContent = `${Number(virtualTryOnState.zoom).toLocaleString('fa-IR',{maximumFractionDigits:2})}×`;
  updateVirtualTryOn3D();
}

function resetVirtualTryOn() {
  clearVirtualTryOnPhoto();
  window.TIASIK3DFitting?.destroy();
  virtualTryOnState = {open:false,age:'adult',gender:'female',zoom:1,offsetX:0,offsetY:0,rotation:0,height:170,bodyShape:'regular',topProductId:'',bottomProductId:'',topColor:'',bottomColor:''};
}

function bindVirtualTryOn() {
  const panel = $('#virtualTryOnPanel');
  if (!panel) return;
  const age = $('#tryOnAge'), gender = $('#tryOnGender');
  const zoom = $('#tryOnZoom'), offsetX = $('#tryOnOffsetX'), offsetY = $('#tryOnOffsetY');
  const height = $('#tryOnHeight'), bodyShape = $('#tryOnBodyShape'), rotation = $('#tryOnRotation');
  const topSelect = $('#tryOnTopProduct'), bottomSelect = $('#tryOnBottomProduct');
  const topColor = $('#tryOnTopColor'), bottomColor = $('#tryOnBottomColor');
  if (age) age.addEventListener('change',() => { virtualTryOnState.age=age.value; renderVirtualTryOn(); });
  if (gender) gender.addEventListener('change',() => { virtualTryOnState.gender=gender.value; renderVirtualTryOn(); });
  if (height) height.addEventListener('input',() => { virtualTryOnState.height=Number(height.value); const out=$('#tryOnHeightValue'); if(out) out.textContent=`${fa(virtualTryOnState.height)} سانتی‌متر`; renderVirtualTryOn(); });
  if (bodyShape) bodyShape.addEventListener('change',() => { virtualTryOnState.bodyShape=bodyShape.value; renderVirtualTryOn(); });
  if (rotation) rotation.addEventListener('input',() => { virtualTryOnState.rotation=Number(rotation.value); const out=$('#tryOnRotationValue'); if(out) out.textContent=`${fa(virtualTryOnState.rotation)}°`; updateVirtualTryOn3D(); });
  if (topSelect) topSelect.addEventListener('change',() => { virtualTryOnState.topProductId=topSelect.value; virtualTryOnState.topColor=''; refreshTryOnWardrobeColors('top'); renderVirtualTryOn(); });
  if (bottomSelect) bottomSelect.addEventListener('change',() => { virtualTryOnState.bottomProductId=bottomSelect.value; virtualTryOnState.bottomColor=''; refreshTryOnWardrobeColors('bottom'); renderVirtualTryOn(); });
  if (topColor) topColor.addEventListener('change',() => { virtualTryOnState.topColor=topColor.value; renderVirtualTryOn(); });
  if (bottomColor) bottomColor.addEventListener('change',() => { virtualTryOnState.bottomColor=bottomColor.value; renderVirtualTryOn(); });
  $$('[data-tryon-angle]', panel).forEach(button => button.addEventListener('click',() => {
    virtualTryOnState.rotation = Number(button.dataset.tryonAngle) || 0;
    if (rotation) rotation.value = String(virtualTryOnState.rotation);
    const out=$('#tryOnRotationValue'); if(out) out.textContent=`${fa(virtualTryOnState.rotation)}°`;
    updateVirtualTryOn3D();
  }));
  $('#tryOnReset3D')?.addEventListener('click',() => {
    virtualTryOnState.rotation=0; virtualTryOnState.height=170; virtualTryOnState.bodyShape='regular';
    if(rotation) rotation.value='0'; if(height) height.value='170'; if(bodyShape) bodyShape.value='regular';
    const rotationOut=$('#tryOnRotationValue'), heightOut=$('#tryOnHeightValue');
    if(rotationOut) rotationOut.textContent='۰°'; if(heightOut) heightOut.textContent='۱۷۰ سانتی‌متر';
    updateVirtualTryOn3D();
  });
  if (zoom) zoom.addEventListener('input',() => { virtualTryOnState.zoom=Number(zoom.value); renderVirtualTryOn(); });
  if (offsetX) offsetX.addEventListener('input',() => { virtualTryOnState.offsetX=Number(offsetX.value); renderVirtualTryOn(); });
  if (offsetY) offsetY.addEventListener('input',() => { virtualTryOnState.offsetY=Number(offsetY.value); renderVirtualTryOn(); });
  const input = $('#tryOnFaceInput');
  if (input) input.addEventListener('change',() => {
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5*1024*1024) {
      input.value=''; toast('فقط عکس JPG، PNG یا WebP تا سقف ۵ مگابایت انتخاب کن.'); return;
    }
    const nextUrl = URL.createObjectURL(file);
    if (virtualTryOnPhotoUrl) URL.revokeObjectURL(virtualTryOnPhotoUrl);
    virtualTryOnPhotoUrl = nextUrl;
    virtualTryOnPhotoImage = null;
    const image = new Image();
    image.onload = () => {
      if (virtualTryOnPhotoUrl !== nextUrl) return;
      if (image.naturalWidth > 8000 || image.naturalHeight > 8000 || image.naturalWidth < 80 || image.naturalHeight < 80 || image.naturalWidth * image.naturalHeight > 20000000) {
        URL.revokeObjectURL(nextUrl); virtualTryOnPhotoUrl=null; virtualTryOnPhotoImage=null; input.value='';
        renderVirtualTryOn();
        toast('ابعاد عکس باید حداقل ۸۰ پیکسل و حداکثر ۲۰ مگاپیکسل باشد.'); return;
      }
      virtualTryOnPhotoImage = image;
      virtualTryOnState.zoom=1; virtualTryOnState.offsetX=0; virtualTryOnState.offsetY=0;
      if (zoom) zoom.value='1'; if (offsetX) offsetX.value='0'; if (offsetY) offsetY.value='0';
      renderVirtualTryOn();
    };
    image.onerror = () => {
      if (virtualTryOnPhotoUrl === nextUrl) { URL.revokeObjectURL(nextUrl); virtualTryOnPhotoUrl=null; virtualTryOnPhotoImage=null; renderVirtualTryOn(); }
      input.value=''; toast('این فایل تصویر معتبر نیست یا باز نمی‌شود.');
    };
    renderVirtualTryOn();
    image.src = nextUrl;
  });
  $('#tryOnClearPhoto')?.addEventListener('click',() => {
    clearVirtualTryOnPhoto();
    if (input) input.value='';
    virtualTryOnState.zoom=1; virtualTryOnState.offsetX=0; virtualTryOnState.offsetY=0;
    if (zoom) zoom.value='1'; if (offsetX) offsetX.value='0'; if (offsetY) offsetY.value='0';
    renderVirtualTryOn();
    toast('عکس از پیش‌نمایش پاک شد.');
  });
  $('#tryOnDownload')?.addEventListener('click',() => {
    const canvas3d = $('#tryOn3DCanvas');
    const fallback = $('#tryOnCanvas');
    const saveBlob = blob => {
      if (!blob) { toast('ساخت فایل پیش‌نمایش ممکن نشد.'); return; }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href=url; link.download='tiasik-3d-virtual-fitting.png';
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url),1000);
    };
    try {
      if (window.TIASIK3DFitting?.getMode?.() === 'webgl' && canvas3d && !canvas3d.hidden) window.TIASIK3DFitting.toBlob(saveBlob);
      else if (fallback) fallback.toBlob(saveBlob,'image/png');
      else toast('نمایشگر پیش‌نمایش در دسترس نیست.');
    } catch (error) { toast('خروجی تصویر ساخته نشد؛ پیش‌نمایش را دوباره باز کن.'); }
  });
  if (virtualTryOnState.open) {
    panel.hidden=false;
    renderVirtualTryOn();
  }
}

function openProduct(id, opener=document.activeElement) {
  const product = productById(id);
  if (!product) return;
  resetVirtualTryOn();
  currentProduct = product;
  viewerAngle = 0;
  selectedSize = product.sizes?.length === 1 ? product.sizes[0] : '';
  selectedColor = product.colors?.length === 1 ? product.colors[0] : '';
  renderProductModal();
  $('#productModalBackdrop').classList.add('show');
  $('#productModal').classList.add('show');
  activateDialog($('#productModal'), opener);
}
function closeProduct() {
  resetVirtualTryOn();
  $('#productModalBackdrop').classList.remove('show');
  $('#productModal').classList.remove('show');
  deactivateDialog($('#productModal'));
  currentProduct = null;
}
function renderProductModal() {
  if (!currentProduct) return;
  const product = currentProduct;
  seedVirtualTryOnSelections();
  const selectionComplete = isProductSelectionComplete(product, selectedSize, selectedColor);
  const canAddToCart = Number(product.stock) > 0 && selectionComplete;
  $('#productModalContent').innerHTML = `<div class="product-detail">
    <div class="product-viewer" aria-label="پیش‌نمایش چرخشی نمایشی محصول">
      <div class="viewer-stage" id="productViewerStage" aria-label="تصویر محصول را با ماوس یا لمس بکش تا کارت نمایشی بچرخد">
        <div class="viewer-orbit-ring" aria-hidden="true"></div>
        <div class="viewer-platform" aria-hidden="true"></div>
        <div class="viewer-model" id="productViewerModel">
          <div class="viewer-face viewer-front"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}"><span class="viewer-front-label">TIASIK · PRODUCT VIEW</span></div>
          <div class="viewer-face viewer-back"><img src="assets/tiasik-mark.svg" alt="" aria-hidden="true"><strong>${escapeHtml(product.title)}</strong><small>نمای پشتِ مدل سه‌بعدی واقعی در این نسخه موجود نیست.</small><span>3D PREVIEW / DEMO</span></div>
        </div>
        <span class="viewer-stage-hint">برای چرخاندن، بکش</span>
      </div>
      <div class="viewer-controls">
        <label for="viewerAngle">زاویه نمایشی</label>
        <input id="viewerAngle" type="range" min="-180" max="180" step="1" value="${Math.round(viewerAngle)}" aria-label="زاویه چرخش نمایشی محصول">
        <div class="viewer-control-row"><button type="button" class="viewer-step" data-viewer-step="-30" aria-label="چرخش ۳۰ درجه به چپ">↶ ۳۰°</button><output id="viewerAngleOutput" aria-live="polite">${fa(Math.round(viewerAngle))}°</output><button type="button" class="viewer-step" data-viewer-step="30" aria-label="چرخش ۳۰ درجه به راست">۳۰° ↷</button><button type="button" class="viewer-reset" data-viewer-reset>بازنشانی</button></div>
      </div>
      <p class="viewer-disclaimer">این جلوه، چرخش سه‌بعدیِ یک قاب تصویری است و مدل حجمی واقعی کالا نیست. برای نمایش واقعی همه زوایا، باید فایل مدل اختصاصی GLB/GLTF همین محصول اضافه شود.</p>
    </div>
    <div class="product-detail-info"><span class="eyebrow">${escapeHtml(product.category)} / TIASIK EDIT</span><h2>${escapeHtml(product.title)}</h2><span class="rating" aria-label="امتیاز نمایشی">★ ${escapeHtml(product.rating || '—')} از ۵ · نمونه</span><div class="detail-price">${money(product.price)}</div><p>${escapeHtml(product.description || '')}</p><span class="option-label">انتخاب سایز</span><div class="option-row">${(product.sizes || ['فری‌سایز']).map(size => `<button class="option-chip ${selectedSize === size ? 'selected' : ''}" data-detail-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`).join('')}</div><span class="option-label">انتخاب رنگ</span><div class="option-row">${(product.colors || []).map((color,index) => `<button class="option-chip ${selectedColor === color ? 'selected' : ''}" data-detail-color="${escapeHtml(color)}" aria-label="رنگ ${index+1}"><span class="color-dot" style="display:inline-block;background:${escapeHtml(color)};vertical-align:middle"></span></button>`).join('')}</div><div class="detail-add-row"><button class="btn btn-primary" id="detailAddBtn" ${canAddToCart ? '' : 'disabled aria-disabled="true"'}>${Number(product.stock) < 1 ? 'ناموجود' : selectionComplete ? 'افزودن به سبد' : 'ابتدا سایز و رنگ را انتخاب کن'} <span>←</span></button><button class="btn btn-outline" id="detailWishBtn">${wishlist.includes(product.id) ? '♥' : '♡'}</button></div>${product.category === 'پوشاک' ? `
      <div class="virtual-tryon-entry">
        <button type="button" class="tryon-toggle" id="virtualTryOnToggle" aria-expanded="${virtualTryOnState.open ? 'true' : 'false'}" aria-controls="virtualTryOnPanel"><span class="tryon-toggle-icon" aria-hidden="true">✦</span><span><b>پرو مجازی TIASIK</b><small>لباس را روی آدمک اختصاصی خودت ببین</small></span><span class="tryon-toggle-arrow" aria-hidden="true">${virtualTryOnState.open ? '−' : '+'}</span></button>
        <section class="virtual-tryon-panel" id="virtualTryOnPanel" ${virtualTryOnState.open ? '' : 'hidden'} aria-label="پرو مجازی لباس">
          <div class="tryon-panel-heading"><span class="eyebrow">VIRTUAL FITTING / LOCAL PREVIEW</span><h3>استایل را قبل از انتخاب تصور کن</h3><p>سن و مدل آدمک را انتخاب کن، سپس عکس چهره‌ات را اضافه کن.</p></div>
          <div class="tryon-layout">
            <div class="tryon-preview-column">
              <div class="tryon-canvas-shell tryon-3d-shell"><canvas id="tryOn3DCanvas" role="img" aria-label="آدمک سه‌بعدی قابل چرخش با لباس‌های انتخابی از فروشگاه؛ پیش‌نمایش تقریبی است."></canvas><canvas id="tryOnCanvas" width="600" height="800" hidden role="img" aria-label="پیش‌نمایش دوبعدی پشتیبان لباس روی آدمک."></canvas><span class="tryon-preview-chip">TIASIK / 3D MIRROR</span><span class="tryon-drag-hint">برای چرخش، مدل را بکش</span></div>
              <div class="tryon-view-presets"><button type="button" class="tryon-view-btn" data-tryon-angle="0">نمای روبه‌رو</button><button type="button" class="tryon-view-btn" data-tryon-angle="90">نیم‌رخ</button><button type="button" class="tryon-view-btn" data-tryon-angle="180">نمای پشت</button></div>
              <div class="tryon-preview-caption"><b>آینه سه‌بعدی استایل</b><small><i class="tryon-live-dot"></i> پردازش محلی</small></div>
            </div>
            <div class="tryon-control-column">
              <div class="tryon-wardrobe-heading"><b>استایل خودت را بساز</b><small>بالاپوش و شلوار را جداگانه از محصولات فروشگاه انتخاب کن.</small></div>
              <div class="tryon-select-grid tryon-wardrobe-grid">
                <label>بالاپوش<select id="tryOnTopProduct">${renderTryOnProductOptions('top',virtualTryOnState.topProductId)}</select></label>
                <label>رنگ بالاپوش<select id="tryOnTopColor">${renderTryOnColorOptions(virtualTryOnState.topProductId,virtualTryOnState.topColor)}</select></label>
                <label>شلوار<select id="tryOnBottomProduct">${renderTryOnProductOptions('bottom',virtualTryOnState.bottomProductId)}</select></label>
                <label>رنگ شلوار<select id="tryOnBottomColor">${renderTryOnColorOptions(virtualTryOnState.bottomProductId,virtualTryOnState.bottomColor)}</select></label>
              </div>
              <div class="tryon-select-grid">
                <label>گروه سنی<select id="tryOnAge"><option value="child" ${virtualTryOnState.age==='child'?'selected':''}>کودک · ۶ تا ۱۲ سال</option><option value="teen" ${virtualTryOnState.age==='teen'?'selected':''}>نوجوان · ۱۳ تا ۱۷ سال</option><option value="adult" ${virtualTryOnState.age==='adult'?'selected':''}>بزرگسال · ۱۸ تا ۵۹ سال</option><option value="senior" ${virtualTryOnState.age==='senior'?'selected':''}>سالمند · ۶۰ سال به بالا</option></select></label>
                <label>مدل آدمک<select id="tryOnGender"><option value="female" ${virtualTryOnState.gender==='female'?'selected':''}>زنانه</option><option value="male" ${virtualTryOnState.gender==='male'?'selected':''}>مردانه</option></select></label>
                <label>فرم بدن<select id="tryOnBodyShape"><option value="slim" ${virtualTryOnState.bodyShape==='slim'?'selected':''}>لاغر</option><option value="regular" ${virtualTryOnState.bodyShape==='regular'?'selected':''}>معمولی</option><option value="athletic" ${virtualTryOnState.bodyShape==='athletic'?'selected':''}>ورزیده</option><option value="curvy" ${virtualTryOnState.bodyShape==='curvy'?'selected':''}>پُرتر</option></select></label>
                <label>قد آدمک <output id="tryOnHeightValue">${fa(virtualTryOnState.height)} سانتی‌متر</output><input id="tryOnHeight" type="range" min="145" max="195" step="1" value="${virtualTryOnState.height}"></label>
              </div>
              <label class="tryon-upload" for="tryOnFaceInput"><span class="tryon-upload-icon" aria-hidden="true">＋</span><span><b>قرار دادن عکس چهره</b><small>عکس واضح و روبه‌رو؛ JPG، PNG یا WebP، حداکثر ۵ مگابایت و ۲۰ مگاپیکسل؛ فقط روی همین دستگاه</small></span><input id="tryOnFaceInput" type="file" accept="image/jpeg,image/png,image/webp"></label>
              <div class="tryon-adjustments"><label>زاویه آدمک <output id="tryOnRotationValue">${fa(virtualTryOnState.rotation)}°</output><input id="tryOnRotation" type="range" min="-180" max="180" step="1" value="${virtualTryOnState.rotation}"></label><label>بزرگ‌نمایی عکس <output id="tryOnZoomValue">۱×</output><input id="tryOnZoom" type="range" min="0.8" max="1.8" step="0.05" value="${virtualTryOnState.zoom}"></label><label>جابه‌جایی افقی <input id="tryOnOffsetX" type="range" min="-35" max="35" step="1" value="${virtualTryOnState.offsetX}"></label><label>جابه‌جایی عمودی <input id="tryOnOffsetY" type="range" min="-35" max="35" step="1" value="${virtualTryOnState.offsetY}"></label></div>
              <div class="tryon-action-row"><button type="button" class="btn btn-outline" id="tryOnClearPhoto">پاک‌کردن عکس</button><button type="button" class="btn btn-outline" id="tryOnReset3D">بازنشانی مدل</button><button type="button" class="btn btn-primary" id="tryOnDownload">دریافت تصویر پیش‌نمایش</button></div>
              <p class="tryon-status" id="tryOnStatus" role="status" aria-live="polite">برای دیدن چهره خودت، یک عکس واضح انتخاب کن. بدون عکس هم می‌توانی مدل و لباس را ببینی.</p>
            </div>
          </div>
          <div class="tryon-privacy-note"><b>حریم خصوصی:</b> عکس فقط در همین مرورگر و روی همین دستگاه پردازش می‌شود؛ به سرور فرستاده نمی‌شود و در ذخیره‌سازی فروشگاه یا پشتیبان JSON قرار نمی‌گیرد. با بستن جزئیات محصول پاک می‌شود. برای تصویر کودک، فقط والد یا سرپرست قانونی عکس را انتخاب کند.</div>
          <p class="tryon-accuracy-note">این یک مدل سه‌بعدی سبک و قابل چرخش است؛ فرم بدن و لباس‌ها به‌صورت مدل هندسی تقریبی ساخته می‌شوند، نه اسکن بدن یا شبیه‌سازی فیزیک پارچه. عکس چهره با تشخیص خودکار شناسایی نمی‌شود و فقط با برش دستی روی صورت مدل قرار می‌گیرد. قد و فرم بدن را خودت تنظیم کن. برای نمایش دقیق‌تر هر کالا، در مرحله بعد باید مدل اختصاصی سه‌بعدی GLB/GLTF همان لباس تهیه و به محصول متصل شود؛ این پیش‌نمایش سایز یا تن‌خور واقعی را تضمین نمی‌کند.</p>
        </section>
      </div>` : ''}<small class="muted">موجودی نمایشی: ${fa(product.stock)} عدد</small></div>
  </div>`;
  setViewerAngle(viewerAngle);
  bindVirtualTryOn();
}

function setViewerAngle(value) {
  const angle = Math.max(-180, Math.min(180, Number(value) || 0));
  viewerAngle = angle;
  const stage = $('#productViewerStage');
  const slider = $('#viewerAngle');
  const output = $('#viewerAngleOutput');
  if (stage) stage.style.setProperty('--viewer-angle', `${angle}deg`);
  if (slider) slider.value = String(Math.round(angle));
  if (output) output.textContent = `${fa(Math.round(angle))}°`;
}

function init3DInteractions() {
  // Product cards intentionally stay still: the futuristic treatment is limited
  // to static lighting, fine borders and clearer product actions in #products.
  // Keep the existing subtle hero-image parallax separate from the product grid.
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;
  const hero = $('.hero-visual');
  const heroFrame = $('.hero-image-wrap');
  if (hero && heroFrame) {
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const rect = hero.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      heroFrame.style.setProperty('--hero-tilt-x', `${(0.5 - y) * 5}deg`);
      heroFrame.style.setProperty('--hero-tilt-y', `${(x - 0.5) * 7}deg`);
    });
    hero.addEventListener('pointerleave', () => {
      heroFrame.style.removeProperty('--hero-tilt-x');
      heroFrame.style.removeProperty('--hero-tilt-y');
    });
  }
}

function toggleWishlist(id) {
  const nextWishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist,id];
  if (!persistSnapshot({products, cart, wishlist:nextWishlist, orders, settings})) return;
  wishlist = nextWishlist;
  renderProducts();
  if (currentProduct?.id === id) renderProductModal();
  toast(wishlist.includes(id) ? 'به علاقه‌مندی‌ها اضافه شد.' : 'از علاقه‌مندی‌ها حذف شد.');
}

function openCheckout() {
  if (!cart.length) { toast('سبد خرید خالی است.'); return; }
  closeCart();
  $('#checkoutBackdrop').classList.add('show');
  $('#checkoutModal').classList.add('show');
  activateDialog($('#checkoutModal'), $('#cartBtn'));
  $('#checkoutTotal').textContent = money(cart.reduce((sum,item) => sum + ((productById(item.id)?.price || 0) * item.qty), 0));
}
function closeCheckout() {
  $('#checkoutBackdrop').classList.remove('show');
  $('#checkoutModal').classList.remove('show');
  deactivateDialog($('#checkoutModal'));
  const form = $('#checkoutForm');
  if (form && checkoutFormMarkup && form.querySelector('.success-order')) form.innerHTML = checkoutFormMarkup;
}

function handleCheckout(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const nameInput = form.querySelector('[name="name"]');
  const phoneInput = form.querySelector('[name="phone"]');
  const addressInput = form.querySelector('[name="address"]');
  if (nameInput) nameInput.value = nameInput.value.trim();
  if (phoneInput) phoneInput.value = normalizeIranPhone(phoneInput.value);
  if (addressInput) addressInput.value = addressInput.value.trim();
  if (!form.reportValidity()) return;
  if (!/^09\d{9}$/.test(phoneInput?.value || '')) { toast('شماره موبایل باید ۱۱ رقم و با 09 شروع شود.'); phoneInput?.focus(); return; }
  if (orders.length >= DATA_LIMITS.orders) { toast('سقف ۱۰۰۰ سفارش دمو پر شده است؛ ابتدا از سفارش‌ها خروجی بگیر و داده‌های آزمایشی را مدیریت کن.'); return; }
  const data = new FormData(form);

  // Re-check stock across every size/color line for each product before creating the demo order.
  const cartTotals = new Map();
  for (const item of cart) cartTotals.set(item.id, (cartTotals.get(item.id) || 0) + Number(item.qty));
  for (const [productId, quantity] of cartTotals) {
    const product = productById(productId);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || Number(product.stock) < quantity) {
      toast(`موجودی «${product?.title || 'یکی از کالاها'}» برای مجموع رنگ‌ها و سایزهای انتخاب‌شده کافی نیست. سبد خرید را بررسی کن.`);
      renderCart();
      return;
    }
  }

  const total = cart.reduce((sum,item) => sum + (Number(productById(item.id)?.price || 0) * Number(item.qty)), 0);
  if (!Number.isSafeInteger(total)) { toast('مبلغ سفارش از محدوده قابل محاسبه خارج است.'); return; }
  let orderId;
  do { orderId = `TS-${Date.now()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`; } while (orders.some(existing => existing.id === orderId));
  const order = {
    id: orderId,
    name: String(data.get('name')).trim(),
    phone: normalizeIranPhone(data.get('phone')),
    address: String(data.get('address')).trim(),
    items: cart.map(item => ({...item, title:productById(item.id)?.title || 'محصول'})),
    total,
    createdAt: new Date().toISOString(),
    status: 'آزمایشی'
  };
  const nextOrders = [order, ...orders];
  const nextProducts = products.map(product => {
    const quantity = cartTotals.get(product.id) || 0;
    return quantity ? {...product, stock:Math.max(0, Number(product.stock) - quantity)} : product;
  });
  const nextCart = [];
  if (!persistSnapshot({products:nextProducts, cart:nextCart, wishlist, orders:nextOrders, settings})) return;

  products = nextProducts;
  orders = nextOrders;
  cart = nextCart;
  renderCart();
  renderAdmin();
  renderProducts();
  form.innerHTML = `<div class="success-order"><div class="success-mark">✓</div><h2>سفارش آزمایشی ثبت شد</h2><p>این سفارش فقط در همین مرورگر ذخیره می‌شود. هیچ پرداختی انجام نشده و اطلاعات به فروشنده یا سرور ارسال نمی‌شود.</p><div class="order-code">${escapeHtml(orderId)}</div><button type="button" class="btn btn-primary btn-full" data-finish-order>متوجه شدم</button></div>`;
  toast('سفارش آزمایشی ثبت شد.');
}

function renderAdmin() {
  $('#adminProductCount').textContent = fa(products.length);
  $('#adminOrderCount').textContent = fa(orders.length);
  $('#adminStockCount').textContent = fa(products.reduce((sum,p) => sum + Number(p.stock || 0),0));
  $('#adminProducts').innerHTML = products.map(product => `<div class="admin-product-row"><img src="${escapeHtml(product.image)}" alt=""><div><b>${escapeHtml(product.title)}</b><small>${escapeHtml(product.category)} · ${fa(product.stock)} عدد</small></div><input type="number" min="0" step="1000" value="${Number(product.price)}" data-admin-price="${escapeHtml(product.id)}" aria-label="قیمت ${escapeHtml(product.title)}"><button type="button" data-admin-edit="${escapeHtml(product.id)}">ویرایش کامل</button><button type="button" class="admin-delete-btn" data-admin-delete="${escapeHtml(product.id)}">حذف</button></div>`).join('');
  $('#adminOrders').innerHTML = orders.length ? orders.map(order => {
    const items = Array.isArray(order.items) ? order.items : [];
    const itemSummary = items.map(item => `${String(item.title || productById(item.id)?.title || 'محصول').slice(0,100)} × ${Math.max(1,Math.min(Number(item.qty)||1,100000))} · ${String(item.size||'').slice(0,30)} · ${String(item.color||'').slice(0,20)}`).join('، ');
    const statusLabels = {'آزمایشی':'آزمایشی','در حال آماده‌سازی':'آماده‌سازی نمایشی','ارسال‌شده':'ارسال نمایشی','تکمیل‌شده':'تکمیل نمایشی','لغوشده':'لغو نمایشی'};
    return `<div class="admin-order-row"><div><b>${escapeHtml(order.id)} · ${escapeHtml(order.name)}</b><small>${escapeHtml(order.phone)} · ${fa(items.length)} قلم · ${new Date(order.createdAt).toLocaleDateString('fa-IR')}</small><small class="admin-order-items">اقلام: ${escapeHtml(itemSummary || 'جزئیات در دسترس نیست')}</small></div><strong>${money(order.total)}</strong><select data-order-status="${escapeHtml(order.id)}" aria-label="وضعیت نمایشی سفارش">${Object.entries(statusLabels).map(([status,label]) => `<option value="${escapeHtml(status)}" ${order.status===status?'selected':''}>${escapeHtml(label)}</option>`).join('')}</select></div>`;
  }).join('') : '<div class="empty-admin-orders">هنوز سفارشی در این مرورگر ثبت نشده است.</div>';
  fillStoreSettingsForm();
}

function showProductForm(product = null) {
  const host = $('#adminProductFormHost');
  const old = $('#adminProductForm');
  if (old) old.remove();
  const form = document.createElement('form');
  form.id = 'adminProductForm';
  form.className = 'admin-form product-admin-form';
  form.dataset.productId = product?.id || '';
  const value = key => escapeHtml(product?.[key] ?? '');
  form.innerHTML = `
    <div class="admin-form-heading wide"><strong>${product ? 'ویرایش محصول' : 'افزودن محصول جدید'}</strong><button type="button" class="text-link" data-cancel-product-form>بستن</button></div>
    <label>نام محصول<input name="title" required minlength="2" maxlength="100" value="${value('title')}" placeholder="نام محصول"></label>
    <label>دسته‌بندی<select name="category"><option ${product?.category==='پوشاک'?'selected':''}>پوشاک</option><option ${product?.category==='کیف و کفش'?'selected':''}>کیف و کفش</option><option ${product?.category==='اکسسوری'?'selected':''}>اکسسوری</option></select></label>
    <label>قیمت (تومان)<input name="price" required type="number" min="1000" max="1000000000" step="1000" value="${value('price')}" placeholder="قیمت"></label>
    <label>قیمت قبلی (اختیاری)<input name="oldPrice" type="number" min="0" max="1000000000" step="1000" value="${value('oldPrice')}" placeholder="قیمت قبل از تخفیف"></label>
    <label>موجودی<input name="stock" required type="number" min="0" max="100000" step="1" value="${value('stock')}" placeholder="موجودی"></label>
    <label>نشان محصول<input name="badge" maxlength="24" value="${value('badge')}" placeholder="مثلاً جدید یا پرفروش"></label>
    <label class="wide">نشانی عکس (اختیاری)<input name="image" type="text" maxlength="500" value="${value('image')}" placeholder="نشانی HTTPS یا فایل assets/؛ برای حریم خصوصی، تصویر روی هاست خودت باشد"></label>
    <label>سایزها (با ویرگول جدا کن)<input name="sizes" maxlength="120" value="${escapeHtml((product?.sizes || ['فری‌سایز']).join(', '))}" placeholder="S, M, L, XL"></label>
    <label>رنگ‌ها (کد HEX با ویرگول)<input name="colors" maxlength="160" value="${escapeHtml((product?.colors || ['#d2c4ad']).join(', '))}" placeholder="#d2c4ad, #303a32"></label>
    <label>نوع لباس در پرو مجازی<select name="tryOnType"><option value="top" ${product?.tryOnType==='top'?'selected':''}>تیشرت / شومیز / بالاپوش</option><option value="outerwear" ${product?.tryOnType==='outerwear'?'selected':''}>مانتو / کت / لباس بیرونی</option><option value="pants" ${product?.tryOnType==='pants'?'selected':''}>شلوار</option><option value="dress" ${product?.tryOnType==='dress'?'selected':''}>پیراهن / لباس یک‌تکه</option></select></label>
    <label class="wide">لایه اختصاصی لباس برای پرو دقیق‌تر (اختیاری)<input name="tryOnImage" type="text" maxlength="240" value="${value('tryOnImage')}" placeholder="assets/tryon/my-garment.png"><small class="admin-helper">فایل PNG یا WebP شفاف با اندازه ۶۰۰×۸۰۰، هم‌تراز با آدمک؛ باید داخل پوشه assets باشد. نشانی بیرونی یا SVG پذیرفته نمی‌شود. بدون این فایل، شکل تقریبی لباس نمایش داده می‌شود.</small></label>
    <label class="wide">توضیحات محصول<textarea name="description" rows="3" maxlength="1200" placeholder="توضیحات کوتاه محصول">${value('description')}</textarea></label>
    <div class="wide admin-form-actions"><button class="btn btn-dark" type="submit">${product ? 'ذخیره تغییرات' : 'ذخیره محصول'}</button><button class="btn btn-outline" type="button" data-cancel-product-form>انصراف</button></div>`;
  host.append(form);
  form.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function saveAdminProduct(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const title = String(data.get('title') || '').trim();
  const price = Number(data.get('price'));
  const oldPrice = Number(data.get('oldPrice')) || 0;
  const stock = Number(data.get('stock'));
  if (title.length < 2 || title.length > 100 || !Number.isSafeInteger(price) || price < 1000 || price > 1000000000 || !Number.isInteger(stock) || stock < 0 || stock > 100000) {
    toast('نام، قیمت و موجودی را درست وارد کن.'); return;
  }
  if (oldPrice && (!Number.isSafeInteger(oldPrice) || oldPrice <= price || oldPrice > 1000000000)) { toast('قیمت قبلی باید از قیمت فعلی بیشتر باشد.'); return; }
  const colors = asList(data.get('colors')).filter(color => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color));
  if (!colors.length) { toast('حداقل یک رنگ معتبر با کد HEX وارد کن.'); return; }
  const sizes = asList(data.get('sizes'));
  if (!sizes.length) { toast('حداقل یک سایز یا گزینه فری‌سایز وارد کن.'); return; }
  const image = safeImageValue(data.get('image'));
  const payload = {
    title, category:['پوشاک','کیف و کفش','اکسسوری'].includes(String(data.get('category'))) ? String(data.get('category')) : 'پوشاک',
    price, oldPrice, stock,
    badge:String(data.get('badge') || '').trim().slice(0,24),
    image, description:String(data.get('description') || '').trim().slice(0,1200),
    tryOnType:['top','outerwear','pants','dress'].includes(String(data.get('tryOnType'))) ? String(data.get('tryOnType')) : 'top',
    tryOnImage:safeTryOnImage(data.get('tryOnImage')),
    sizes, colors
  };
  const existingId = form.dataset.productId;
  let nextProducts;
  if (existingId) {
    if (!productById(existingId)) { toast('محصول موردنظر پیدا نشد.'); return; }
    nextProducts = products.map(product => product.id === existingId ? {...product, ...payload, oldPrice:oldPrice > price ? oldPrice : 0} : product);
  } else {
    if (products.length >= DATA_LIMITS.products) { toast('حداکثر ۵۰۰ محصول در این نسخه دمو پشتیبانی می‌شود.'); return; }
    let id = `p${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
    while (products.some(product => product.id === id)) id = `p${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
    nextProducts = [{id, ...payload}, ...products];
  }
  if (!persistSnapshot({products:nextProducts, cart, wishlist, orders, settings})) return;
  products = nextProducts;
  form.remove();
  renderAdmin(); renderProducts();
  toast(existingId ? 'محصول با موفقیت ویرایش شد.' : 'محصول جدید اضافه شد.');
}

function deleteAdminProduct(id) {
  const product = productById(id);
  if (!product || !confirm(`محصول «${product.title}» حذف شود؟ این کار فقط داده نمایشی همین مرورگر را تغییر می‌دهد.`)) return;
  const nextProducts = products.filter(item => item.id !== id);
  const nextCart = cart.filter(item => item.id !== id);
  const nextWishlist = wishlist.filter(item => item !== id);
  if (!persistSnapshot({products:nextProducts, cart:nextCart, wishlist:nextWishlist, orders, settings})) return;
  products = nextProducts; cart = nextCart; wishlist = nextWishlist;
  renderAdmin(); renderProducts(); renderCart();
  toast('محصول از کاتالوگ نمایشی حذف شد.');
}

function importBackupFile(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { toast('حجم فایل پشتیبان نباید بیشتر از ۵ مگابایت باشد.'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || ''));
      if (!data || !Array.isArray(data.products) || data.products.length > DATA_LIMITS.products ||
          (data.orders !== undefined && (!Array.isArray(data.orders) || data.orders.length > DATA_LIMITS.orders)) ||
          (data.cart !== undefined && (!Array.isArray(data.cart) || data.cart.length > DATA_LIMITS.cartLines)) ||
          (data.wishlist !== undefined && (!Array.isArray(data.wishlist) || data.wishlist.length > DATA_LIMITS.wishlist))) throw new Error('invalid');
      const usedIds = new Set();
      const cleanProducts = data.products.map((p, index) => {
        if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('product');
        const price = Number(p.price), stock = Number(p.stock);
        const title = String(p.title || '').trim();
        if (!title || title.length > 100 || !Number.isSafeInteger(price) || price < 1000 || price > 1000000000 || !Number.isInteger(stock) || stock < 0 || stock > 100000) throw new Error('product');
        let id = String(p.id || `import-${index}`).slice(0,80);
        if (!id || usedIds.has(id)) throw new Error('duplicate product id');
        usedIds.add(id);
        const oldPriceRaw = Number(p.oldPrice);
        const oldPrice = Number.isSafeInteger(oldPriceRaw) && oldPriceRaw > price && oldPriceRaw <= 1000000000 ? oldPriceRaw : 0;
        const colors = asList(Array.isArray(p.colors) ? p.colors.join(',') : p.colors).filter(color => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color));
        const sizes = asList(Array.isArray(p.sizes) ? p.sizes.join(',') : p.sizes);
        return {id,title,category:['پوشاک','کیف و کفش','اکسسوری'].includes(p.category)?p.category:'پوشاک',price,oldPrice,stock,badge:String(p.badge||'').slice(0,24),rating:(Number.isFinite(Number(p.rating)) && Number(p.rating)>=0 && Number(p.rating)<=5)?Number(p.rating):0,image:safeImageValue(p.image),description:String(p.description||'').slice(0,1200),tryOnType:['top','outerwear','pants','dress'].includes(p.tryOnType)?p.tryOnType:(/شلوار/.test(title)?'pants':/مانتو|کت/.test(title)?'outerwear':'top'),tryOnImage:safeTryOnImage(p.tryOnImage),sizes:sizes.length?sizes:['فری‌سایز'],colors:colors.length?colors:['#d2c4ad']};
      });
      const usedOrderIds = new Set();
      const cleanOrders = (data.orders || []).map(o => {
        if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('order');
        const orderId = String(o.id || '').trim().slice(0,70);
        if (!orderId || usedOrderIds.has(orderId)) throw new Error('duplicate order id');
        usedOrderIds.add(orderId);
        const total = Number(o.total);
        if (o.items !== undefined && (!Array.isArray(o.items) || o.items.length > DATA_LIMITS.orderItems)) throw new Error('order items');
        const rawItems = Array.isArray(o.items) ? o.items : [];
        if (rawItems.some(i => !i || typeof i !== 'object' || Array.isArray(i))) throw new Error('order item');
        const items = rawItems.map((i,index) => {
          const id = String(i.id || `archived-${orderId}-${index}`).slice(0,80);
          const product = cleanProducts.find(p=>p.id===id);
          const title = String(i.title || product?.title || 'محصول حذف‌شده').trim().slice(0,100) || 'محصول حذف‌شده';
          const qty = Number(i.qty);
          const size = String(i.size || 'فری‌سایز').slice(0,30);
          const color = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(i.color||''))?String(i.color):'';
          return {key:`${id}|${size}|${color}`,id,qty:Number.isInteger(qty)&&qty>0?Math.min(qty,100000):1,size,color,title};
        });
        const date = new Date(o.createdAt || Date.now());
        return {id:orderId,name:String(o.name||'').slice(0,100),phone:normalizeIranPhone(String(o.phone||'').slice(0,20)),address:String(o.address||'').slice(0,300),items,total:Number.isSafeInteger(total)&&total>=0?total:0,createdAt:Number.isNaN(date.getTime())?new Date().toISOString():date.toISOString(),status:['آزمایشی','در حال آماده‌سازی','ارسال‌شده','تکمیل‌شده','لغوشده'].includes(o.status)?o.status:'آزمایشی'};
      });
      const cleanCart = (Array.isArray(data.cart) ? data.cart : []).map(i => {
        if (!i || typeof i !== 'object' || Array.isArray(i)) throw new Error('cart item');
        const product = cleanProducts.find(p=>p.id===String(i.id));
        const qty = Number(i.qty);
        if (!product || !Number.isInteger(qty) || qty < 1 || qty > product.stock) throw new Error('cart quantity');
        const requestedSize = String(i.size || '').slice(0,30);
        const size = product.sizes.includes(requestedSize) ? requestedSize : product.sizes[0];
        const requestedColor = String(i.color || '');
        const color = product.colors.includes(requestedColor) ? requestedColor : product.colors[0];
        return {key:`${product.id}|${size}|${color}`,id:product.id,qty,size,color};
      });
      const cartByKey = new Map();
      for (const item of cleanCart) {
        const previous = cartByKey.get(item.key);
        const combinedQty = item.qty + (previous?.qty || 0);
        const stock = cleanProducts.find(p=>p.id===item.id)?.stock || 0;
        if (combinedQty > stock) throw new Error('combined cart quantity exceeds stock');
        cartByKey.set(item.key, {...item, qty:combinedQty});
      }
      const uniqueCart = [...cartByKey.values()];
      const cartTotalsByProduct = new Map();
      for (const item of uniqueCart) {
        const total = (cartTotalsByProduct.get(item.id) || 0) + item.qty;
        const product = cleanProducts.find(p=>p.id===item.id);
        if (!product || total > product.stock) throw new Error('cart quantity exceeds product stock across variants');
        cartTotalsByProduct.set(item.id, total);
      }
      const cleanWishlist = Array.isArray(data.wishlist) ? [...new Set(data.wishlist.map(String).filter(id => cleanProducts.some(p=>p.id===id)))].slice(0,500) : [];
      const rawSettings = data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings) ? data.settings : {};
      const cleanSettings = {...defaultSettings};
      for (const key of ['storeName','tagline','heroLine1','heroLine2','heroDescription','phone','email','address']) {
        if (rawSettings[key] !== undefined) cleanSettings[key] = String(rawSettings[key]).slice(0, ({storeName:32,tagline:48,heroLine1:40,heroLine2:40,heroDescription:240,phone:30,email:100,address:180})[key]);
      }
      if (!cleanSettings.storeName.trim() || !cleanSettings.tagline.trim() || !cleanSettings.heroLine1.trim() || !cleanSettings.heroLine2.trim() || !cleanSettings.heroDescription.trim()) throw new Error('settings');
      if (cleanSettings.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanSettings.email)) throw new Error('email');
      if (/^#[0-9a-f]{6}$/i.test(String(rawSettings.accentColor||''))) cleanSettings.accentColor = rawSettings.accentColor;
      if (/^#[0-9a-f]{6}$/i.test(String(rawSettings.backgroundColor||''))) cleanSettings.backgroundColor = rawSettings.backgroundColor;
      if (typeof rawSettings.fontFamily === 'string' && Object.prototype.hasOwnProperty.call(FONT_STACKS, rawSettings.fontFamily)) cleanSettings.fontFamily = rawSettings.fontFamily;
      if (['soft','sharp','minimal'].includes(rawSettings.cardStyle)) cleanSettings.cardStyle = rawSettings.cardStyle;
      if (['light','dark'].includes(rawSettings.themeMode)) cleanSettings.themeMode = rawSettings.themeMode;
      cleanSettings.logoImage = rawSettings.logoImage ? safeImageValue(rawSettings.logoImage) : '';
      cleanSettings.heroImage = rawSettings.heroImage ? safeImageValue(rawSettings.heroImage) : '';

      if (!confirm('بازیابی پشتیبان، محصولات و سفارش‌ها و تنظیمات فعلی همین مرورگر را جایگزین می‌کند. پیش از ادامه از اطلاعات فعلی پشتیبان بگیر. ادامه می‌دهی؟')) return;
      const snapshot = {products:cleanProducts, cart:uniqueCart, wishlist:cleanWishlist, orders:cleanOrders, settings:cleanSettings};
      if (!persistSnapshot(snapshot)) return;
      products = cleanProducts; orders = cleanOrders; cart = uniqueCart; wishlist = cleanWishlist; settings = cleanSettings;
      applyStoreSettings(); renderProducts(); renderCart(); renderAdmin();
      toast('پشتیبان با موفقیت بازیابی شد.');
    } catch (error) { console.error('Backup import rejected', error); toast('فایل پشتیبان معتبر نیست یا ساختار آن پشتیبانی نمی‌شود؛ داده‌های فعلی تغییر نکردند.'); }
  };
  reader.onerror = () => toast('خواندن فایل پشتیبان ناموفق بود.');
  reader.readAsText(file);
}

function exportOrdersCsv() {
  if (!orders.length) { toast('هنوز سفارش آزمایشی برای خروجی وجود ندارد.'); return; }
  if (!confirm('فایل CSV شامل نام، شماره موبایل و نشانی ثبت‌شده در سفارش‌های آزمایشی است. آن را در محل امن ذخیره کن. ادامه می‌دهی؟')) return;
  const rows = [['شناسه سفارش','نام','موبایل','نشانی','مبلغ تومان','وضعیت','تاریخ']];
  orders.forEach(order => rows.push([order.id,order.name,order.phone,order.address,order.total,order.status,order.createdAt]));
  const safeCell = value => { const text = String(value ?? ''); return /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text; };
  const csv = '\uFEFF' + rows.map(row => row.map(value => `"${safeCell(value).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  const blob = new Blob([csv],{type:'text/csv;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='tiasik-demo-orders.csv'; document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('فایل CSV سفارش‌های نمایشی آماده شد.');
}

function updateAdminPrice(id, input) {
  const product = productById(id);
  const price = Number(input.value);
  if (!product || !Number.isSafeInteger(price) || price < 1000 || price > 1000000000) {
    toast('قیمت معتبر وارد کن.'); renderAdmin(); return;
  }
  const nextProducts = products.map(item => item.id === id ? {...item, price, oldPrice:item.oldPrice > price ? item.oldPrice : 0} : item);
  if (!persistSnapshot({products:nextProducts, cart, wishlist, orders, settings})) { renderAdmin(); return; }
  products = nextProducts;
  renderProducts(); renderAdmin();
  toast('قیمت در نسخه نمایشی ذخیره شد.');
}

function exportBackup() {
  if (!confirm('فایل پشتیبان شامل اطلاعات سفارش‌های آزمایشی مانند نام، موبایل و نشانی است. فقط در محل امن ذخیره شود. ادامه می‌دهی؟')) return;
  const blob = new Blob([JSON.stringify({version:2,products,cart,wishlist,orders,settings,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'tiasik-demo-backup.json'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('فایل پشتیبان آماده شد.');
}

function resetDemo() {
  if (!confirm('داده‌های نمایشی شامل محصولات، سبد، علاقه‌مندی‌ها، سفارش‌ها و تنظیمات ظاهر به حالت اولیه برگردند؟ این کار قابل بازگشت نیست مگر از پشتیبان استفاده کنی.')) return;
  const snapshot = {products:structuredClone(seedProducts), cart:[], wishlist:[], orders:[], settings:{...defaultSettings}};
  if (!persistSnapshot(snapshot)) return;
  products = snapshot.products; cart = snapshot.cart; wishlist = snapshot.wishlist; orders = snapshot.orders; settings = snapshot.settings;
  applyStoreSettings(); renderProducts(); renderCart(); renderAdmin(); toast('اطلاعات و ظاهر نمایشی به حالت اولیه برگشت.');
}

function openAdmin(opener=document.activeElement) {
  renderAdmin();
  $('#adminBackdrop').classList.add('show');
  $('#adminModal').classList.add('show');
  activateDialog($('#adminModal'), opener);
}
function openOwnerSettings(opener=document.activeElement) {
  openAdmin(opener);
  const panel = $('#adminSettingsPanel');
  if (panel) { panel.hidden = false; fillStoreSettingsForm(); }
  $('#toggleStoreSettings')?.setAttribute('aria-expanded', 'true');
  const modal = $('#adminModal');
  if (modal) modal.scrollTop = 0;
}
function toggleStoreTheme() {
  const next = {...settings, themeMode: settings.themeMode === 'dark' ? 'light' : 'dark'};
  if (!persistSnapshot({products, cart, wishlist, orders, settings:next})) return;
  settings = next;
  applyStoreSettings();
  toast(settings.themeMode === 'dark' ? 'حالت تاریک فعال شد.' : 'حالت روشن فعال شد.');
}
function closeAdmin() {
  $('#adminBackdrop').classList.remove('show');
  $('#adminModal').classList.remove('show');
  deactivateDialog($('#adminModal'));
}

function syncSearch(value) {
  currentSearch = value;
  $('#headerSearch').value = value;
  $('#productSearch').value = value;
  renderProducts();
}

function initEvents() {
  // Centralized image fallback avoids inline event-handler attributes and prevents fallback loops.
  document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = 'assets/product-placeholder.svg';
  }, true);
  init3DInteractions();
  $('#filterRow').addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (button) setCategory(button.dataset.category);
  });
  $('#productGrid').addEventListener('keydown', event => {
    const target = event.target.closest('[data-open-product]');
    if (event.target.closest('button, a, input, select, textarea')) return;
    if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openProduct(target.dataset.openProduct, target); }
  });
  $('#productGrid').addEventListener('click', event => {
    const wish = event.target.closest('[data-wishlist]');
    if (wish) { event.stopPropagation(); toggleWishlist(wish.dataset.wishlist); return; }
    const quick = event.target.closest('[data-quick-add]');
    if (quick) { event.stopPropagation(); const card = quick.closest('[data-product-id]'); openProduct(quick.dataset.quickAdd, card || quick); return; }
    const open = event.target.closest('[data-open-product]');
    if (open) openProduct(open.dataset.openProduct, open);
  });
  $('#sortSelect').addEventListener('change', renderProducts);
  $('#sizeFilter').addEventListener('change', event => { productFilters.size = event.target.value; renderProducts(); });
  $('#colorFilter').addEventListener('change', event => { productFilters.color = event.target.value; renderProducts(); });
  $('#priceMaxRange').addEventListener('input', event => { productFilters.maxPrice = Number(event.target.value); renderProducts(); });
  $('#stockOnlyFilter').addEventListener('change', event => { productFilters.inStock = event.target.checked; renderProducts(); });
  $('#clearAdvancedFilters').addEventListener('click', clearAdvancedFilters);
  $('#productSearch').addEventListener('input', event => syncSearch(event.target.value));
  $('#headerSearch').addEventListener('input', event => { syncSearch(event.target.value); if(event.target.value) $('#products').scrollIntoView({behavior:'smooth'}); });
  $('#clearFilters').addEventListener('click', () => { activeCategory='همه'; productFilters={size:'',color:'',maxPrice:maxPriceLimit || null,inStock:false}; syncSearch(''); $$('.filter-chip').forEach(btn=>btn.classList.toggle('active',btn.dataset.category==='همه')); });
  $('#showAllBtn').addEventListener('click', () => setCategory('همه'));
  $$('[data-category-link]').forEach(link => link.addEventListener('click', () => setCategory(link.dataset.categoryLink)));
  $$('.category-card').forEach(card => card.addEventListener('click', () => setCategory(card.dataset.category)));
  $('#cartBtn').addEventListener('click', openCart);
  $('#drawerBackdrop').addEventListener('click', closeCart);
  $$('[data-close-drawer]').forEach(btn => btn.addEventListener('click', closeCart));
  $('#cartItems').addEventListener('click', event => {
    const remove = event.target.closest('[data-remove-cart]');
    if (remove) { const nextCart = cart.filter(item => item.key !== remove.dataset.removeCart); if (persistSnapshot({products, cart:nextCart, wishlist, orders, settings})) { cart = nextCart; renderCart(); } return; }
    const qty = event.target.closest('[data-qty]');
    if (qty) {
      const item = cart.find(entry => entry.key === qty.dataset.key);
      const product = item && productById(item.id);
      if (!item || !product) return;
      const direction = Number(qty.dataset.qty);
      const totalForProduct = cart.reduce((sum,entry) => sum + (entry.id === product.id ? Number(entry.qty) || 0 : 0), 0);
      if (direction > 0 && totalForProduct >= product.stock) { toast('مجموع تعداد این کالا در همه رنگ‌ها و سایزها به سقف موجودی رسیده است.'); return; }
      const nextCart = cart.map(entry => ({...entry}));
      const nextItem = nextCart.find(entry => entry.key === qty.dataset.key);
      nextItem.qty = Math.max(0,Math.min(product.stock,nextItem.qty + direction));
      const cleanedCart = nextCart.filter(entry => entry.qty > 0);
      if (persistSnapshot({products, cart:cleanedCart, wishlist, orders, settings})) { cart = cleanedCart; renderCart(); }
    }
  });
  $('#checkoutBtn').addEventListener('click',openCheckout);
  $('#checkoutBackdrop').addEventListener('click',closeCheckout);
  $$('[data-close-checkout]').forEach(btn=>btn.addEventListener('click',closeCheckout));
  $('#checkoutForm').addEventListener('submit',handleCheckout);
  $('#checkoutForm [name="phone"]').addEventListener('input', event => { const normalized = normalizeIranPhone(event.target.value); if (normalized !== event.target.value) { const start = event.target.selectionStart; event.target.value = normalized; event.target.setSelectionRange(start, start); } });
  $('#checkoutModal').addEventListener('click',event=>{if(event.target.closest('[data-finish-order]')){closeCheckout();event.currentTarget.querySelector('#checkoutForm')?.reset();}});
  $('#productModalBackdrop').addEventListener('click',closeProduct);
  $$('[data-close-product]').forEach(btn=>btn.addEventListener('click',closeProduct));
  $('#productModal').addEventListener('click',event=>{
    if (event.target.closest('#virtualTryOnToggle')) {
      virtualTryOnState.open = !virtualTryOnState.open;
      const panel = $('#virtualTryOnPanel');
      const toggle = $('#virtualTryOnToggle');
      if (panel && toggle) { panel.hidden = !virtualTryOnState.open; toggle.setAttribute('aria-expanded',String(virtualTryOnState.open)); const arrow=toggle.querySelector('.tryon-toggle-arrow'); if (arrow) arrow.textContent=virtualTryOnState.open?'−':'+'; }
      if (virtualTryOnState.open) renderVirtualTryOn();
      return;
    }
    const size=event.target.closest('[data-detail-size]');
    const color=event.target.closest('[data-detail-color]');
    const step=event.target.closest('[data-viewer-step]');
    if(size){selectedSize=size.dataset.detailSize;renderProductModal();}
    if(color){selectedColor=color.dataset.detailColor;renderProductModal();}
    if(step){setViewerAngle(viewerAngle + Number(step.dataset.viewerStep));return;}
    if(event.target.closest('[data-viewer-reset]')){setViewerAngle(0);return;}
    if(event.target.closest('#detailAddBtn')){if(addToCart(currentProduct?.id,selectedSize,selectedColor)) closeProduct();}
    if(event.target.closest('#detailWishBtn') && currentProduct)toggleWishlist(currentProduct.id);
  });
  $('#productModal').addEventListener('input',event=>{
    if(event.target.id==='viewerAngle') setViewerAngle(event.target.value);
  });
  const viewerStage = $('#productModal');
  viewerStage.addEventListener('pointerdown',event=>{
    const stage=event.target.closest('#productViewerStage');
    if(!stage || event.button > 0) return;
    viewerDragging=true; viewerPointerId=event.pointerId;
    viewerDragStartX=event.clientX; viewerDragStartAngle=viewerAngle;
    stage.classList.add('is-dragging');
    try { stage.setPointerCapture(event.pointerId); } catch {}
  });
  viewerStage.addEventListener('pointermove',event=>{
    if(!viewerDragging || event.pointerId!==viewerPointerId) return;
    const stage=event.target.closest('#productViewerStage') || $('#productViewerStage');
    if(!stage) return;
    const width=Math.max(180,stage.clientWidth);
    setViewerAngle(viewerDragStartAngle + (event.clientX-viewerDragStartX)/width*180);
  });
  const stopViewerDrag=event=>{
    if(!viewerDragging || (event.pointerId!==undefined && event.pointerId!==viewerPointerId)) return;
    viewerDragging=false; viewerPointerId=null;
    $('#productViewerStage')?.classList.remove('is-dragging');
  };
  viewerStage.addEventListener('pointerup',stopViewerDrag);
  viewerStage.addEventListener('pointercancel',stopViewerDrag);
  $('#wishlistBtn').addEventListener('click',()=>{
    if(!wishlist.length){toast('هنوز محصولی ذخیره نکرده‌ای.');return;}
    const saved=products.filter(p=>wishlist.includes(p.id)).map(p=>p.title).join('، ');
    toast(`علاقه‌مندی‌ها: ${saved}`);
  });
  $('#adminBackdrop').addEventListener('click',closeAdmin);
  $('#themeToggleBtn').addEventListener('click', toggleStoreTheme);
  $$('[data-close-admin]').forEach(btn=>btn.addEventListener('click',closeAdmin));
  $('#addProductBtn').addEventListener('click',()=>showProductForm());
  $('#adminModal').addEventListener('submit',event=>{
    if(event.target.id==='adminProductForm') saveAdminProduct(event);
    if(event.target.id==='storeSettingsForm') saveStoreSettings(event);
  });
  $('#adminModal').addEventListener('click',event=>{
    if(event.target.closest('[data-cancel-product-form]')) { $('#adminProductForm')?.remove(); return; }
    const edit=event.target.closest('[data-admin-edit]');
    if(edit) { const product=productById(edit.dataset.adminEdit); if(product) showProductForm(product); return; }
    const remove=event.target.closest('[data-admin-delete]');
    if(remove) { deleteAdminProduct(remove.dataset.adminDelete); return; }
  });
  $('#toggleStoreSettings').addEventListener('click',()=>{
    const panel=$('#adminSettingsPanel'); panel.hidden=!panel.hidden;
    $('#toggleStoreSettings').setAttribute('aria-expanded', String(!panel.hidden));
    if(!panel.hidden) fillStoreSettingsForm();
  });
  $('#storeSettingsForm').addEventListener('input', event => renderAppearancePreview(event));
  $('#storeSettingsForm').addEventListener('change', event => renderAppearancePreview(event));
  $('#resetAppearanceBtn').addEventListener('click', resetAppearanceForm);
  $('#exportOrdersCsv').addEventListener('click',exportOrdersCsv);
  $('#importDataBtn').addEventListener('click',()=>$('#importBackupFile').click());
  $('#importBackupFile').addEventListener('change',event=>{importBackupFile(event.target.files?.[0]);event.target.value='';});
  $('#adminOrders').addEventListener('change',event=>{
    const status = event.target.closest('[data-order-status]');
    if (!status) return;
    if (!['آزمایشی','در حال آماده‌سازی','ارسال‌شده','تکمیل‌شده','لغوشده'].includes(status.value)) { renderAdmin(); return; }
    if (!orders.some(item => item.id === status.dataset.orderStatus)) return;
    const nextOrders = orders.map(item => item.id === status.dataset.orderStatus ? {...item, status:status.value} : item);
    if (!persistSnapshot({products, cart, wishlist, orders:nextOrders, settings})) { renderAdmin(); return; }
    orders = nextOrders;
    toast('وضعیت سفارش آزمایشی تغییر کرد.');
  });
  $('#adminProducts').addEventListener('change',event=>{
    const input=event.target.closest('[data-admin-price]');
    if(input)updateAdminPrice(input.dataset.adminPrice,input);
  });
  $('#exportDataBtn').addEventListener('click',exportBackup);
  $('#resetDataBtn').addEventListener('click',resetDemo);
  $('#newsletterForm').addEventListener('submit',event=>{event.preventDefault();toast('این فرم در نسخه نمایشی است و هنوز به سامانه خبرنامه وصل نشده.');event.currentTarget.reset();});
  $('#mobileMenuBtn').addEventListener('click',()=>$('#mainNav').classList.toggle('open'));
  $('#mainNav').addEventListener('click',event=>{if(event.target.closest('a'))$('#mainNav').classList.remove('open');});
  document.addEventListener('keydown', event => {
    const target = event.target;
    const isTyping = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    // Owner console is deliberately unavailable on hosted HTTP(S) storefronts.
    // The shortcut is retained only for local file:// preview and is NOT authentication.
    const isLocalPreview = location.protocol === 'file:' || ['localhost','127.0.0.1'].includes(location.hostname);
    if (isLocalPreview && !isTyping && event.ctrlKey && event.altKey && event.shiftKey && !event.metaKey && event.code === 'KeyM' && !$('#adminModal').classList.contains('show') && openDialogs.length === 0) {
      event.preventDefault();
      openOwnerSettings();
      toast('پنل نمایشی فقط برای پیش‌نمایش محلی باز شد؛ این میانبر قفل امنیتی نیست.');
    }
  });
  document.addEventListener('keydown', trapDialogFocus);
}

function sanitizeInitialState() {
  const seen = new Set();
  const cleanProducts = (Array.isArray(products) ? products : []).slice(0, DATA_LIMITS.products).filter(p => p && typeof p === 'object' && !Array.isArray(p)).map((p, index) => {
    const title = String(p.title || '').trim();
    const price = Number(p.price), stock = Number(p.stock);
    if (!title || title.length > 100 || !Number.isSafeInteger(price) || price < 1000 || price > 1000000000 || !Number.isInteger(stock) || stock < 0 || stock > 100000) return null;
    let id = String(p.id || `saved-${index}`).slice(0,80);
    if (!id || seen.has(id)) return null;
    seen.add(id);
    const old = Number(p.oldPrice);
    const colors = asList(Array.isArray(p.colors) ? p.colors.join(',') : p.colors).filter(c => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(c));
    const sizes = asList(Array.isArray(p.sizes) ? p.sizes.join(',') : p.sizes);
    const inferredTryOnType = /شلوار/.test(title) ? 'pants' : /مانتو|کت/.test(title) ? 'outerwear' : 'top';
    const tryOnType = ['top','outerwear','pants','dress'].includes(p.tryOnType) ? p.tryOnType : inferredTryOnType;
    return {id,title,category:['پوشاک','کیف و کفش','اکسسوری'].includes(p.category)?p.category:'پوشاک',price,oldPrice:Number.isSafeInteger(old)&&old>price&&old<=1000000000?old:0,stock,badge:String(p.badge||'').slice(0,24),rating:Number.isFinite(Number(p.rating))&&Number(p.rating)>=0&&Number(p.rating)<=5?Number(p.rating):0,colors:colors.length?colors:['#d2c4ad'],sizes:sizes.length?sizes:['فری‌سایز'],image:safeImageValue(p.image),description:String(p.description||'').slice(0,1200),tryOnType,tryOnImage:safeTryOnImage(p.tryOnImage)};
  }).filter(Boolean);
  products = Array.isArray(products) ? cleanProducts : structuredClone(seedProducts);
  const normalizedCart = (Array.isArray(cart) ? cart : []).filter(i => i && typeof i === 'object' && products.some(p=>p.id===String(i.id)) && Number.isInteger(Number(i.qty)) && Number(i.qty)>0).map(i => {
    const product = productById(String(i.id));
    const size = product.sizes.includes(String(i.size)) ? String(i.size) : product.sizes[0];
    const color = product.colors.includes(String(i.color)) ? String(i.color) : product.colors[0];
    return {key:`${product.id}|${size}|${color}`,id:product.id,qty:Math.min(Number(i.qty),100000),size,color};
  });
  const normalizedCartByKey = new Map();
  for (const item of normalizedCart) {
    const previous = normalizedCartByKey.get(item.key);
    normalizedCartByKey.set(item.key,{...item,qty:item.qty+(previous?.qty||0)});
  }
  const normalizedCartLines = [...normalizedCartByKey.values()].slice(0,DATA_LIMITS.cartLines);
  const initialCartTotals = new Map();
  let initialCartInvalid = false;
  for (const item of normalizedCartLines) {
    const total = (initialCartTotals.get(item.id)||0)+item.qty;
    if (total > (productById(item.id)?.stock || 0)) { initialCartInvalid = true; break; }
    initialCartTotals.set(item.id,total);
  }
  cart = initialCartInvalid ? [] : normalizedCartLines;
  wishlist = [...new Set((Array.isArray(wishlist)?wishlist:[]).map(String).filter(id=>products.some(p=>p.id===id)))].slice(0,500);
  const seenOrders = new Set();
  orders = (Array.isArray(orders)?orders:[]).filter(o=>o&&typeof o==='object'&&!Array.isArray(o)).slice(0,DATA_LIMITS.orders).map(o=>{
    const id=String(o.id||'').trim().slice(0,70);
    if(!id||seenOrders.has(id)) return null;
    seenOrders.add(id);
    const items=(Array.isArray(o.items)?o.items:[]).slice(0,DATA_LIMITS.orderItems).filter(item=>item&&typeof item==='object'&&!Array.isArray(item)).map((item,index)=>{
      const id=String(item.id||`archived-${o.id}-${index}`).slice(0,80);
      const product=productById(id);
      const title=String(item.title||product?.title||'محصول حذف‌شده').slice(0,100);
      const size=String(item.size||'فری‌سایز').slice(0,30);
      const color=/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(item.color||''))?String(item.color):'';
      const qty=Number.isInteger(Number(item.qty))&&Number(item.qty)>0?Math.min(Number(item.qty),100000):1;
      return {id,title,qty,size,color,key:`${id}|${size}|${color}`};
    });
    const date=new Date(o.createdAt);
    return {id,name:String(o.name||'').slice(0,100),phone:normalizeIranPhone(String(o.phone||'').slice(0,20)),address:String(o.address||'').slice(0,300),items,total:Number.isSafeInteger(Number(o.total))&&Number(o.total)>=0?Number(o.total):0,createdAt:Number.isNaN(date.getTime())?new Date().toISOString():date.toISOString(),status:['آزمایشی','در حال آماده‌سازی','ارسال‌شده','تکمیل‌شده','لغوشده'].includes(o.status)?o.status:'آزمایشی'};
  }).filter(Boolean);
  const source = settings && typeof settings === 'object' && !Array.isArray(settings) ? settings : {};
  settings = {...defaultSettings};
  for (const key of ['storeName','tagline','heroLine1','heroLine2','heroDescription','phone','email','address']) if (source[key] !== undefined) settings[key] = String(source[key]).slice(0,({storeName:32,tagline:48,heroLine1:40,heroLine2:40,heroDescription:240,phone:30,email:100,address:180})[key]);
  if (!settings.storeName.trim()) settings.storeName=defaultSettings.storeName;
  if (!settings.tagline.trim()) settings.tagline=defaultSettings.tagline;
  if (!settings.heroLine1.trim()) settings.heroLine1=defaultSettings.heroLine1;
  if (!settings.heroLine2.trim()) settings.heroLine2=defaultSettings.heroLine2;
  if (!settings.heroDescription.trim()) settings.heroDescription=defaultSettings.heroDescription;
  if (settings.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) settings.email='';
  if (/^#[0-9a-f]{6}$/i.test(String(source.accentColor || ''))) settings.accentColor=source.accentColor;
  if (/^#[0-9a-f]{6}$/i.test(String(source.backgroundColor || ''))) settings.backgroundColor=source.backgroundColor;
  if (typeof source.fontFamily === 'string' && Object.prototype.hasOwnProperty.call(FONT_STACKS, source.fontFamily)) settings.fontFamily=source.fontFamily;
  if (['soft','sharp','minimal'].includes(source.cardStyle)) settings.cardStyle=source.cardStyle;
  if (['light','dark'].includes(source.themeMode)) settings.themeMode=source.themeMode;
  settings.logoImage = source.logoImage ? safeImageValue(source.logoImage) : '';
  settings.heroImage = source.heroImage ? safeImageValue(source.heroImage) : '';
  // Commit any repair only after products, cart, wishlist, orders, and settings are all sanitized.
  if (initialCartInvalid) {
    const repaired = persistSnapshot({products,cart,wishlist,orders,settings});
    startupWarnings.push(repaired
      ? 'سقف موجودی یک کالا در داده‌های ذخیره‌شده قبلی ناسازگار بود؛ سبد دمو خالی و نسخه اصلاح‌شده ذخیره شد تا سفارش بیش از موجودی ممکن نباشد.'
      : 'سقف موجودی یک کالا در داده‌های ذخیره‌شده قبلی ناسازگار بود؛ سبد در این نشست خالی شد، اما اصلاح ذخیره‌شده نشد. داده واقعی وارد نکن و فضای ذخیره‌سازی را بررسی کن.');
  }
}

function init() {
  checkoutFormMarkup = $('#checkoutForm').innerHTML;
  sanitizeInitialState();
  renderProducts(); renderCart(); renderAdmin(); applyStoreSettings(); initEvents();
  if (startupWarnings.length) toast(startupWarnings.join(' '));
}

document.addEventListener('DOMContentLoaded',init);
