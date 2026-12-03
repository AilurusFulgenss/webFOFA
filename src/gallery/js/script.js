/* =========================
ฟังก์ชันจัดการเมนูภาษา
========================= */
function updateBackLinks(lang) {
  document.querySelectorAll('.back-link').forEach(link => {
    if (link.id === 'artwork-back') return;
    const icon = link.querySelector('i');
    const iconHtml = icon ? icon.outerHTML : '';
    const text = lang === 'en'
      ? (link.dataset.backTextEn || link.textContent.trim())
      : (link.dataset.backTextTh || link.textContent.trim());
    const href = lang === 'en'
      ? (link.dataset.backHrefEn || link.getAttribute('href'))
      : (link.dataset.backHrefTh || link.getAttribute('href'));

    if (href) link.setAttribute('href', href);

    const safeText = text || '';
    link.innerHTML = `${iconHtml}${iconHtml && safeText ? ' ' : ''}${safeText}`;
  });
}

function updateStaticText(lang) {
  const textMap = {
    'home-hero-view': { th: 'ชมนิทรรศการ', en: 'View Exhibition' },
    'home-hero-news': { th: 'ข่าวสารล่าสุด', en: 'Latest News' },
    'home-section-title': { th: 'ข่าวสารและกิจกรรม', en: 'News & Events' },
    'home-tab-news': { th: 'ข่าวสารล่าสุด', en: 'Latest News' },
    'home-tab-events': { th: 'กิจกรรมใหม่', en: 'New Events' },
    'home-hero-eyebrow': { th: 'FOFA Gallery · International Art Festival', en: 'FOFA Gallery · International Art Festival' },
    'home-hero-title': { th: 'ยินดีต้อนรับสู่ FOFA Gallery', en: 'Welcome to FOFA Gallery' },
    'home-hero-subtitle': { th: 'เมื่อศิลปะมาบรรจบกับนวัตกรรม', en: 'Where Art Meets Innovation' },
    'about-heading': { th: 'เกี่ยวกับเรา', en: 'About Us' },
    'contact-heading': { th: 'ติดต่อเรา', en: 'Contact' },
    'submission-heading': { th: 'ส่งผลงาน', en: 'Work Submission' },
    'news-heading': { th: 'ข่าวสาร', en: 'News' },
    'events-heading': { th: 'กิจกรรม', en: 'Events' },
    'experts-heading': { th: 'ผู้ทรงคุณวุฒิ', en: 'Experts' },
    'footer-today-label': { th: 'เข้าชมวันนี้:', en: 'Views today:' },
    'footer-total-label': { th: 'รวมทั้งหมด:', en: 'Total views:' }
  };

  Object.entries(textMap).forEach(([id, labels]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = labels[lang] || labels.th;
  });

  document.querySelectorAll('.artwork-view-label .label-text').forEach(label => {
    label.textContent = lang === 'en' ? 'View' : 'ดูผลงาน';
  });
}

function updateMobileMenuText(lang) {
  const menuText = {
    'news.html': { th: 'ข่าวสารและกิจกรรม', en: 'News & Events' },
    'experts.html': { th: 'ผู้ทรงคุณวุฒิ', en: 'Experts' },
    'submission.html': { th: 'สมัครส่งผลงาน', en: 'Submission' },
    'about.html': { th: 'เกี่ยวกับเรา', en: 'About us' },
    'contact.html': { th: 'ติดต่อเรา', en: 'Contact' },
    'exhibition': { th: 'นิทรรศการ FOFA Gallery', en: 'FOFA Gallery Exhibition' }
  };

  document.querySelectorAll('#mobileMenu a[href], #mobileMenu button').forEach(el => {
  const href = el.getAttribute('href') || '';

    let key;
    if (el.id === 'nav-exhibition-mobile') {
      key = 'exhibition';
    } else {
      key = Object.keys(menuText).find(item => item !== 'exhibition' && href.includes(item));
    }
    if (!key) return;

    const label = menuText[key][lang] || menuText[key].th;
    if (el.querySelector('span')) {
      el.querySelector('span').textContent = label;
    } else if (el.id === 'nav-exhibition-mobile') {
      const span = el.querySelector('span');
      if (span) span.textContent = label;
      else el.firstChild.textContent = label;
    } else {
      el.textContent = label;
    }
  });
}

