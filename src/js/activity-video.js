// Configuration
const CONFIG = {
    STRAPI_URL: "https://healing-deer-4066e16ac3.strapiapp.com",
    API_ENDPOINTS: {
        global: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global',
        activityVideo: 'https://healing-deer-4066e16ac3.strapiapp.com/api/activity-vdo',
        // --- NEW: API สำหรับดึงยอดรวมวิว ---
        globalView: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global-view'
    },
    VIDEOS_PER_PAGE: 8
};

// State management
// videoSets.services มาจาก Strapi จริง (activity-vdo เดิม)
// videoSets.external เป็น MOCK ไปก่อน — รอ set collection ใหม่ใน Strapi (ดู TODO ด้านล่าง)
let videoSets = { services: [], external: [] };
let activeTab = 'services';
let displayedVideos = 0;
let isLoading = false;

// TODO MOCK: สื่อประชาสัมพันธ์จากภายนอก ยังไม่มี content-type ใน Strapi
// รอ dev mode แล้วค่อยสร้าง collection type ใหม่ (ดูคำอธิบายวิธีเซตที่แชทคุยไว้)
const MOCK_EXTERNAL_VIDEOS = [
    {
        Heading: 'ตัวอย่างสื่อประชาสัมพันธ์ 1',
        clip: [{ children: [{ text: '<div style="padding:4rem 2rem;text-align:center;color:#8a8a8a;font-size:1.3rem;">mock — รอคลิปจริงจาก Strapi</div>' }] }]
    },
    {
        Heading: 'ตัวอย่างสื่อประชาสัมพันธ์ 2',
        clip: [{ children: [{ text: '<div style="padding:4rem 2rem;text-align:center;color:#8a8a8a;font-size:1.3rem;">mock — รอคลิปจริงจาก Strapi</div>' }] }]
    }
];

// Utility functions
const createElement = (tag, className, innerHTML) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (innerHTML) element.innerHTML = innerHTML;
    return element;
};

const getElement = (id) => document.getElementById(id);

const getYouTubeVideoId = (iframeHTML) => {
    const match = iframeHTML.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
};

const getThumbnailUrl = (videoId) => {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};


// API functions
async function fetchData() {
    try {
        showLoading();
        
        // NEW: ดึง Global View พร้อมกัน
        const [globalRes, activityRes, globalViewRes] = await Promise.all([
            fetch(CONFIG.API_ENDPOINTS.global),
            fetch(CONFIG.API_ENDPOINTS.activityVideo),
            fetch(CONFIG.API_ENDPOINTS.globalView)
        ]);

        if (!globalRes.ok || !activityRes.ok || !globalViewRes.ok) {
            throw new Error('Failed to fetch data');
        }

        const globalData = await globalRes.json();
        const activityData = await activityRes.json();
        const globalViewData = await globalViewRes.json();

        hideLoading();
        // NEW: ส่ง globalViewData เข้าไปใน initializeWebsite
        initializeWebsite(globalData.data, activityData.data, globalViewData.data);
    } catch (error) {
        console.error('Error fetching data:', error);
        hideLoading();
        showError('Failed to load videos. Please try again later.');
    }
}

function showLoading() {
    const videoGrid = getElement('video-grid');
    videoGrid.innerHTML = '<div class="loading">กำลังโหลด...</div>';
}

function hideLoading() {
    const loadingElement = document.querySelector('.loading');
    if (loadingElement) {
        loadingElement.remove();
    }
}

function showError(message) {
    const videoGrid = getElement('video-grid');
    videoGrid.innerHTML = `<div style="text-align: center; padding: 4rem; font-size: 1.8rem; color: red;">${message}</div>`;
}

// Initialize website
function initializeWebsite(globalData, activityData, globalViewData) {
    renderHeader(globalData.Header);
    renderFooter(globalData.Footer, globalViewData); // NEW: ส่ง globalViewData
    
    // YoutubeBlocks เป็น Dynamic Zone: block แรก = FOFA Services For Society,
    // block ที่สอง (ถ้ามีคนไปเพิ่มใน Strapi แล้ว) = สื่อประชาสัมพันธ์จากภายนอก
    const youtubeBlocks = activityData.YoutubeBlocks.filter(block =>
        block.__component === "blocks.section-youtube"
    );

    if (youtubeBlocks[0]?.Clip) {
        videoSets.services = youtubeBlocks[0].Clip;
    }
    // ยังไม่มี block ที่สองใน Strapi ก็ใช้ mock ไปก่อน พอมีจริงจะใช้ของจริงเองอัตโนมัติ
    videoSets.external = youtubeBlocks[1]?.Clip || MOCK_EXTERNAL_VIDEOS;

    setupTabs();
    switchTab('services');
    setupModal();
}

// Tab switching (FOFA Services For Society / สื่อประชาสัมพันธ์จากภายนอก)
function setupTabs() {
    const tabs = document.querySelectorAll('.video-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });
}

function switchTab(tabKey) {
    activeTab = tabKey;

    document.querySelectorAll('.video-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabKey);
    });

    renderInitialVideos();
    setupLoadMoreButton();
}

