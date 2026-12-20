// CONFIG 
const CONFIG = {
    STRAPI_URL: "https://healing-deer-4066e16ac3.strapiapp.com",
    API_ENDPOINTS: {
        global: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global',
        landing: 'https://healing-deer-4066e16ac3.strapiapp.com/api/landing-page',
        // ใช้ API เดิมที่ Projects.js ใช้ เพื่อดึงข้อมูลโครงการทั้งหมด
        projects: 'https://healing-deer-4066e16ac3.strapiapp.com/api/project-and-activitie',
        // --- NEW: API สำหรับดึงยอดรวมวิว ---
        globalView: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global-view'
    }
};

const GALLERY_DISPLAY_LIMIT = 5; 
const getElement = (id) => document.getElementById(id);

// Utility: ดึง ID จาก URL
function getActivityIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get('id')); 
}

// Utility: ฟังก์ชันแสดง Error (ป้องกันการเรียกที่ไม่ถูกประกาศ)
function displayActivityNotFound(message = 'ไม่พบ ID กิจกรรม') {
    const galleryContainer = getElement('gallery-container');
    const contentContainer = getElement('content-container');
    galleryContainer.innerHTML = `<p class="loading-placeholder">${message}</p>`;
    contentContainer.innerHTML = '';
}

// Helper: ค้นหากิจกรรมจากชุดข้อมูลโครงการทั้งหมด (Projects API)
function findActivityById(projectId, allProjectsData) {
    if (!allProjectsData || !allProjectsData.Card) return null;
    
    // โครงสร้าง Projects API เป็น Array of Quarters (Card[x] เป็น Quarter)
    for (const quarter of allProjectsData.Card) {
        if (quarter.Card) {
            const foundActivity = quarter.Card.find(card => card.id === projectId);
            if (foundActivity) {
                return foundActivity; 
            }
        }
    }
    return null; 
}

// Helper: ค้นหากิจกรรมจากข้อมูลกิจกรรมล่าสุด (Landing Page - Flat Structure)
function findActivityInLandingPage(projectId, landingBlocks) {
    
    if (!landingBlocks || !Array.isArray(landingBlocks)) return null;

    // ค้นหา Component ที่เป็น Card Grid
    const cardGridBlock = landingBlocks.find(block => block.__component === "blocks.card-grid");

    if (cardGridBlock && cardGridBlock.Card && Array.isArray(cardGridBlock.Card)) {
        // ค้นหา ID ภายใน Array Card ของ Card Grid
        return cardGridBlock.Card.find(card => card.id === projectId); 
    }
    
    return null;
}

// *** ฟังก์ชันหลักที่รวม loadLayout และ loadActivityDetail เข้าด้วยกัน ***
async function loadActivityDetail() {
    const activityId = getActivityIdFromUrl();
    const galleryContainer = getElement('gallery-container');
    const contentContainer = getElement('content-container');
    
    if (!activityId) {
        displayActivityNotFound(); 
        return;
    }
    
    try {
        // 1. Fetch ข้อมูลที่จำเป็นทั้งหมดพร้อมกัน (Global, Projects, Landing, View)
        const [globalRes, projectsRes, landingRes, globalViewRes] = await Promise.all([
            fetch(CONFIG.API_ENDPOINTS.global),
            fetch(CONFIG.API_ENDPOINTS.projects),
            fetch(CONFIG.API_ENDPOINTS.landing),
            fetch(CONFIG.API_ENDPOINTS.globalView)
        ]);
        
        if (!globalRes.ok || !projectsRes.ok || !landingRes.ok || !globalViewRes.ok) {
            throw new Error('Failed to fetch data from all required endpoints');
        }
        
        const globalData = await globalRes.json();
        const projectsData = await projectsRes.json();
        const landingData = await landingRes.json();
        const globalViewData = await globalViewRes.json();
        
        // 2. ค้นหา 2 ทาง
        const projectsCardData = projectsData.data.Card; // โครงสร้าง Projects API
        let activity = findActivityById(activityId, projectsData.data); // ใช้ projectsData.data โดยตรง
        
        if (!activity) {
             const landingBlocks = landingData.data.blocks; 
             activity = findActivityInLandingPage(activityId, landingBlocks);
        }
        
        if (!activity) {
            displayActivityNotFound(`ไม่พบกิจกรรม ID: ${activityId}`); 
            return;
        }

        // 3. Render Content
        const images = activity.cardImage || []; 
        const fullContent = activity.longText || activity.text; 
        const formattedDescription = fullContent || 'ไม่มีรายละเอียด';
        
        renderGallery(activity.id, images);
        renderContent(activity.Heading, formattedDescription);
        
        // 4. Render Layout
        renderHeader(globalData.data.Header);
        renderFooter(globalData.data.Footer, globalViewData.data);
        
    } catch (error) {
        console.error('Error loading activity detail:', error);
        galleryContainer.innerHTML = '<p class="loading-placeholder" style="color: red;">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>';
        contentContainer.innerHTML = '';
    }
}


