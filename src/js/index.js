// Configuration
const CONFIG = {
    STRAPI_URL: "https://healing-deer-4066e16ac3.strapiapp.com",
    SLIDER_INTERVAL: 4000,
    API_ENDPOINTS: {
        global: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global',
        landing: 'https://healing-deer-4066e16ac3.strapiapp.com/api/landing-page',
        // --- NEW: API สำหรับติดตามและนับวิว ---
        viewTracker: 'https://healing-deer-4066e16ac3.strapiapp.com/api/views-tracker/track',
        globalView: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global-view' 
    }
};

// State management
let sliderInterval;
let currentSlideIndex = 0;

// Utility functions
const createElement = (tag, className, innerHTML) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (innerHTML) element.innerHTML = innerHTML;
    return element;
};

const getElement = (id) => document.getElementById(id);

// Helper function to find blocks
function findBlock(blocks, component) {
    return blocks.find(block => block.__component === component);
}

// **!!! NEW: ฟังก์ชันสำหรับสั่งนับวิว !!!**
async function trackPageView() {
    try {
        const response = await fetch(CONFIG.API_ENDPOINTS.viewTracker, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            console.warn(`View tracking failed with status: ${response.status}`);
        }
    } catch (error) {
        console.error('Error tracking page view:', error);
    }
}

// API functions
async function fetchData() {
    try {
        // NEW: ดึง Global View พร้อมกัน
        const [globalRes, landingRes, globalViewRes] = await Promise.all([
            fetch(CONFIG.API_ENDPOINTS.global),
            fetch(CONFIG.API_ENDPOINTS.landing),
            fetch(CONFIG.API_ENDPOINTS.globalView)
        ]);

        if (!globalRes.ok || !landingRes.ok || !globalViewRes.ok) {
            throw new Error('Failed to fetch primary data'); 
        }

        const globalData = await globalRes.json();
        const landingData = await landingRes.json();
        const globalViewData = await globalViewRes.json();

        // ส่งยอดวิวรวมเข้าไปใน initializeWebsite
        initializeWebsite(globalData.data, landingData.data, globalViewData.data);
        
        // **!!! NEW: สั่งนับวิวทันทีหลังจากโหลดข้อมูลเสร็จ !!!**
        trackPageView(); 
        
    } catch (error) {
        console.error('Error fetching data:', error);
        document.body.innerHTML = '<div style="text-align: center; padding: 5rem; font-size: 2rem; color: red;">Failed to load website data. Please try again later.</div>';
    }
}

function openProjectModal(projectId) {
    window.location.href = `activity-detail.html?id=${projectId}`;
}

function handleImageError(img) {
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuC5hOC4oeC4oeC4t4uK4oeC4i+C4lPC4oDwvdGV4dD48L3N2Zz4=';
    img.alt = 'ไม่มีรูปภาพ';
}


// Initialize website
function initializeWebsite(globalData, landingData, globalViewData) {
    const blocks = landingData.blocks;
    
    renderHeader(globalData.Header);
    renderHero(findBlock(blocks, "blocks.hero"));
    renderSectionHeading(findBlock(blocks, "blocks.section-heading"));
    renderCards(findBlock(blocks, "blocks.card-grid"));
    renderYouTube(findBlock(blocks, "blocks.section-youtube"));
    renderCalendar(findBlock(blocks, "blocks.calendar"));
    renderFooter(globalData.Footer, globalViewData); 
}