function handleLanguage(lang) {
      const menuItems = {
      news: { en: "News & Events", th: "ข่าวสารและกิจกรรม" },
      experts: { en: "Experts", th: "ผู้ทรงคุณวุฒิ" },
      exhibition: { en: "FOFA Gallery Exhibition", th: "นิทรรศการ FOFA Gallery" },
      submission: { en: "Submission", th: "สมัครส่งผลงาน" },
      about: { en: "About us", th: "เกี่ยวกับเรา" },
      contact: { en: "Contact", th: "ติดต่อเรา" },
      langButton: { en: "EN ▼", th: "TH ▼" }
};

const footerLabels = {
  today: { th: 'เข้าชมวันนี้:', en: 'Views today:' },
  total: { th: 'รวมทั้งหมด:', en: 'Total views:' }
};

const todayLabelEls = document.querySelectorAll('#footer-today-label');
const totalLabelEls = document.querySelectorAll('#footer-total-label');
todayLabelEls.forEach(el => el.textContent = footerLabels.today[lang] || footerLabels.today.th);
totalLabelEls.forEach(el => el.textContent = footerLabels.total[lang] || footerLabels.total.th);

Object.keys(menuItems).forEach(key => {
const elements = document.querySelectorAll(`#nav-${key}, #footer-${key}, #langButton, #langButtonMobile`);
elements.forEach(el => {
if (!el) return;
const span = el.querySelector('span');
if (span) {
span.textContent = menuItems[key][lang];
} else {
el.textContent = menuItems[key][lang];
}
});
});

const navItems = document.querySelectorAll('.flex-nowrap a, .flex-nowrap button');
navItems.forEach(item => {
if (lang === "th") item.classList.add('thai-language');
else item.classList.remove('thai-language');
});

updateBackLinks(lang);
updateStaticText(lang);
updateMobileMenuText(lang);
}

/* =========================
ฟังก์ชันจัดการ Mobile Menu
========================= */
function setupMobileMenu() {
const hamburgerBtn = document.getElementById('hamburgerBtn');
const mobileMenu = document.getElementById('mobileMenu');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const langButtonMobile = document.getElementById('langButtonMobile');
const langDropdownMobile = document.getElementById('langDropdownMobile');

// เปิด/ปิด mobile menu
if (hamburgerBtn && mobileMenu) {
hamburgerBtn.addEventListener('click', () => {
mobileMenu.classList.add('show');
document.body.style.overflow = 'hidden';
});
}
if (closeMenuBtn && mobileMenu) {
closeMenuBtn.addEventListener('click', () => {
mobileMenu.classList.remove('show');
document.body.style.overflow = '';
});
}

// Mobile Language Dropdown
if (langButtonMobile && langDropdownMobile) {
langButtonMobile.addEventListener('click', e => {
e.stopPropagation();
langDropdownMobile.classList.toggle('hidden');
});
}

// Dropdown ใน mobile menu
document.querySelectorAll('#mobileMenu .relative > button').forEach(button => {
button.addEventListener('click', function() {
const dropdown = this.nextElementSibling;
const icon = this.querySelector('i');
if (dropdown) dropdown.classList.toggle('show');
if (icon) {
icon.classList.toggle('fa-chevron-down');
icon.classList.toggle('fa-chevron-up');
}
});
});

// ปิดเมื่อคลิกนอกพื้นที่
document.addEventListener('click', e => {
if (mobileMenu && !mobileMenu.contains(e.target) && !(hamburgerBtn && hamburgerBtn.contains(e.target))) {
mobileMenu.classList.remove('show');
document.body.style.overflow = '';
}
if (langDropdownMobile && !e.target.closest('#langDropdownMobile') && !(langButtonMobile && langButtonMobile.contains(e.target))) {
langDropdownMobile.classList.add('hidden');
}
});
}

/* =========================
ตั้งค่า nav-active และภาษาเริ่มต้น
========================= */
function initNavigation() {
// 1. ตั้ง nav-active
const currentPath = window.location.pathname;
const navLinks = document.querySelectorAll(".nav-link");
navLinks.forEach(link => {
const href = link.getAttribute("href");
if (!href) return;
const hrefPath = href.split('?')[0];
if (currentPath.includes("/exhibition") && hrefPath.includes("/exhibition")) {
link.classList.add("nav-active");
} else if (hrefPath === currentPath) {
link.classList.add("nav-active");
}
});

// 2. ตั้งค่าภาษาเริ่มต้น
const lang = localStorage.getItem('lang') || 'th';
handleLanguage(lang);

// 3. ตั้งค่า Mobile Menu
setupMobileMenu();
}

