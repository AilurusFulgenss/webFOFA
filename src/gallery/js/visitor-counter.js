/* =========================================================
   Visitor Counter (Strapi)
   -----------------------------------------------------------
   แทนที่ goatcounter เดิม ด้วยการนับผู้เข้าชมผ่าน Strapi
   คอนเทนต์ไทป์ที่ใช้: "visitor" (collection type)
   REST endpoint ที่คาดไว้: {STRAPI_URL}/api/visitors
   ฟิลด์ที่ต้องมีใน Strapi (Content-Type Builder > visitor):
     - ip         (Text)
     - date       (Date)   -> เก็บวันที่เข้าชม รูปแบบ YYYY-MM-DD
     - userAgent  (Text)
   ⚠️ ถ้าชื่อ endpoint หรือฟิลด์จริงใน Strapi ไม่ตรงกับด้านล่างนี้
      (เช่น endpoint ไม่ใช่ /api/visitors หรือฟิลด์ชื่ออื่น)
      ให้แก้ไขค่าคงที่ VISITOR_ENDPOINT และชื่อฟิลด์ในฟังก์ชัน trackVisitor()
   ========================================================= */

const VISITOR_STRAPI_URL = window.FOFA_STRAPI_URL || "https://healing-deer-4066e16ac3.strapiapp.com";
const VISITOR_ENDPOINT = `${VISITOR_STRAPI_URL}/api/visitors`;
// ลดการเรียก API ซ้ำในวันเดียวกัน แต่ยังตรวจใหม่เมื่อขึ้นวันใหม่
const VISITOR_SESSION_FLAG = "fofa_visitor_logged_date";

// ดึง public IP ของผู้เข้าชม (เบราว์เซอร์ทั่วไปไม่สามารถอ่าน IP ตัวเองได้โดยตรง
// จึงต้องพึ่งบริการภายนอกที่คืนค่า IP กลับมาให้)
async function getClientIp() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    return data?.ip || "unknown";
  } catch (err) {
    console.error("[visitor-counter] ไม่สามารถดึง IP ผู้เข้าชมได้:", err);
    return "unknown";
  }
}

// บันทึกผู้เข้าชม 1 รายการลง Strapi (visitor content type)
async function trackVisitor() {
  const ip = await getClientIp();
  const today = new Date().toISOString().slice(0, 10);
  if (sessionStorage.getItem(VISITOR_SESSION_FLAG) === today) return;

  try {
    const params = new URLSearchParams({
      "filters[ip][$eq]": ip,
      "filters[date][$eq]": today,
      "pagination[pageSize]": "1"
    });
    const existingRes = await fetch(`${VISITOR_ENDPOINT}?${params}`);
    if (!existingRes.ok) {
      throw new Error(`GET ${VISITOR_ENDPOINT} -> ${existingRes.status}`);
    }

    const existingData = await existingRes.json();
    const existingCount = existingData?.meta?.pagination?.total ?? 0;
    if (existingCount > 0) {
      sessionStorage.setItem(VISITOR_SESSION_FLAG, today);
      return;
    }

    const res = await fetch(VISITOR_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: {
          ip: ip,
          date: today,
          userAgent: navigator.userAgent
        }
      })
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`POST ${VISITOR_ENDPOINT} -> ${res.status} ${errBody}`);
    }

    sessionStorage.setItem(VISITOR_SESSION_FLAG, today);
  } catch (err) {
    console.error("[visitor-counter] บันทึกผู้เข้าชมไป Strapi ไม่สำเร็จ:", err);
  }
}

// ดึงยอดรวมผู้เข้าชมทั้งหมด + ยอดวันนี้ จาก Strapi มาแสดงที่ footer
async function loadVisitorCount() {
  const totalEl = document.getElementById("footer-total");
  const todayEl = document.getElementById("footer-today");
  if (!totalEl && !todayEl) return;

  try {
    if (totalEl) {
      const res = await fetch(`${VISITOR_ENDPOINT}?pagination[pageSize]=1`);
      if (!res.ok) throw new Error(`GET ${VISITOR_ENDPOINT} -> ${res.status}`);
      const data = await res.json();
      totalEl.textContent = data?.meta?.pagination?.total ?? "0";
    }

    if (todayEl) {
      const today = new Date().toISOString().slice(0, 10);
      const url = `${VISITOR_ENDPOINT}?filters[date][$eq]=${today}&pagination[pageSize]=1`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
      const data = await res.json();
      todayEl.textContent = data?.meta?.pagination?.total ?? "0";
    }
  } catch (err) {
    console.error("[visitor-counter] โหลดยอดผู้เข้าชมจาก Strapi ไม่สำเร็จ:", err);
    if (totalEl) totalEl.textContent = "0";
    if (todayEl) todayEl.textContent = "0";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  trackVisitor();
  loadVisitorCount();
});