// สร้าง Gallery (ใช้ Fancybox) 
function renderGallery(activityId, galleryImages) {
    // ... (โค้ด renderGallery เหมือนเดิม)
    const container = document.getElementById('gallery-container');
    if (!galleryImages || galleryImages.length === 0) {
        container.innerHTML = "<p class='loading-placeholder'>No images found.</p>";
        return;
    }

    const totalImages = galleryImages.length;
    const hiddenCount = totalImages - GALLERY_DISPLAY_LIMIT;
    let visibleHtml = '';
    let hiddenHtml = '';
    const linkId = `gallery-${activityId}`;

    galleryImages.forEach((image, index) => {
        // ใช้ Optional Chaining เพื่อความปลอดภัย
        const fullUrl = image?.url || 'placeholder.jpg';
        const thumbUrl = image?.url || 'placeholder.jpg'; 
        const altText = image?.alternativeText || 'Activity Image';
        
        // ... (โค้ดสร้าง HTML Gallery เหมือนเดิม)
        if (index < (GALLERY_DISPLAY_LIMIT - 1)) {
            visibleHtml += `<a href="${fullUrl}" data-fancybox="${linkId}" class="grid-item"><img src="${thumbUrl}" alt="${altText}"></a>`;
        } else if (index === (GALLERY_DISPLAY_LIMIT - 1)) {
            let overlay = (hiddenCount > 0) ? `<div class="more-overlay"><span>+${hiddenCount} More</span></div>` : '';
            visibleHtml += `
                <a href="${fullUrl}" data-fancybox="${linkId}" class="grid-item item-more">
                    <img src="${thumbUrl}" alt="${altText}">
                    ${overlay}
                </a>
            `;
        } else {
            hiddenHtml += `<a href="${fullUrl}" data-fancybox="${linkId}"></a>`;
        }
    });

    container.innerHTML = `
        <div class="collage-grid">${visibleHtml}</div>
        <div style="display: none;">${hiddenHtml}</div>
    `;

    // ตรวจสอบว่า Fancybox ถูกโหลดแล้วก่อนเรียก bind
    if (typeof Fancybox !== 'undefined') {
        Fancybox.bind(`[data-fancybox="${linkId}"]`, {});
    }
}

// สร้างเนื้อหา
function renderContent(title, description) {
    const container = document.getElementById('content-container');
    container.innerHTML = `
        <h2>${title || 'ไม่มีหัวข้อ'}</h2>
        <div>${description || 'ไม่มีรายละเอียด'}</div> 
    `;
}

//  Render Header/Footer 
function renderHeader(headerData) {
    const header = getElement("header");
    if (!header || !headerData) return; // เพิ่มป้องกัน null
    
    // ใช้ Optional Chaining เพื่อป้องกัน Error 
    const logoUrl = headerData.Logo?.Logo?.url || 'placeholder.png'; 

    const hasNetworkNavItem = headerData.navItems.some(i => i.label.includes('เครือข่ายความร่วมมือ'));
    const navItemsList = hasNetworkNavItem
        ? headerData.navItems
        : [...headerData.navItems, { label: 'เครือข่ายความร่วมมือ', href: 'network.html' }];

    const navLinks = navItemsList
        .map(item => {
            let href = item.href;
            if (item.label.toLowerCase().includes('หน้าแรก')) href = 'home.html';
            else if (item.label.toLowerCase().includes('กิจกรรมบริการวิชาการแก่สังคม')) href = 'activity-video.html';
            else if (item.label.toLowerCase().includes('โครงการและกิจกรรม')) href = 'projects.html';
            else if (item.label.toLowerCase().includes('งานงบประมาณ')) href = 'budget.html';
            else if (item.label.toLowerCase().includes('เครือข่ายความร่วมมือ')) href = 'network.html';

            const activeClass = href === 'projects.html' ? ' active' : '';
            return `<a href="${href}" class="${activeClass.trim()}">${item.label}</a>`;
        })
        .join("");
        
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

// **!!! EDITED: ปรับปรุง renderFooter เพื่อแก้ Error Cannot read 'url' of null !!!**
function renderFooter(footerData, globalViewData = null) {
    const footer = getElement("footer");
    if (!footerData) return;

    const socialIcons = footerData.Icon?.slice(1).map(icon => {
        const logoUrl = icon.Logo?.url || '';
        if (!logoUrl) return '';
        return `
            <a href="${icon.href}" target="_blank">
                <img src="${logoUrl}" alt="${icon.label}">
            </a>
        `;
    }).join("") || '';

    const totalViews = globalViewData?.totalViews ?? 'N/A';
    const footerLogoUrl = footerData.Icon?.[0]?.Logo?.url || 'placeholder.png';

    footer.innerHTML = `
        <div class="footer-container">
            <div class="footer-inner">
                <div>
                    <div class="footer-col-title">เกี่ยวกับเรา</div>
                    <img src="${footerLogoUrl}" alt="Website Logo" class="footer-logo">
                    <p class="footer-text">${footerData.text || ''}</p>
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

    window.addEventListener('scroll', () => {
        const headerContainer = document.querySelector('.header-container');
        if (window.scrollY > 10) {
            headerContainer.classList.add('scrolled');
        } else {
            headerContainer.classList.remove('scrolled');
        }
    });
}

// *** Initialization ***
document.addEventListener('DOMContentLoaded', () => {
    // ลบ loadLayout() และ loadActivityDetail() ตัวเก่าทิ้ง แล้วเรียก loadActivityDetail() ตัวเดียว
    loadActivityDetail(); 
});