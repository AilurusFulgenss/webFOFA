const STRAPI_URL = window.FOFA_STRAPI_URL || "https://healing-deer-4066e16ac3.strapiapp.com";

function getSortableTimestamp(item) {
  const candidates = [item?.publishedAt, item?.createdAt, item?.updatedAt, item?.date];
  for (const value of candidates) {
    if (!value) continue;
    const timestamp = new Date(value).getTime();
    if (!Number.isNaN(timestamp)) return timestamp;
  }
  return 0;
}

function sortByLatest(items) {
  return [...items].sort((a, b) => getSortableTimestamp(b) - getSortableTimestamp(a));
}

async function loadHomePage() {
  const lang = localStorage.getItem('lang') || 'th';

  // hero โหลดแยก ไม่ต้องรอ news/events
  initHeroBanner();

  try {
    const [newsRes, eventsRes] = await Promise.all([
      window.fofaFetch(`${STRAPI_URL}/api/news?locale=${lang}&populate=img`),
      window.fofaFetch(`${STRAPI_URL}/api/events?locale=${lang}&populate=img`)
    ]);

    const newsData = await newsRes.json();
    const eventsData = await eventsRes.json();

    const sortedNews = sortByLatest(newsData.data || []).slice(0, 6);
    const sortedEvents = sortByLatest(eventsData.data || []).slice(0, 6);

    renderNews(sortedNews, lang);
    renderEvents(sortedEvents, lang);
  } catch(err) {
    console.error("Failed to load data:", err);
  }
}

let heroArtworkTimer = null;
let heroFallbackTimer = null;
let heroShown = false;          // เคยแสดงรูปแล้วหรือยัง
let heroActiveLayer = -1;       // layer ที่กำลังแสดงอยู่ (0/1)
let heroCurrentKey = "";        // รายการรูปที่กำลังหมุนอยู่ (กัน render ซ้ำ)
let heroInitStarted = false;

// ไฟล์ใน Media Library ที่จะใช้เป็น hero banner ต้องตั้งชื่อขึ้นต้นด้วยคำนี้ (เช่น hero-01.jpg)
// หมายเหตุ: Strapi ไม่เปิดให้กรองตาม folder ผ่าน Public API จึงกรองด้วยชื่อไฟล์แทน
const HERO_FILE_PREFIX = "hero-";
const HERO_CACHE_KEY = "fofa-hero-images";
const HERO_FALLBACK_SRC = "images/hero-banner.jpg";
const HERO_FALLBACK_DELAY = 2500;   // ms: ถ้า API ยังไม่มา ค่อยใช้รูปสำรอง
const HERO_INTERVAL = 6000;         // ms: เวลาระหว่างการเปลี่ยนรูป
const HERO_FADE_MS = 1200;          // ต้องตรงกับ transition ใน style.css

function getHeroLayers() {
  return [
    document.getElementById("home-hero-layer-a"),
    document.getElementById("home-hero-layer-b")
  ];
}

async function loadHeroBannerImages() {
  try {
    const res = await window.fofaFetch(
      `${STRAPI_URL}/api/upload/files?filters[name][$startsWith]=${encodeURIComponent(HERO_FILE_PREFIX)}&sort=name:asc`
    );
    const files = await res.json(); // Upload API คืนเป็น array ตรง ๆ
    return (Array.isArray(files) ? files : []).flatMap(file => {
      const mime = (file?.mime || "").toLowerCase();
      if (!file?.url || !mime.startsWith("image/")) return [];
      const url = file.formats?.large?.url || file.url;
      return [{
        url: url.startsWith("http") ? url : STRAPI_URL + url,
        title: file.alternativeText || "FOFA Gallery artwork"
      }];
    });
  } catch (error) {
    console.error("Failed to load hero banner images:", error);
    return [];
  }
}

// แสดงรูปด้วย crossfade: รูปใหม่เฟดทับรูปเก่า (รูปเก่าอยู่ใต้ ไม่เห็นพื้นหลังวาบ)
function showHeroImage(image) {
  return new Promise(resolve => {
    const layers = getHeroLayers();
    if (!layers[0] || !layers[1]) return resolve(false);

    const loader = new Image();
    loader.onload = () => {
      const nextIndex = heroActiveLayer === 0 ? 1 : 0;
      const incoming = layers[nextIndex];
      const outgoing = heroActiveLayer >= 0 ? layers[heroActiveLayer] : null;

      incoming.src = image.url;
      incoming.alt = image.title || "FOFA Gallery artwork";
      incoming.style.zIndex = 2;
      if (outgoing) outgoing.style.zIndex = 1;
      incoming.classList.add("hero-artwork-active");

      if (outgoing) {
        setTimeout(() => outgoing.classList.remove("hero-artwork-active"), HERO_FADE_MS + 100);
      }
      heroActiveLayer = nextIndex;
      heroShown = true;
      resolve(true);
    };
    loader.onerror = () => resolve(false);
    loader.src = image.url;
  });
}

