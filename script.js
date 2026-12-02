document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       Sticky Header Setup
       ========================================== */
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        updateActiveNav();
    });

    /* ==========================================
       Mobile Menu Toggle
       ========================================== */
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            
            // Hamburger animation
            const spans = mobileBtn.querySelectorAll('span');
            if (navLinks.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(7px, -7px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    // Close mobile menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                navLinks.classList.remove('active');
                const spans = mobileBtn.querySelectorAll('span');
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    });

    /* ==========================================
       Smooth Scroll for Anchor Links
       ========================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(targetId);
            
            // Adjust offset for sticky header
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
            window.scrollTo({
                 top: offsetPosition,
                 behavior: "smooth"
            });
        });
    });

    /* ==========================================
       Intersection Observer for Animations
       ========================================== */
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 // Trigger when 15% of element is visible
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Optional: stop observing once animated
                // observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);

    // Select elements to animate
    const animateElements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .fade-in-scale');
    animateElements.forEach(el => observer.observe(el));

    /* ==========================================
       Active Navigation Highlighting
       ========================================== */
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    }
});

// Modal Logic
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('booking-modal');
    const closeBtn = document.querySelector('.booking-modal-close');
    const openBtns = document.querySelectorAll('.open-booking-modal');
    const widget = document.getElementById('bodylink-widget');
    const planningSlot = document.getElementById('planning-aqua-widget-slot');
    const modalSlot = document.getElementById('booking-modal-widget-slot');

    if (!modal) return;

    function openModal(e) {
        if (e) e.preventDefault();
        if (widget && modalSlot && planningSlot && widget.parentElement === planningSlot) {
            planningSlot.style.minHeight = `${planningSlot.offsetHeight}px`;
            modalSlot.appendChild(widget);
        }
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('show');
        document.body.style.overflow = '';
        if (widget && planningSlot && modalSlot && widget.parentElement === modalSlot) {
            planningSlot.appendChild(widget);
            planningSlot.style.minHeight = '';
        }
    }

    openBtns.forEach(btn => {
        btn.addEventListener('click', openModal);
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            closeModal();
        }
    });
});

// Isolated BodyLink Widget Iframes (allows multiple BodyLink calendar widgets on the same page)
document.addEventListener('DOMContentLoaded', () => {
    const bodylinkIframes = Array.from(document.querySelectorAll('iframe.bodylink-iframe'));
    if (bodylinkIframes.length === 0) return;

    const targetOrigin = window.location.origin === 'null' ? '*' : window.location.origin;
    const returnUrl = window.location.href.split('?')[0].split('#')[0];

    window.addEventListener('message', (event) => {
        const frame = bodylinkIframes.find((iframe) => iframe.contentWindow === event.source);
        if (!frame || !event.data || typeof event.data !== 'object') return;

        if (event.data.type === 'BODYLINK_READY') {
            frame.contentWindow.postMessage({
                type: 'BODYLINK_INIT',
                context: frame.dataset.context,
                returnUrl
            }, targetOrigin);
        } else if (event.data.type === 'BODYLINK_HEIGHT' && typeof event.data.height === 'number' && event.data.height > 0) {
            frame.style.height = `${Math.ceil(event.data.height)}px`;
        } else if (event.data.type === 'BODYLINK_REDIRECT' && typeof event.data.returnUrl === 'string') {
            try {
                const parsed = new URL(event.data.returnUrl, window.location.href);
                if (parsed.origin === window.location.origin) {
                    window.location.href = parsed.href;
                }
            } catch (_) {
                // Ignore invalid redirect URLs
            }
        }
    });

    bodylinkIframes.forEach((frame) => {
        const publicKey = frame.dataset.publicKey;
        const widgetKey = frame.dataset.widgetKey;
        if (!publicKey || !widgetKey) return;

        const escapeAttr = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        frame.srcdoc = [
            '<!DOCTYPE html>',
            '<html lang="fr">',
            '<head>',
            '<meta charset="UTF-8">',
            '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
            '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">',
            '<style>',
            'html, body { margin: 0; padding: 0; background: #ffffff; font-family: "Poppins", sans-serif; overflow-x: hidden; }',
            '#bodylink-widget { width: 100%; }',
            '</style>',
            '</head>',
            '<body>',
            `<div id="bodylink-widget" class="bodylink-widget" data-widget-key="${escapeAttr(widgetKey)}"></div>`,
            `<script src="https://cdn.bodylink.fr/widget.js" data-public-key="${escapeAttr(publicKey)}"><\/script>`,
            '</body>',
            '</html>'
        ].join('');
    });
});
