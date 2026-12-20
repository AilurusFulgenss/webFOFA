// Configuration
const CONFIG = {
    STRAPI_URL: "https://healing-deer-4066e16ac3.strapiapp.com",
    API_ENDPOINTS: {
        global: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global',
        // TODO: ยังไม่มี content-type ใน Strapi สำหรับหน้านี้ — รอ brief ข้อมูลจริงก่อน
        // network: 'https://healing-deer-4066e16ac3.strapiapp.com/api/network',
        globalView: 'https://healing-deer-4066e16ac3.strapiapp.com/api/global-view'
    }
};

// ============================================================
// MOCK DATA — ตัวอย่างโครงสร้างข้อมูลที่จะย้ายไป Strapi ภายหลัง
// ============================================================

// โลโก้เครือข่าย — ไม่แยกหมวดหมู่ เรียงเป็น grid เดียวเหมือนต้นฉบับ
const MOCK_LOGOS = [
    { name: 'เขตวัฒนา', color: '#2E7D32' },
    { name: 'กรมส่งเสริมการเรียนรู้', color: '#C9A227' },
    { name: 'สวนบวนชน', color: '#D6336C' },
    { name: 'ส่วนกิจการเพื่อสังคม มศว', color: '#8B2E2E' },
    { name: 'คณะมนุษยศาสตร์ มศว', color: '#8B2E2E' },
    { name: 'ร.ร.สาธิต มศว ประสานมิตร (ฝ่ายประถม)', color: '#8B2E2E' },
    { name: 'ร.ร.สาธิต มศว ประสานมิตร (ฝ่ายมัธยม)', color: '#8B2E2E' },
    { name: 'โรงเรียนในเครือข่าย 1', color: '#C9A227' },
    { name: 'โรงเรียนในเครือข่าย 2', color: '#2E7D32' },
    { name: 'ThaiBev', color: '#2E7D32' },
    { name: 'Plan B Media', color: '#C17F47' },
    { name: 'Gambol', color: '#B23A3A' },
    { name: 'CMO Public Co., Ltd.', color: '#2C3E6B' },
    { name: 'Thai PBS', color: '#4A3728' },
    { name: 'Major Group', color: '#2C211A' },
];

// ทำเนียบบุคลากรเครือข่าย (ตัวอย่าง — รอข้อมูลจริง)
// หมายเหตุ: มี field `status` เผื่อไว้ใน Strapi แล้ว แต่ยังไม่แสดงผลบนหน้าเว็บ
const MOCK_PERSONNEL = [
    { name: 'ชื่อ-นามสกุล', role: 'วิทยากรหลัก', category: 'ดนตรีในสวน', avatar: null, status: 'เข้าร่วมแล้ว' },
    { name: 'ชื่อ-นามสกุล', role: 'ศิลปินด้านดนตรี', category: 'ดนตรีในสวน', avatar: null, status: 'เข้าร่วมแล้ว' },
    { name: 'ชื่อ-นามสกุล', role: 'ศิลปินด้านดนตรี', category: 'ดนตรีในสวน', avatar: null, status: 'เข้าร่วมแล้ว' },
    { name: 'ชื่อ-นามสกุล', role: 'ศิลปินด้านนาฏศิลป์ไทย', category: 'ดนตรีในสวน', avatar: null, status: 'เข้าร่วมแล้ว' },
    { name: 'ชื่อ-นามสกุล', role: 'ศิลปิน / ผู้เข้าร่วม', category: 'ดนตรีในสวน', avatar: null, status: 'เข้าร่วมแล้ว' },
    { name: 'ชื่อ-นามสกุล', role: 'วิทยากรหลัก', category: 'ทักษะทางด้านศิลปะ', avatar: null, status: 'เข้าร่วมแล้ว' },
    { name: 'ชื่อ-นามสกุล', role: 'ศิลปินด้านทัศนศิลป์', category: 'Art Landmark', avatar: null, status: 'เข้าร่วมแล้ว' },
    { name: 'ชื่อ-นามสกุล', role: 'ศิลปินด้านทัศนศิลป์', category: 'Art Landmark', avatar: null, status: 'เข้าร่วมแล้ว' },
];

