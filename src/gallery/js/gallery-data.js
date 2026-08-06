const STRAPI_URL = window.FOFA_STRAPI_URL || "https://healing-deer-4066e16ac3.strapiapp.com";

async function loadHomePage() {
  const lang = localStorage.getItem('lang') || 'th';

  try {
    const [newsRes, eventsRes] = await Promise.all([
      fetch(`${STRAPI_URL}/api/news?locale=${lang}&populate=img`),
      fetch(`${STRAPI_URL}/api/events?locale=${lang}&populate=img`)
    ]);

    const newsData = await newsRes.json();
    const eventsData = await eventsRes.json();

    renderNews(newsData.data || [], lang);
    renderEvents(eventsData.data || [], lang);
  } catch(err) {
    console.error("Failed to load data:", err);
  }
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
  container.innerHTML = items.map(item => `
    <div class="swiper-slide overflow-visible">
      <a href="/gallery/news-detail.html?id=${item.documentId}&lang=${lang}"
        class="gallery-card block w-[350px]">
        <div class="card-img-wrap h-52">
          <img src="${getImageUrl(item)}" alt="News Image" class="w-full h-full object-cover" />
        </div>
        <div class="card-body">
          <h3 class="font-bold text-xl lg:text-2xl mb-2">${item.title || "Untitled"}</h3>
          <p class="line-clamp-2">${item.description?.[0]?.children?.[0]?.text || ""}</p>
        </div>
      </a>
    </div>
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