/* =========================
Swiper Initialization
========================= */
const expertSwiperEl = document.querySelector('.mySwiper');
if (expertSwiperEl) {
  const swiper2 = new Swiper(expertSwiperEl, {
    effect: 'coverflow', grabCursor: true, centeredSlides: true, loop: true, speed: 600,
    slidesPerView: 'auto',
    coverflowEffect: { rotate: 50, stretch: 0, depth: 200, modifier: 1, slideShadows: true },
    pagination: { el: '.swiper-pagination', clickable: true }
  });
}

const newsSwiperEl = document.querySelector('.myNewsSwiper');
if (newsSwiperEl) {
  const swiper = new Swiper(newsSwiperEl, {
    slidesPerView: 1.15, spaceBetween: 20,
    breakpoints: { 768: { slidesPerView: 2.2 }, 1024: { slidesPerView: 3.2 } },
    navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
    simulateTouch: true, touchRatio: 1,
    on: { init: function(){ updateMaskState(this); }, slideChange: function(){ updateMaskState(this); } }
  });
}

function updateMaskState(swiper) {
  const mask = document.querySelector('.swiper-mask');
  const nextBtn = document.querySelector('.swiper-button-next');
  const prevBtn = document.querySelector('.swiper-button-prev');
  if (!mask) return;
  if (swiper.isBeginning) {
    prevBtn?.classList.add('hidden'); nextBtn?.classList.remove('hidden');
    mask.classList.add('hide-left'); mask.classList.remove('hide-right');
  } else if (swiper.isEnd) {
    nextBtn?.classList.add('hidden'); prevBtn?.classList.remove('hidden');
    mask.classList.add('hide-right'); mask.classList.remove('hide-left');
  } else {
    nextBtn?.classList.remove('hidden'); prevBtn?.classList.remove('hidden');
    mask.classList.remove('hide-left', 'hide-right');
  }
}

/* =========================
Scroll reveal animations
========================= */
function observeReveals(root) {
  root = root || document;
  const els = root.querySelectorAll('.reveal:not(.in-view), .reveal-scale:not(.in-view)');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in-view'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  els.forEach((el, i) => {
    if (!el.style.transitionDelay) {
      el.style.transitionDelay = `${(i % 6) * 90}ms`;
    }
    io.observe(el);
  });
}
window.observeReveals = observeReveals;

/* =========================
เมนู Exhibition แบบไดนามิค (ดึงปีจาก API)
========================= */
const EXHIBITION_STRAPI_URL = "https://healing-deer-4066e16ac3.strapiapp.com";
window.FOFA_STRAPI_URL = EXHIBITION_STRAPI_URL;

const FOFA_CACHE_PREFIX = 'fofa-api-cache:';
const fofaRequestCache = new Map();

function fofaCacheKey(url) {
  return `${FOFA_CACHE_PREFIX}${url}`;
}

window.fofaFetch = function(url, options = {}) {
  if (options.method && options.method.toUpperCase() !== 'GET') {
    return fetch(url, options);
  }

  if (fofaRequestCache.has(url)) return fofaRequestCache.get(url).then(response => response.clone());

  const cached = sessionStorage.getItem(fofaCacheKey(url));
  if (cached) {
    const response = Promise.resolve(new Response(cached, {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    }));
    fofaRequestCache.set(url, response);
    return response.then(result => result.clone());
  }

  const request = fetch(url, options).then(async response => {
    if (!response.ok) throw new Error(`FOFA API request failed: ${response.status}`);
    const body = await response.text();
    try {
      sessionStorage.setItem(fofaCacheKey(url), body);
    } catch (err) {
      console.warn('FOFA API cache is full:', err);
    }
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers
    });
  });
  fofaRequestCache.set(url, request);
  return request.then(response => response.clone());
};

  /* =========================
  เช็คว่าเป็นการกด Refresh หรือเปล่า -> ถ้าใช่ เคลียร์ cache เก่าทิ้ง
  ========================= */
  function isHardReload() {
    try {
      const nav = performance.getEntriesByType('navigation')[0];
      if (nav) return nav.type === 'reload';
    } catch (e) {}
    // fallback สำหรับ browser เก่า
    return performance.navigation && performance.navigation.type === 1;
  }

  function clearFofaCache() {
    Object.keys(sessionStorage)
      .filter(key => key.startsWith(FOFA_CACHE_PREFIX))
      .forEach(key => sessionStorage.removeItem(key));
    fofaRequestCache.clear();
  }

  if (isHardReload()) {
    clearFofaCache();
  }

