// ไฟล์ landing.js
document.addEventListener('DOMContentLoaded', () => {
    console.log("FOFA Landing page loaded successfully.");
    
    const galleryCard = document.getElementById('card-gallery');
    
    if(galleryCard) {
        galleryCard.addEventListener('click', () => {
            console.log("FOFA Gallery - Coming Soon");
        });
    }
});