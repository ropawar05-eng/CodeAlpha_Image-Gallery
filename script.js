document.addEventListener('DOMContentLoaded', () => {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.querySelector('.close-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');

    let visibleItems = [...galleryItems]; // Tracks items visible after filtering
    let currentIndex = 0;
    let lastActiveElement = null; // Remembers where to return focus when closing lightbox

    /* ==========================================================================
       1. Category Filtering Feature
       ========================================================================== */
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Manage Active Status Class
            document.querySelector('.filter-btn.active').classList.remove('active');
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            // Toggle item visibility state
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    item.classList.remove('hidden');
                } else {
                    item.classList.add('hidden');
                }
            });

            // Update array of visible elements to ensure linear navigation in Lightbox
            visibleItems = galleryItems.filter(item => !item.classList.contains('hidden'));
        });
    });

    /* ==========================================================================
       2. Lightbox Engine
       ========================================================================== */
    const openLightbox = (index) => {
        currentIndex = index;
        const currentItem = visibleItems[currentIndex];
        const imgElement = currentItem.querySelector('img');

        // Capture focused element for dynamic accessibility return path
        lastActiveElement = document.activeElement;

        // Populate Modal Attributes
        lightboxImg.src = imgElement.src;
        lightboxImg.alt = imgElement.alt;
        lightboxCaption.textContent = currentItem.getAttribute('aria-label').replace('View ', '');

        // Reveal Lightbox
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        closeBtn.focus(); // Shift keyboard focus safely into open modal container
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        
        // Return focus safely back to the user's origin item grid cell
        if (lastActiveElement) lastActiveElement.focus();
    };

    const navigateLightbox = (direction) => {
        if (direction === 'next') {
            currentIndex = (currentIndex + 1) % visibleItems.length;
        } else if (direction === 'prev') {
            currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
        }
        
        // Seamlessly load up parameters of next calculated index
        const imgElement = visibleItems[currentIndex].querySelector('img');
        lightboxImg.src = imgElement.src;
        lightboxImg.alt = imgElement.alt;
        lightboxCaption.textContent = visibleItems[currentIndex].getAttribute('aria-label').replace('View ', '');
    };

    /* ==========================================================================
       3. Event Listeners & Universal Inputs
       ========================================================================== */
    
    // Grid Item Interactivity (Click & Keyboard activation)
    galleryItems.forEach((item) => {
        item.addEventListener('click', () => {
            const relativeIndex = visibleItems.indexOf(item);
            openLightbox(relativeIndex);
        });

        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const relativeIndex = visibleItems.indexOf(item);
                openLightbox(relativeIndex);
            }
        });
    });

    // Control Elements Actions
    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', () => navigateLightbox('next'));
    prevBtn.addEventListener('click', () => navigateLightbox('prev'));

    // Dismiss by clicking outside image frame on dark backdrop area
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // Global Key Events inside operational Lightbox Viewport
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            navigateLightbox('next');
        } else if (e.key === 'ArrowLeft') {
            navigateLightbox('prev');
        }
    });
});