function showHeroFallback() {
  if (heroShown) return;
  showHeroImage({ url: HERO_FALLBACK_SRC, title: "FOFA Gallery artwork" });
}

function renderRandomHeroArtwork(images) {
  if (!Array.isArray(images) || !images.length) return;

  // รายการเดิม (เช่น ตอนสลับภาษา) ไม่ต้องเริ่มใหม่
  const key = images.map(img => img.url).join("|");
  if (key === heroCurrentKey) return;
  heroCurrentKey = key;

  if (heroArtworkTimer) clearInterval(heroArtworkTimer);
  heroArtworkTimer = null;

  let previousIndex = -1;
  const showRandomArtwork = async () => {
    let index = Math.floor(Math.random() * images.length);
    if (images.length > 1 && index === previousIndex) {
      index = (index + 1 + Math.floor(Math.random() * (images.length - 1))) % images.length;
    }
    previousIndex = index;
    await showHeroImage(images[index]);
  };

  showRandomArtwork();
  if (images.length > 1) {
    heroArtworkTimer = setInterval(showRandomArtwork, HERO_INTERVAL);
  }
}

function initHeroBanner() {
  if (heroInitStarted) return;   // เรียกซ้ำตอนสลับภาษาไม่ต้องทำใหม่
  heroInitStarted = true;

  // 1) เข้าครั้งถัดไปใช้รายการที่เคยโหลดไว้ แสดงได้ทันที ไม่ต้องรอ API
  try {
    const cached = JSON.parse(localStorage.getItem(HERO_CACHE_KEY) || "[]");
    if (Array.isArray(cached) && cached.length) renderRandomHeroArtwork(cached);
  } catch (e) {}

  // 2) ถ้า API ช้าเกินกำหนด ค่อยใช้ hero-banner.jpg เป็นรูปสำรอง
  heroFallbackTimer = setTimeout(showHeroFallback, HERO_FALLBACK_DELAY);

  // 3) โหลดรายการล่าสุดจาก Strapi
  loadHeroBannerImages().then(images => {
    if (images.length) {
      try { localStorage.setItem(HERO_CACHE_KEY, JSON.stringify(images)); } catch (e) {}
      renderRandomHeroArtwork(images);
    } else {
      showHeroFallback();   // API ไม่มีรูป/ล้มเหลว
    }
  });
}

function getImageUrl(item) {
  const img = item?.img?.url || item?.img?.formats?.medium?.url || "";
  if (!img) return "/gallery/images/placeholder.jpg";
  if (img.startsWith("http")) return img;
  return STRAPI_URL + img;
}

function renderNews(items, lang) {
  const container = document.getElementById("news-container");
  if (!container) return;
  if (!items.length) { container.innerHTML = "<p class='text-muted'>No news available</p>"; return; }
  container.innerHTML = items.map((item, i) => `
    <a href="/gallery/news-detail.html?id=${item.documentId}&lang=${lang}"
       class="gallery-card reveal block" style="transition-delay:${(i % 6) * 90}ms">
      <div class="card-img-wrap h-52">
        <img src="${getImageUrl(item)}" alt="News Image" class="w-full h-full object-cover" />
      </div>
      <div class="card-body">
        <h3 class="font-bold text-xl lg:text-2xl mb-2">${item.title || "Untitled"}</h3>
        <p class="line-clamp-2">${item.description?.[0]?.children?.[0]?.text || "No description"}</p>
      </div>
    </a>
  `).join("");
  window.observeReveals && window.observeReveals(container);
}

function renderEvents(items, lang) {
  const container = document.getElementById("events-container");
  if (!container) return;
  if (!items.length) { container.innerHTML = "<p class='text-muted'>No events available</p>"; return; }
  container.innerHTML = items.map((item, i) => `
    <a href="/gallery/events-detail.html?id=${item.documentId}&lang=${lang}"
       class="gallery-card reveal block" style="transition-delay:${(i % 6) * 90}ms">
      <div class="card-img-wrap h-52">
        <img src="${getImageUrl(item)}" alt="Event Image" class="w-full h-full object-cover" />
      </div>
      <div class="card-body">
        <span class="meta-badge mb-3">${item.date || "TBA"}</span>
        <h3 class="font-bold text-xl lg:text-2xl mt-3 mb-2">${item.title || "Untitled"}</h3>
        <p class="line-clamp-2">${item.description?.[0]?.children?.[0]?.text || "No description"}</p>
      </div>
    </a>
  `).join("");
  window.observeReveals && window.observeReveals(container);
}

document.addEventListener("DOMContentLoaded", loadHomePage);