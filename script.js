document.addEventListener('DOMContentLoaded', () => {
    
    // Custom Cursor Logic
    const cursorDot = document.getElementById('cursor-dot');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (!isTouchDevice && cursorDot) {
        document.addEventListener('mousemove', (e) => {
            cursorDot.style.left = e.clientX + 'px';
            cursorDot.style.top = e.clientY + 'px';
            cursorDot.style.display = 'block';
        });

        // Global event delegation for hover-active across body and open modals
        document.addEventListener('mouseover', (e) => {
            const interactable = e.target.closest('a, button, .pill, .filter-btn, .category-folder-card, .modal-close-btn, .modal-project-card, .placeholder-add-card, input, select, textarea');
            if (interactable) {
                cursorDot.classList.add('hover-active');
            } else {
                cursorDot.classList.remove('hover-active');
            }
        });
    } else {
        if (cursorDot) cursorDot.style.display = 'none';
        document.body.style.cursor = 'auto';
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

    // ── Running Stat Counter Animation ─────────────────────
    const counters = document.querySelectorAll('.stat-counter');
    if (counters.length > 0) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
                    const prefix = counter.getAttribute('data-prefix') || '';
                    const suffix = counter.getAttribute('data-suffix') || '';
                    const duration = 2000; // 2 seconds counting animation
                    const startTime = performance.now();

                    const animateCounter = (currentTime) => {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        // Smooth cubic deceleration easing
                        const easeOut = 1 - Math.pow(1 - progress, 3);
                        const currentVal = Math.floor(easeOut * target);

                        counter.textContent = prefix + currentVal + suffix;

                        if (progress < 1) {
                            requestAnimationFrame(animateCounter);
                        } else {
                            counter.textContent = prefix + target + suffix;
                        }
                    };

                    requestAnimationFrame(animateCounter);
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.15 });

        counters.forEach(counter => counterObserver.observe(counter));
    }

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

    // ── Category Folder Modals (work.html) ────────────────
    const folderCards = document.querySelectorAll('.category-folder-card[data-open-modal]');
    const closeBtns = document.querySelectorAll('[data-close-modal]');
    const modals = document.querySelectorAll('.category-modal');

    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    folderCards.forEach(card => {
        card.addEventListener('click', () => {
            const modalId = card.getAttribute('data-open-modal');
            openModal(modalId);
        });
    });

    closeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const modal = btn.closest('.category-modal');
            closeModal(modal);
        });
    });

    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-backdrop') || e.target.classList.contains('category-modal')) {
                closeModal(modal);
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.category-modal.active');
            if (activeModal) closeModal(activeModal);
        }
    });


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