// Render functions
function renderHeader(headerData) {
    const header = getElement("header");
    const hasNetworkNavItem = headerData.navItems.some(i => i.label.includes('เครือข่ายความร่วมมือ'));
    const navItemsList = hasNetworkNavItem
        ? headerData.navItems
        : [...headerData.navItems, { label: 'เครือข่ายความร่วมมือ', href: 'network.html' }];

    const navLinks = navItemsList
        .map(item => {
            let href = item.href;
            
            // Navigation logic
            if (item.label.toLowerCase().includes('หน้าแรก')) {
                href = 'home.html';
            }
            else if (item.label.toLowerCase().includes('กิจกรรมบริการวิชาการแก่สังคม')) {
                href = 'activity-video.html';
            }
            else if (item.label.toLowerCase().includes('โครงการและกิจกรรม')) {
                href = 'projects.html';
            }
            else if (item.label.toLowerCase().includes('เครือข่ายความร่วมมือ')) {
                href = 'network.html';
            }

            // Add active class for current page
            const activeClass = href === 'home.html' ? ' active' : '';
            
            return `<a href="${href}" class="${activeClass.trim()}">${item.label}</a>`;
        })
        .join("");

        // header.innerHTML = `
    //     <div class="header-container">
    //         <img src="${headerData.Logo.Logo.url}" alt="Logo" class="logo">
    //         <nav class="navbar">${navLinks}</nav>
    //     </div>
    // `;
    header.innerHTML = `
        <div class="header-container">
            <img src="${headerData.Logo.Logo.url}" alt="Logo" class="logo">
            <nav class="navbar" id="navbarMenu">${navLinks}</nav>
            
            <button class="hamburger-menu" id="hamburgerBtn">
                <span class="bar"></span>
                <span class="bar"></span>
                <span class="bar"></span>
            </button>
        </div>
`;
const hamburgerBtn = document.getElementById('hamburgerBtn');
const navbarMenu = document.getElementById('navbarMenu');

if (hamburgerBtn && navbarMenu) {
    hamburgerBtn.addEventListener('click', () => {
        hamburgerBtn.classList.toggle('active');
        navbarMenu.classList.toggle('active');
    });

    const navItems = navbarMenu.querySelectorAll('a');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            hamburgerBtn.classList.remove('active');
            navbarMenu.classList.remove('active');
        });
    });
}
}

function renderHero(heroBlock) {
    if (!heroBlock) return;
    
    const container = getElement("hero-slider");
    const images = heroBlock.HeroPicture;

    images.forEach((img, index) => {
        const imgElement = createElement('img');
        imgElement.src = img.Image.url;
        imgElement.alt = `Hero image ${index + 1}`;
        if (index === 0) imgElement.classList.add('active');
        container.appendChild(imgElement);
    });

    const indicatorsContainer = container.querySelector('.indicators');
    images.forEach((_, index) => {
        const indicator = createElement('span', index === 0 ? 'indicator active' : 'indicator');
        indicator.dataset.index = index;
        indicator.addEventListener('click', () => goToSlide(index));
        indicatorsContainer.appendChild(indicator);
    });

    container.querySelector('.prev').addEventListener('click', () => changeSlide(-1));
    container.querySelector('.next').addEventListener('click', () => changeSlide(1));

    startSlider(images.length);
}

function renderSectionHeading(headingBlock) {
    if (!headingBlock) return;
    
    getElement("activity-heading").textContent = headingBlock.Heading;
    getElement("activity-subheading").textContent = headingBlock.subHeading;
}

function renderCards(cardBlock) {
    if (!cardBlock || !cardBlock.Card) return;
    const container = getElement("cards-container");
    container.innerHTML = cardBlock.Card.map(card => {
        const imageUrl = card.cardImage?.[0]?.url
            ? card.cardImage[0].url
            : 'placeholder.jpg';
        return `
            <div class="card" onclick="openProjectModal(${card.id})">
                <img src="${imageUrl}" alt="${card.Heading}" onerror="handleImageError(this)">
                <div class="card-content">
                    <h3>${card.Heading}</h3>
                    <p>${card.text}</p>
                </div>
                <div class="card-bottom-line"></div>
            </div>
        `;
    }).join("");
}


function renderYouTube(youtubeBlock) {
    if (!youtubeBlock || !youtubeBlock.Clip) return;
    
    const container = getElement("youtube-section");
    
    container.innerHTML = youtubeBlock.Clip.map(clip => `
        <h3>${clip.Heading}</h3>
        <div class="youtube-container">
            ${clip.clip[0].children[0].text}
        </div>
    `).join("");
}

function renderCalendar(calendarBlock) {
    if (!calendarBlock) return;
    
    const container = getElement("calendar-section");
    
    container.innerHTML = `
        <h3>${calendarBlock.Title}</h3>
        <div class="calendar-container">
            ${calendarBlock.Calendar[0].children[0].text}
        </div>
    `;
}

