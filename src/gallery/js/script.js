/* =========================
ฟังก์ชันจัดการเมนูภาษา
========================= */
function handleLanguage(lang) {
const menuItems = {
news: { en: "News & Events", th: "ข่าวสารและกิจกรรม" },
experts: { en: "Experts", th: "ผู้ทรงคุณวุฒิ" },
peer: { en: "Peer Review", th: "ผู้ทรงคุณวุฒิพิจารณาผลงาน" },
exhibition: { en: "FOFA Gallery Exhibition", th: "นิทรรศการ FOFA Gallery" },
submission: { en: "Submission", th: "สมัครส่งผลงาน" },
about: { en: "About us", th: "เกี่ยวกับเรา" },
contact: { en: "Contact", th: "ติดต่อเรา" },
langButton: { en: "EN ▼", th: "TH ▼" }
};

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
const swiper2 = new Swiper('.mySwiper', {
effect: 'coverflow', grabCursor: true, centeredSlides: true, loop: true, speed: 600,
slidesPerView: 'auto',
coverflowEffect: { rotate: 50, stretch: 0, depth: 200, modifier: 1, slideShadows: true },
pagination: { el: '.swiper-pagination', clickable: true }
});

const swiper = new Swiper(".myNewsSwiper", {
slidesPerView: 1.15, spaceBetween: 20,
breakpoints: { 768: { slidesPerView: 2.2 }, 1024: { slidesPerView: 3.2 } },
navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
simulateTouch: true, touchRatio: 1,
on: { init: function(){ updateMaskState(this); }, slideChange: function(){ updateMaskState(this); } }
});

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

window.loadFooterContact = async function() {
  const lang = localStorage.getItem('lang') || 'th';
  const emailEl = document.getElementById('footer-email');
  const telEl = document.getElementById('footer-tel');
  const pageEl = document.getElementById('footer-page');
  if (!emailEl || !telEl || !pageEl) return;

  try {
    const res = await fetch(`${window.FOFA_STRAPI_URL}/api/contact?locale=${lang}&populate=*`);
    const data = await res.json();
    const item = Array.isArray(data?.data) ? data.data[0] : (data?.data || {});
    const contact = item?.attributes ? item.attributes : item;

    emailEl.textContent = contact?.email || 'No detail';
    telEl.textContent = contact?.tel || 'No detail';
    pageEl.textContent = contact?.page || 'No detail';
  } catch (err) {
    console.error('Failed to load footer contact:', err);
    emailEl.textContent = 'No detail';
    telEl.textContent = 'No detail';
    pageEl.textContent = 'No detail';
  }
};

async function loadExhibitionYears() {
  const desktopMenus = document.querySelectorAll('#exhibition-years-desktop');
  const mobileMenus = document.querySelectorAll('#exhibition-years-mobile');
  if (!desktopMenus.length && !mobileMenus.length) return;

  try {
    const lang = localStorage.getItem('lang') || 'th';
    const res = await fetch(`${EXHIBITION_STRAPI_URL}/api/artworks?locale=${lang}&fields[0]=year&pagination[pageSize]=100`);
    const data = await res.json();
    const years = [...new Set((data.data || []).map(item => item.year).filter(Boolean))]
      .sort((a, b) => b - a);

    if (!years.length) return;

    const desktopHtml = years.map(year =>
      `<a href="exhibition?year=${year}&lang=th" class="block px-4 py-2 text-main hover:bg-accent">Fofa Gallery ${year}</a>`
    ).join("");
    const mobileHtml = years.map(year =>
      `<a href="exhibition?year=${year}&lang=th" class="block text-white py-3 px-10">Fofa Gallery ${year}</a>`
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