function preloadGalleryData() {
  const lang = localStorage.getItem('lang') || 'th';
  const requests = [
    `${EXHIBITION_STRAPI_URL}/api/news?locale=${lang}&populate=img`,
    `${EXHIBITION_STRAPI_URL}/api/events?locale=${lang}&populate=img`,
    `${EXHIBITION_STRAPI_URL}/api/experts?locale=${lang}&populate=img`,
    `${EXHIBITION_STRAPI_URL}/api/artworks?locale=${lang}&populate=img&pagination[pageSize]=100`,
    `${EXHIBITION_STRAPI_URL}/api/contact?locale=${lang}&populate=*`,
    `${EXHIBITION_STRAPI_URL}/api/submissions?locale=${lang}`
  ];
  requests.forEach(url => window.fofaFetch(url).catch(() => {}));
}

preloadGalleryData();

window.loadFooterContact = async function() {
  const lang = localStorage.getItem('lang') || 'th';
  const emailEl = document.getElementById('footer-email');
  const telEl = document.getElementById('footer-tel');
  const pageEl = document.getElementById('footer-page');
  if (!emailEl || !telEl || !pageEl) return;

  const toLink = (value, type) => {
    if (!value || value === 'No detail') return 'No detail';
    const text = String(value).trim();
    const hrefs = {
      email: 'mailto:fofagalleryswu@gmail.com',
      tel: 'https://line.me/R/ti/p/@691ubtej',
      page: 'https://www.facebook.com/share/19KLa3rtHK/?mibextid=wwXIfr'
    };
    const href = hrefs[type];
    if (!href) return text;
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="footer-contact-link">${text}</a>`;
  };

  try {
    const res = await window.fofaFetch(`${window.FOFA_STRAPI_URL}/api/contact?locale=${lang}&populate=*`);
    const data = await res.json();
    const item = Array.isArray(data?.data) ? data.data[0] : (data?.data || {});
    const contact = item?.attributes ? item.attributes : item;

    emailEl.innerHTML = toLink(contact?.email, 'email');
    telEl.innerHTML = toLink(contact?.tel, 'tel');
    pageEl.innerHTML = toLink(contact?.page, 'page');
  } catch (err) {
    console.error('Failed to load footer contact:', err);
    emailEl.innerHTML = 'No detail';
    telEl.innerHTML = 'No detail';
    pageEl.innerHTML = 'No detail';
  }
};

async function loadExhibitionYears() {
  const desktopMenus = document.querySelectorAll('#exhibition-years-desktop');
  const mobileMenus = document.querySelectorAll('#exhibition-years-mobile');
  if (!desktopMenus.length && !mobileMenus.length) return;

  try {
    const lang = localStorage.getItem('lang') || 'th';
    const res = await window.fofaFetch(`${EXHIBITION_STRAPI_URL}/api/artworks?locale=${lang}&populate=img&pagination[pageSize]=100`);
    const data = await res.json();
    const exhibitions = [...new Map((data.data || []).map(item => {
      const year = item.year;
      const round = item.round || 1;
      return [`${year}-${round}`, { year, round }];
    }).filter(([, exhibition]) => exhibition.year))]
      .map(([, exhibition]) => exhibition)
      .sort((a, b) => Number(b.year) - Number(a.year) || Number(a.round) - Number(b.round));

    if (!exhibitions.length) return;

    const desktopHtml = exhibitions.map(({ year, round }) =>
      `<a href="exhibition?year=${year}&round=${round}&lang=${lang}" class="block px-4 py-2 text-main hover:bg-accent">FOFA Gallery ${round} ${year}</a>`
    ).join("");
    const mobileHtml = exhibitions.map(({ year, round }) =>
      `<a href="exhibition?year=${year}&round=${round}&lang=${lang}" class="block text-white py-3 px-10">FOFA Gallery ${round} ${year}</a>`
    ).join("");

    desktopMenus.forEach(el => el.innerHTML = desktopHtml);
    mobileMenus.forEach(el => el.innerHTML = mobileHtml);
  } catch (err) {
    console.error("Failed to load exhibition years:", err);
  }
}

/* =========================
เรียกใช้เมื่อ DOM โหลดเสร็จ
========================= */
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  observeReveals();
  loadExhibitionYears();
  window.loadFooterContact();
});