const AVATAR_PLACEHOLDER_SVG = `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 12c2.7 0 4.9-2.2 4.9-4.9S14.7 2.2 12 2.2 7.1 4.4 7.1 7.1 9.3 12 12 12Zm0 2.4c-3.3 0-9.8 1.6-9.8 4.9v1.2c0 .7.5 1.2 1.2 1.2h17.2c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.3-6.5-4.9-9.8-4.9Z" fill="currentColor"/>
</svg>`;

// สร้างรูปโลโก้ mock เป็น <img> จริง (data URI) ไว้ก่อน รอไฟล์โลโก้จริงจาก Strapi
function buildPlaceholderLogoUrl(name, color) {
    const initials = getInitials(name);
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" rx="28" fill="${color}"/>
    <text x="100" y="116" font-family="Kanit, sans-serif" font-size="64" font-weight="600"
        fill="#ffffff" text-anchor="middle">${initials}</text>
</svg>`.trim();
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getInitials(name) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
}

// Utility functions
const getElement = (id) => document.getElementById(id);

// API functions
async function fetchData() {
    try {
        const [globalRes, globalViewRes] = await Promise.all([
            fetch(CONFIG.API_ENDPOINTS.global),
            fetch(CONFIG.API_ENDPOINTS.globalView)
        ]);

        if (!globalRes.ok || !globalViewRes.ok) {
            throw new Error('Failed to fetch data');
        }

        const globalData = await globalRes.json();
        const globalViewData = await globalViewRes.json();

        initializeWebsite(globalData.data, globalViewData.data);
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

// Initialize website
function initializeWebsite(globalData, globalViewData) {
    renderHeader(globalData.Header);
    renderFooter(globalData.Footer, globalViewData);
    renderLogoClusters(MOCK_LOGOS);
    renderPersonnel(MOCK_PERSONNEL);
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
            const activeClass = href === 'network.html' ? ' active' : '';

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
    window.addEventListener('scroll', () => {
        const headerContainer = document.querySelector('.header-container');
        if (window.scrollY > 10) {
            headerContainer.classList.add('scrolled');
        } else {
            headerContainer.classList.remove('scrolled');
        }
    });
}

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

// โลโก้เครือข่าย (MOCK) — grid เดียว ไม่แยกหมวดหมู่ ไม่มีคำบรรยายใต้รูป
function renderLogoClusters(logos) {
    const grid = getElement('network-logos-grid');

    grid.innerHTML = logos.map(logo => `
        <div class="network-logo-card">
            <div class="network-logo-mark">
                <img src="${buildPlaceholderLogoUrl(logo.name, logo.color)}" alt="${logo.name}">
            </div>
        </div>
    `).join('');

    setupLogoScrollReveal();
}

// เงาๆ ค่อยๆ ซูมเข้าตอนเลื่อนลงมาเห็นการ์ด (ไม่ผูกกับ hover)
function setupLogoScrollReveal() {
    const cards = document.querySelectorAll('.network-logo-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });

    cards.forEach((card, index) => {
        card.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
        observer.observe(card);
    });
}

// Personnel directory (MOCK)
function renderPersonnel(people) {
    const grid = getElement('personnel-grid');

    // หมายเหตุ: field `status` มีอยู่ในข้อมูลแล้ว แต่ยังไม่แสดงผล รอการตัดสินใจในอนาคต
    grid.innerHTML = people.map(person => `
        <div class="personnel-card">
            <div class="personnel-avatar">
                ${person.avatar ? `<img src="${person.avatar}" alt="${person.name}">` : AVATAR_PLACEHOLDER_SVG}
            </div>
            <div class="personnel-name">${person.name}</div>
            <div class="personnel-role">${person.role}</div>
            <span class="personnel-badge">${person.category}</span>
        </div>
    `).join('');
}

// Initialize
document.addEventListener('DOMContentLoaded', fetchData);