// Render functions (reuse from main site)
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
            else if (item.label.toLowerCase().includes('งานงบประมาณ')) {
                href = 'budget.html';
            }
            else if (item.label.toLowerCase().includes('เครือข่ายความร่วมมือ')) {
                href = 'network.html';
            }

            // Add active class for current page
            const activeClass = href === 'activity-video.html' ? ' active' : '';
            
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
window.addEventListener('scroll', () => {
    const headerContainer = document.querySelector('.header-container');
    if (window.scrollY > 10) {
        headerContainer.classList.add('scrolled');
    } else {
        headerContainer.classList.remove('scrolled');
    }
});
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

// Video rendering functions
function renderInitialVideos() {
    const videoGrid = getElement('video-grid');
    videoGrid.innerHTML = '';

    const currentVideos = videoSets[activeTab];
    const initialVideos = currentVideos.slice(0, CONFIG.VIDEOS_PER_PAGE);
    displayedVideos = initialVideos.length;

    initialVideos.forEach((video, index) => {
        renderVideoCard(video, index);
    });
}

function renderVideoCard(video, index) {
    const videoGrid = getElement('video-grid');
    const iframeHTML = video.clip[0]?.children[0]?.text || '';
    const videoId = getYouTubeVideoId(iframeHTML);
    const thumbnailUrl = videoId ? getThumbnailUrl(videoId) : '';

    const videoCard = createElement('div', 'video-card');
    videoCard.innerHTML = `
    <div class="video-thumbnail" style="background-image: url('${thumbnailUrl}'); background-size: cover; background-position: center;">
        <div class="play-button"></div>
    </div>
    <div class="video-info">
        <h3 class="video-title">${video.Heading}</h3>
    </div>
    <div class="card-bottom-line"></div>
`;

    videoCard.addEventListener('click', () => openVideoModal(video));
    videoGrid.appendChild(videoCard);

    // Animation
    setTimeout(() => {
        videoCard.style.opacity = '0';
        videoCard.style.transform = 'translateY(20px)';
        videoCard.style.transition = 'all 0.5s ease';

        requestAnimationFrame(() => {
            videoCard.style.opacity = '1';
            videoCard.style.transform = 'translateY(0)';
        });
    }, index * 100);
}


function setupLoadMoreButton() {
    const loadMoreBtn = getElement('load-more-btn');
    const currentVideos = videoSets[activeTab];

    // ล้าง listener เดิมก่อน (กันผูกซ้ำตอนสลับแท็บไปมา)
    const freshBtn = loadMoreBtn.cloneNode(true);
    loadMoreBtn.parentNode.replaceChild(freshBtn, loadMoreBtn);

    if (displayedVideos >= currentVideos.length) {
        freshBtn.style.display = 'none';
        return;
    }

    freshBtn.style.display = '';
    freshBtn.textContent = 'ดูวิดีโอเพิ่มเติม';
    freshBtn.disabled = false;
    freshBtn.addEventListener('click', loadMoreVideos);
}

function loadMoreVideos() {
    const currentVideos = videoSets[activeTab];
    if (isLoading || displayedVideos >= currentVideos.length) return;

    isLoading = true;
    const loadMoreBtn = getElement('load-more-btn');
    loadMoreBtn.textContent = 'กำลังโหลด...';
    loadMoreBtn.disabled = true;

    setTimeout(() => {
        const nextVideos = currentVideos.slice(displayedVideos, displayedVideos + CONFIG.VIDEOS_PER_PAGE);

        nextVideos.forEach((video, index) => {
            renderVideoCard(video, displayedVideos + index);
        });

        displayedVideos += nextVideos.length;

        if (displayedVideos >= currentVideos.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.textContent = 'ดูวิดีโอเพิ่มเติม';
            loadMoreBtn.disabled = false;
        }

        isLoading = false;
    }, 800);
}

// Modal functions
function setupModal() {
    const modal = getElement('video-modal');
    const closeBtn = modal.querySelector('.close');
    
    closeBtn.addEventListener('click', closeVideoModal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeVideoModal();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeVideoModal();
        }
    });
}

function openVideoModal(video) {
    const modal = getElement('video-modal');
    const modalTitle = getElement('modal-title');
    const modalVideoContainer = getElement('modal-video-container');
    
    modalTitle.textContent = video.Heading;
    modalVideoContainer.innerHTML = video.clip[0].children[0].text;
    
    const iframe = modalVideoContainer.querySelector('iframe');
    if (iframe) {
        iframe.style.width = '100%';
        iframe.style.height = '450px';
        iframe.style.borderRadius = '10px';
    }
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    const modal = getElement('video-modal');
    const modalVideoContainer = getElement('modal-video-container');
    
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    modalVideoContainer.innerHTML = '';
}

// Initialize
document.addEventListener('DOMContentLoaded', fetchData);

// Handle page visibility for performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause any ongoing animations or processes
    }
});

window.openVideoModal = openVideoModal;
window.closeVideoModal = closeVideoModal;