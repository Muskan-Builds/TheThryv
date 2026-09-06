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

    // ── Running Stat Counter Animation (Re-triggers on Viewport Re-entry) ──
    const counters = document.querySelectorAll('.stat-counter');
    if (counters.length > 0) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
                const prefix = counter.getAttribute('data-prefix') || '';
                const suffix = counter.getAttribute('data-suffix') || '';

                if (entry.isIntersecting) {
                    if (counter.animFrameId) {
                        cancelAnimationFrame(counter.animFrameId);
                    }

                    const duration = 2000; // 2 seconds counting animation
                    const startTime = performance.now();

                    const animateCounter = (currentTime) => {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const easeOut = 1 - Math.pow(1 - progress, 3);
                        const currentVal = Math.floor(easeOut * target);

                        counter.textContent = prefix + currentVal + suffix;

                        if (progress < 1) {
                            counter.animFrameId = requestAnimationFrame(animateCounter);
                        } else {
                            counter.textContent = prefix + target + suffix;
                        }
                    };

                    counter.animFrameId = requestAnimationFrame(animateCounter);
                } else {
                    // Reset counter when out of view so it restarts when entering screen again
                    if (counter.animFrameId) {
                        cancelAnimationFrame(counter.animFrameId);
                    }
                    counter.textContent = prefix + '0' + suffix;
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

    // Form Submission Handler (Sends email to thethryvmedia@gmail.com)
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('submit-btn') || form.querySelector('button[type="submit"]');
            const statusMsg = document.getElementById('form-status-msg');
            const originalText = btn ? btn.innerText : 'SEND MESSAGE ✉️';
            
            if (btn) {
                btn.disabled = true;
                btn.innerText = 'SENDING...';
            }
            if (statusMsg) {
                statusMsg.style.display = 'none';
            }

            const formData = new FormData(form);
            const name = formData.get('name') || '';
            const email = formData.get('email') || '';
            const phone = formData.get('phone') || '';
            const service = formData.get('service') || '';
            const message = formData.get('message') || '';

            try {
                const response = await fetch('https://formsubmit.co/ajax/thethryvmedia@gmail.com', {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    if (btn) {
                        btn.innerText = 'MESSAGE SENT! ✓';
                        btn.style.backgroundColor = '#10B981';
                    }
                    if (statusMsg) {
                        statusMsg.style.display = 'block';
                        statusMsg.style.backgroundColor = 'rgba(16, 185, 129, 0.15)';
                        statusMsg.style.color = '#10B981';
                        statusMsg.style.border = '1px solid rgba(16, 185, 129, 0.3)';
                        statusMsg.innerHTML = 'Thank you! Your query has been sent to <strong>thethryvmedia@gmail.com</strong>. We will get back to you shortly.';
                    }
                    form.reset();
                } else {
                    throw new Error('FormSubmit endpoint error');
                }
            } catch (err) {
                console.warn('FormSubmit AJAX error, opening mailto/gmail fallback:', err);
                
                const mailtoSubject = encodeURIComponent(`New Project Query from ${name}`);
                const mailtoBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nService Interested In: ${service}\n\nProject Details:\n${message}`);
                
                const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=thethryvmedia@gmail.com&su=${mailtoSubject}&body=${mailtoBody}`;
                const mailtoUrl = `mailto:thethryvmedia@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;

                // Open Gmail Compose in new tab, or fallback to standard mailto
                const newWin = window.open(gmailUrl, '_blank');
                if (!newWin || newWin.closed || typeof newWin.closed === 'undefined') {
                    window.location.href = mailtoUrl;
                }

                if (btn) {
                    btn.innerText = 'MESSAGE SENT! ✓';
                    btn.style.backgroundColor = '#10B981';
                }
                if (statusMsg) {
                    statusMsg.style.display = 'block';
                    statusMsg.style.backgroundColor = 'rgba(16, 185, 129, 0.15)';
                    statusMsg.style.color = '#10B981';
                    statusMsg.style.border = '1px solid rgba(16, 185, 129, 0.3)';
                    statusMsg.innerHTML = 'Your query has been opened in Gmail for <strong>thethryvmedia@gmail.com</strong>.';
                }
                form.reset();
            } finally {
                setTimeout(() => {
                    if (btn) {
                        btn.disabled = false;
                        btn.innerText = originalText;
                        btn.style.backgroundColor = '';
                    }
                }, 4000);
            }
        });
    }

    // ── Global Smart Email Link Handler (Opens Gmail Web & Mailto) ─────
    document.addEventListener('click', (e) => {
        const mailLink = e.target.closest('a[href^="mailto:"]');
        if (mailLink) {
            e.preventDefault();
            const href = mailLink.getAttribute('href');
            const email = href.replace('mailto:', '').split('?')[0];
            const searchParams = href.includes('?') ? href.substring(href.indexOf('?') + 1) : '';
            
            // Direct Gmail Web Compose URL
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}${searchParams ? '&' + searchParams : ''}`;
            
            // Try opening Gmail Web Compose in a new tab
            const newWindow = window.open(gmailUrl, '_blank');
            
            // If popup blocked or on mobile without browser popups, trigger native mailto
            if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
                window.location.href = href;
            }
        }
    });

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

    // ── Floating WhatsApp Widget Toggle & Automated Form ────
    const whatsappToggle = document.getElementById('whatsapp-toggle');
    const whatsappPopup = document.getElementById('whatsapp-popup');
    const whatsappClose = document.getElementById('whatsapp-close');

    if (whatsappToggle && whatsappPopup) {
        whatsappToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            whatsappPopup.classList.toggle('active');
        });

        if (whatsappClose) {
            whatsappClose.addEventListener('click', (e) => {
                e.stopPropagation();
                whatsappPopup.classList.remove('active');
            });
        }

        document.addEventListener('click', (e) => {
            if (!whatsappPopup.contains(e.target) && !whatsappToggle.contains(e.target)) {
                whatsappPopup.classList.remove('active');
            }
        });

        // Tab Switching Logic
        const tabBtns = whatsappPopup.querySelectorAll('.wa-tab-btn');
        const tabContents = whatsappPopup.querySelectorAll('.wa-tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const targetId = btn.getAttribute('data-tab');

                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                btn.classList.add('active');
                const targetContent = whatsappPopup.querySelector(`#${targetId}`);
                if (targetContent) targetContent.classList.add('active');
            });
        });

        // Automated Form Submission Logic
        const submitBtn = whatsappPopup.querySelector('.wa-submit-btn');
        if (submitBtn) {
            submitBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const nameInput = whatsappPopup.querySelector('.wa-input-name');
                const serviceSelect = whatsappPopup.querySelector('.wa-select-service');
                const phoneSelect = whatsappPopup.querySelector('.wa-select-phone');
                const msgInput = whatsappPopup.querySelector('.wa-input-msg');

                const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Client';
                const service = serviceSelect ? serviceSelect.value : 'Web Development';
                const phone = phoneSelect ? phoneSelect.value : '917985591914';
                const details = msgInput && msgInput.value.trim() ? msgInput.value.trim() : 'Looking forward to building or upgrading our website.';

                const text = `Hi Thryv Media! 👋 I have a project inquiry:\n\n👤 *Name:* ${name}\n💼 *Service:* ${service}\n📝 *Details:* ${details}\n\nPlease get in touch with me!`;
                
                const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
                window.open(waUrl, '_blank');
            });
        }
    }

    // Main Contact Page - Send via WhatsApp Button Handler
    const contactWaBtn = document.getElementById('contact-wa-btn');
    if (contactWaBtn) {
        contactWaBtn.addEventListener('click', (e) => {
            e.preventDefault();

            const name = document.getElementById('name') ? document.getElementById('name').value.trim() : '';
            const email = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
            const phone = document.getElementById('phone') ? document.getElementById('phone').value.trim() : '';
            const service = document.getElementById('service') ? document.getElementById('service').value : '';
            const message = document.getElementById('message') ? document.getElementById('message').value.trim() : '';

            const clientName = name || 'Client';
            const clientEmail = email ? ` (Email: ${email})` : '';
            const clientPhone = phone ? `\n📞 *Phone:* ${phone}` : '';
            const clientService = service || 'Website / Web App Project';
            const clientMsg = message || 'Interested in discussing a project with Thryv Media.';

            const text = `Hi Thryv Media! 👋 I have a project inquiry via your website:\n\n👤 *Name:* ${clientName}${clientEmail}${clientPhone}\n💼 *Service Needed:* ${clientService}\n📝 *Project Brief:* ${clientMsg}\n\nPlease get back to me on WhatsApp or Phone!`;

            const waUrl = `https://wa.me/917985591914?text=${encodeURIComponent(text)}`;
            window.open(waUrl, '_blank');
        });
    }

    // ── Animated Rotating Green React Symbols for Dark Background Sections ──
    function initReactParticles() {
        const darkSections = document.querySelectorAll('.dark-section, .page-hero, .cs-cards-section, .cs-tech-section, footer');
        if (darkSections.length === 0) return;

        darkSections.forEach(section => {
            // Exclude cs-impact-section as requested
            if (section.classList.contains('cs-impact-section')) return;
            if (section.querySelector('.react-canvas-bg')) return;

            const style = window.getComputedStyle(section);
            if (style.position === 'static') {
                section.style.position = 'relative';
            }
            if (style.overflow !== 'hidden') {
                section.style.overflow = 'hidden';
            }

            Array.from(section.children).forEach(child => {
                const childStyle = window.getComputedStyle(child);
                if (childStyle.position === 'static') {
                    child.style.position = 'relative';
                }
                const currentZ = parseInt(window.getComputedStyle(child).zIndex, 10);
                if (isNaN(currentZ) || currentZ <= 1) {
                    child.style.zIndex = '2';
                }
            });

            const canvas = document.createElement('canvas');
            canvas.className = 'react-canvas-bg';
            canvas.style.position = 'absolute';
            canvas.style.top = '0';
            canvas.style.left = '0';
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            canvas.style.pointerEvents = 'none';
            canvas.style.zIndex = '1';
            section.prepend(canvas);

            const ctx = canvas.getContext('2d');
            let width = canvas.width = section.offsetWidth;
            let height = canvas.height = section.offsetHeight;

            const resizeObserver = new ResizeObserver(() => {
                width = canvas.width = section.offsetWidth;
                height = canvas.height = section.offsetHeight;
            });
            resizeObserver.observe(section);

            // Sparse count & collision prevention (guarantees NO overlapping symbols)
            const count = Math.max(2, Math.floor((width * height) / 200000));
            const particles = [];
            const maxAttempts = 150;

            for (let i = 0; i < count; i++) {
                let attempts = 0;
                let validPosition = false;
                let particle = null;

                while (!validPosition && attempts < maxAttempts) {
                    attempts++;
                    const radius = Math.random() * 18 + 22; // 22px to 40px radius
                    const padding = radius + 30;

                    // Keep away from screen edges
                    const x = Math.random() * Math.max(10, width - padding * 2) + padding;
                    const y = Math.random() * Math.max(10, height - padding * 2) + padding;

                    // Verify distance against all existing particles in this section
                    let overlaps = false;
                    for (let j = 0; j < particles.length; j++) {
                        const other = particles[j];
                        const dx = x - other.x;
                        const dy = y - other.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        const minDist = radius + other.radius + 100; // Minimum 100px space between symbol boundaries!

                        if (dist < minDist) {
                            overlaps = true;
                            break;
                        }
                    }

                    if (!overlaps) {
                        validPosition = true;
                        particle = {
                            x: x,
                            y: y,
                            radius: radius,
                            angle: Math.random() * Math.PI * 2,
                            vAngle: (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 0.006 + 0.003),
                            baseOpacity: Math.random() * 0.03 + 0.035, // Faint ambient watermark opacity
                            pulseFactor: Math.random() * Math.PI * 2,
                            pulseSpeed: Math.random() * 0.01 + 0.003
                        };
                    }
                }

                if (particle) {
                    particles.push(particle);
                }
            }

            function drawReactSymbol(x, y, radius, angle, opacity) {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(angle);

                // Very faint green stroke & nucleus fill
                ctx.strokeStyle = `rgba(164, 212, 12, ${opacity})`;
                ctx.fillStyle = `rgba(115, 175, 25, ${opacity * 1.2})`;
                ctx.lineWidth = Math.max(1.2, radius * 0.07);

                // Draw 3 rotated orbiting rings
                for (let i = 0; i < 3; i++) {
                    ctx.save();
                    ctx.rotate((i * Math.PI) / 3);
                    ctx.beginPath();
                    ctx.ellipse(0, 0, radius, radius * 0.38, 0, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }

                // Center nucleus dot
                ctx.beginPath();
                ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
            }

            let isVisible = true;
            const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    isVisible = entry.isIntersecting;
                });
            }, { threshold: 0.02 });
            observer.observe(section);

            function loop() {
                if (isVisible && width > 0 && height > 0) {
                    ctx.clearRect(0, 0, width, height);

                    particles.forEach(p => {
                        // Rotate ONLY (no floating / running across screen)
                        p.angle += p.vAngle;
                        p.pulseFactor += p.pulseSpeed;

                        const currentOpacity = p.baseOpacity + Math.sin(p.pulseFactor) * 0.015;
                        drawReactSymbol(p.x, p.y, p.radius, p.angle, Math.max(0.02, currentOpacity));
                    });
                }
                requestAnimationFrame(loop);
            }
            loop();
        });
    }
    initReactParticles();
});