// **!!! EDITED: ปรับปรุง renderFooter เพื่อแสดงยอดวิว !!!**
// **!! NEW: ปรับปรุง renderFooter ให้อ่านค่าจาก data.totalViews โดยตรง !!**
function renderFooter(footerData, globalViewData = null) {
    const footer = getElement("footer");

    const socialIcons = footerData.Icon.slice(1).map(icon => `
        <a href="${icon.href}" target="_blank">
            <img src="${icon.Logo.url}" alt="${icon.label}">
        </a>
    `).join("");

    const totalViews = globalViewData?.totalViews ?? 'N/A';

    footer.innerHTML = `
        <div class="footer-container">
            <div class="footer-inner">
                <div>
                    <div class="footer-col-title">เกี่ยวกับเรา</div>
                    <img src="${footerData.Icon[0].Logo.url}" alt="Website Logo" class="footer-logo">
                    <p class="footer-text">${footerData.text}</p>
                    <div class="footer-socials">${socialIcons}</div>
                    <div class="view-counter">
                        <i class="fas fa-eye"></i>
                        จำนวนผู้เข้าชม: <span>${totalViews}</span>
                    </div>
                </div>
                <div>
                    <div class="footer-col-title">เมนู</div>
                    <div class="footer-nav-links">
                        <a href="home.html">หน้าแรก</a>
                        <a href="projects.html">โครงการและกิจกรรม</a>
                        <a href="activity-video.html">กิจกรรมบริการวิชาการแก่สังคม</a>
                        <a href="network.html">เครือข่ายความร่วมมือ</a>
                    </div>
                </div>
                <div>
                    <div class="footer-col-title">ที่ตั้ง</div>
                    <div class="footer-map">
                        ${footerData.map?.map || ''}
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                © Faculty of Fine Arts Srinakharinwirot University · All rights reserved
            </div>
        </div>
    `;
}

// Slider functions
function startSlider(totalSlides) {
    sliderInterval = setInterval(() => {
        changeSlide(1);
    }, CONFIG.SLIDER_INTERVAL);
}

function changeSlide(direction) {
    const images = document.querySelectorAll('#hero-slider img');
    const indicators = document.querySelectorAll('#hero-slider .indicator');
    
    currentSlideIndex = (currentSlideIndex + direction + images.length) % images.length;
    
    images.forEach(img => img.classList.remove('active'));
    indicators.forEach(ind => ind.classList.remove('active'));
    
    images[currentSlideIndex].classList.add('active');
    indicators[currentSlideIndex].classList.add('active');
    
    resetSliderInterval();
}

function goToSlide(index) {
    const images = document.querySelectorAll('#hero-slider img');
    const indicators = document.querySelectorAll('#hero-slider .indicator');
    
    images.forEach(img => img.classList.remove('active'));
    indicators.forEach(ind => ind.classList.remove('active'));
    
    images[index].classList.add('active');
    indicators[index].classList.add('active');
    
    currentSlideIndex = index;
    resetSliderInterval();
}

function resetSliderInterval() {
    clearInterval(sliderInterval);
    const images = document.querySelectorAll('#hero-slider img');
    if (images.length > 0) {
        startSlider(images.length);
    }
}

// Card scrolling
function scrollCards(direction) {
    const container = getElement("cards-container");
    const cardWidth = container.querySelector(".card").offsetWidth + 20; 
    
    container.scrollBy({
        left: direction * cardWidth * 2,
        behavior: "smooth"
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', fetchData);

// Handle page visibility for slider
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        clearInterval(sliderInterval);
    } else {
        const images = document.querySelectorAll('#hero-slider img');
        if (images.length > 0) {
            startSlider(images.length);
        }
    }
});

document.addEventListener("scroll", () => {
    const header = document.querySelector(".header-container");
    if (window.scrollY > 80) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }
});

window.scrollCards = scrollCards;
window.openProjectModal = openProjectModal;   // <--- สำหรับการคลิก Card
window.handleImageError = handleImageError;   // <--- สำหรับ onerror
