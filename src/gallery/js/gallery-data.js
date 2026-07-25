const STRAPI_URL = "https://outgoing-novelty-64a413dfb7.strapiapp.com";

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
  if (!items.length) { container.innerHTML = "<p>No news available</p>"; return; }
  container.innerHTML = items.map(item => `
    <div class="swiper-slide overflow-visible">
      <a href="/gallery/news-detail.html?id=${item.documentId}&lang=${lang}"
        class="block bg-gray-100 p-4 shadow-md rounded transition-transform duration-300 w-[350px] hover:shadow-xl hover:scale-105">
        <img src="${getImageUrl(item)}" alt="News Image" class="w-full h-52 object-cover mb-4 rounded" />
        <h3 class="font-bold text-black text-xl lg:text-2xl mb-2">${item.title || "Untitled"}</h3>
        <p class="text-base text-gray-600 line-clamp-2">${item.description?.[0]?.children?.[0]?.text || ""}</p>
      </a>
    </div>
  `).join("");
}

function renderEvents(items, lang) {
  const container = document.getElementById("events-container");
  if (!container) return;
  if (!items.length) { container.innerHTML = "<p>No events available</p>"; return; }
  container.innerHTML = items.map(item => `
    <a href="/gallery/events-detail.html?id=${item.documentId}&lang=${lang}"
       class="block bg-gray-100 p-4 shadow-md rounded hover:shadow-xl hover:scale-105 transition transform duration-300">
      <img src="${getImageUrl(item)}" alt="Event Image" class="w-full h-52 object-cover mb-4 rounded" />
      <h3 class="font-bold text-black text-xl lg:text-2xl mb-2">${item.title || "Untitled"}</h3>
      <p class="text-gray-600 mb-2">${item.date || ""}</p>
      <p class="text-gray-600 line-clamp-2">${item.description?.[0]?.children?.[0]?.text || "No description"}</p>
    </a>
  `).join("");
}

document.addEventListener("DOMContentLoaded", loadHomePage);
