document.addEventListener('DOMContentLoaded', () => {
    
    // Custom Cursor Logic
    const cursorDot = document.getElementById('cursor-dot');
    
    // Check if device supports hover (ignore touch devices for custom cursor)
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (!isTouchDevice && cursorDot) {
        document.addEventListener('mousemove', (e) => {
            cursorDot.style.left = e.clientX + 'px';
            cursorDot.style.top = e.clientY + 'px';
        });

        // Add hover effect for links and buttons
        const interactables = document.querySelectorAll('a, button, .pill, input, textarea');
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => cursorDot.classList.add('hover-active'));
            el.addEventListener('mouseleave', () => cursorDot.classList.remove('hover-active'));
        });
    } else {
        if(cursorDot) cursorDot.style.display = 'none';
        document.body.style.cursor = 'auto'; // Revert back to default cursor for touch
    }

    // Sticky Navbar & Theme switching on scroll
    const navbar = document.querySelector('.navbar');
    const sections = document.querySelectorAll('section, footer');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Change navbar theme based on the section it's scrolling over
        let currentSection = null;
        sections.forEach(sec => {
            const rect = sec.getBoundingClientRect();
            // If the section is at the top of the viewport (under the navbar)
            if (rect.top <= 50 && rect.bottom >= 50) {
                currentSection = sec;
            }
        });
        
        if (currentSection) {
            if (currentSection.classList.contains('light-section')) {
                navbar.classList.add('light-nav');
                navbar.classList.remove('dark-nav');
            } else {
                navbar.classList.remove('light-nav');
                navbar.classList.add('dark-nav');
            }
        }
    });

    // Scroll Reveal Interactions using Intersection Observer
    const revealElements = document.querySelectorAll('.section-reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };
    
    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // Optional: Stop observing once revealed
        });
    }, revealOptions);
    
    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // Mobile Navigation Toggle
    const burger = document.getElementById('burger');
    const navOverlay = document.getElementById('nav-overlay');
    const navItems = document.querySelectorAll('.nav-item');
    
    if (burger && navOverlay) {
        const toggleMenu = (show) => {
            const isOpen = show !== undefined ? show : !navOverlay.classList.contains('active');
            burger.classList.toggle('toggle', isOpen);
            navOverlay.classList.toggle('active', isOpen);
            document.body.classList.toggle('no-scroll', isOpen);
            
            const line1 = burger.querySelector('.line1');
            const line2 = burger.querySelector('.line2');
            const line3 = burger.querySelector('.line3');
            
            if (line1 && line2 && line3) {
                if (isOpen) {
                    line1.style.transform = 'rotate(-45deg) translate(-5px, 6px)';
                    line2.style.opacity = '0';
                    line3.style.transform = 'rotate(45deg) translate(-5px, -6px)';
                } else {
                    line1.style.transform = 'none';
                    line2.style.opacity = '1';
                    line3.style.transform = 'none';
                }
            }
        };

        burger.addEventListener('click', () => toggleMenu());

        // Close overlay when clicking a link
        navItems.forEach(item => {
            item.addEventListener('click', () => toggleMenu(false));
        });

        // Close menu if window is resized above mobile breakpoint (992px)
        window.addEventListener('resize', () => {
            if (window.innerWidth > 992 && navOverlay.classList.contains('active')) {
                toggleMenu(false);
            }
        });
    }

    // Form Submission Handler (Prevent default)
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // Get button to show loading/success state
            const btn = form.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'SENDING...';
            
            // Simulate network request
            setTimeout(() => {
                btn.innerText = 'MESSAGE SENT!';
                btn.style.backgroundColor = '#10B981'; // Success Green
                form.reset();
                
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.backgroundColor = '';
                }, 3000);
            }, 1000);
        });
    }

    // ── Portfolio Filter (work.html) ────────────────────
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioCards = document.querySelectorAll('.portfolio-card[data-category]');

    if (filterBtns.length && portfolioCards.length) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.dataset.filter;

                portfolioCards.forEach(card => {
                    if (filter === 'all' || card.dataset.category === filter) {
                        card.classList.remove('hidden');
                    } else {
                        card.classList.add('hidden');
                    }
                });
            });
        });
    }

    // ── FAQ Accordion (contact.html) ───────────────────
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const expanded = btn.getAttribute('aria-expanded') === 'true';
            const answer = btn.nextElementSibling;

            // Close all others
            faqQuestions.forEach(otherBtn => {
                otherBtn.setAttribute('aria-expanded', 'false');
                otherBtn.nextElementSibling.classList.remove('open');
            });

            // Toggle current
            if (!expanded) {
                btn.setAttribute('aria-expanded', 'true');
                answer.classList.add('open');
            }
        });
    });
});

