// Initialize Lucide Icons
lucide.createIcons();

// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
const menuIcon = document.getElementById('menu-icon');
const closeIcon = document.getElementById('close-icon');

mobileMenuToggle.addEventListener('click', () => {
    const isOpen = !mobileNav.classList.contains('hidden');
    
    if (isOpen) {
        mobileNav.classList.add('hidden');
        menuIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    } else {
        mobileNav.classList.remove('hidden');
        menuIcon.classList.add('hidden');
        closeIcon.classList.remove('hidden');
        mobileMenuToggle.setAttribute('aria-expanded', 'true');
    }
});

// Close mobile menu when clicking a link
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileNav.classList.add('hidden');
        menuIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    });
});

// Close mobile menu on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileNav.classList.contains('hidden')) {
        mobileNav.classList.add('hidden');
        menuIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    }
});


// Timeline Scroll Animation
const timelineContainer = document.getElementById('timeline-container');
const timelineFill = document.getElementById('timeline-fill');
const timelineItems = document.querySelectorAll('.timeline-item');

if (timelineContainer && timelineFill) {
    window.addEventListener('scroll', () => {
        const containerRect = timelineContainer.getBoundingClientRect();
        const containerTop = containerRect.top;
        const containerHeight = containerRect.height;
        const windowHeight = window.innerHeight;

        // Start filling when the top of the container is at the middle of the screen
        let scrollPercentage = 0;
        const startPoint = windowHeight / 2;
        
        if (containerTop < startPoint) {
            const scrolledPastStart = startPoint - containerTop;
            scrollPercentage = (scrolledPastStart / containerHeight) * 100;
        }

        // Clamp between 0 and 100
        scrollPercentage = Math.max(0, Math.min(100, scrollPercentage));
        timelineFill.style.height = `${scrollPercentage}%`;
    });
}

// Intersection Observer for Timeline Items
const timelineObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-10');
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.2,
    rootMargin: '0px 0px -100px 0px'
});

timelineItems.forEach(item => {
    timelineObserver.observe(item);
});

// Contact Form Interactive Handling & Email Delivery (Web3Forms)
const WEB3FORMS_ACCESS_KEY = 'becd8d20-70ef-41cc-85e8-80edb750521e';
const serviceOptionBtns = document.querySelectorAll('.service-option-btn');
const selectedServiceInput = document.getElementById('selected-service-input');
const contactForm = document.getElementById('contact-form');
const contactSuccess = document.getElementById('contact-success');
const contactSuccessText = document.getElementById('contact-success-text');
const contactResetBtn = document.getElementById('contact-reset-btn');
const contactError = document.getElementById('contact-error');
const contactSubmitBtn = document.getElementById('contact-submit-btn');

const setActiveServicePill = (targetBtn) => {
    if (!targetBtn || !selectedServiceInput) return;
    serviceOptionBtns.forEach(b => {
        b.classList.remove('bg-white', 'text-black', 'border-white');
        b.classList.add('bg-[#111827]', 'text-white/80', 'border-white/10');
        b.setAttribute('aria-checked', 'false');
    });
    targetBtn.classList.add('bg-white', 'text-black', 'border-white');
    targetBtn.classList.remove('bg-[#111827]', 'text-white/80', 'border-white/10');
    targetBtn.setAttribute('aria-checked', 'true');
    selectedServiceInput.value = targetBtn.getAttribute('data-service') || 'Websites';
};

if (serviceOptionBtns.length && selectedServiceInput) {
    serviceOptionBtns.forEach(btn => {
        btn.addEventListener('click', () => setActiveServicePill(btn));
    });
}

if (contactForm && contactSuccess) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const firstName = document.getElementById('contact-first-name')?.value.trim() || '';
        const lastName = document.getElementById('contact-last-name')?.value.trim() || '';
        const emailVal = document.getElementById('contact-email')?.value.trim() || '';
        const countryCode = document.getElementById('contact-country-code')?.value || '';
        const mobileVal = document.getElementById('contact-mobile')?.value.trim() || '';
        const serviceVal = selectedServiceInput?.value || 'Websites';
        const budgetEl = document.getElementById('contact-budget');
        const timelineEl = document.getElementById('contact-timeline');
        const messageVal = document.getElementById('contact-message')?.value.trim() || '';
        const botcheckVal = contactForm.querySelector('input[name="botcheck"]')?.checked || false;

        if (botcheckVal) return;

        if (contactError) {
            contactError.classList.add('hidden');
            contactError.textContent = '';
        }

        const originalBtnHTML = contactSubmitBtn ? contactSubmitBtn.innerHTML : '';
        if (contactSubmitBtn) {
            contactSubmitBtn.disabled = true;
            contactSubmitBtn.innerHTML = '<span>Sending...</span>';
        }

        const payload = {
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `New KD Inquiry: ${firstName} ${lastName} (${serviceVal})`,
            from_name: 'Kalambe Devs Website',
            replyto: emailVal,
            Service: serviceVal,
            'Client Name': `${firstName} ${lastName}`.trim(),
            Email: emailVal,
            Phone: `${countryCode} ${mobileVal}`.trim(),
            ...(budgetEl ? { 'Expected Budget': budgetEl.value } : {}),
            ...(timelineEl ? { 'Target Timeline': timelineEl.value } : {}),
            'Project Brief': messageVal
        };

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Unable to send message right now.');
            }

            if (contactSuccessText) {
                contactSuccessText.textContent = `Thank you${firstName ? ', ' + firstName : ''}! We've received your project details and will follow up at ${emailVal} within 24 hours.`;
            }
            contactForm.classList.add('hidden');
            contactSuccess.classList.remove('hidden');
            contactSuccess.classList.add('flex');
            if (window.lucide) {
                window.lucide.createIcons();
            }
        } catch (err) {
            if (contactError) {
                contactError.textContent = 'Could not send right now. Please email us directly at kalambedevs@gmail.com.';
                contactError.classList.remove('hidden');
            }
        } finally {
            if (contactSubmitBtn) {
                contactSubmitBtn.disabled = false;
                contactSubmitBtn.innerHTML = originalBtnHTML;
                if (window.lucide) {
                    window.lucide.createIcons();
                }
            }
        }
    });
}

if (contactResetBtn && contactForm && contactSuccess) {
    contactResetBtn.addEventListener('click', () => {
        contactForm.reset();
        if (serviceOptionBtns.length) {
            setActiveServicePill(serviceOptionBtns[0]);
        }
        if (contactError) {
            contactError.classList.add('hidden');
        }
        contactForm.classList.remove('hidden');
        contactSuccess.classList.add('hidden');
        contactSuccess.classList.remove('flex');
    });
}

// FAQ Accordion
const faqCards = document.querySelectorAll('.faq-card');
if (faqCards.length > 0) {
    faqCards.forEach(card => {
        const trigger = card.querySelector('.faq-trigger');
        const answer = card.querySelector('.faq-answer');
        const icon = card.querySelector('.faq-icon');
        const iconWrapper = card.querySelector('.faq-icon-wrapper');
        const numberBadge = card.querySelector('.faq-number');

        if (trigger && answer) {
            trigger.addEventListener('click', () => {
                const isOpen = !answer.classList.contains('hidden');

                // Close all cards
                faqCards.forEach(c => {
                    const cAnswer = c.querySelector('.faq-answer');
                    const cTrigger = c.querySelector('.faq-trigger');
                    const cIcon = c.querySelector('.faq-icon');
                    const cIconWrapper = c.querySelector('.faq-icon-wrapper');
                    const cNumberBadge = c.querySelector('.faq-number');

                    if (cAnswer) cAnswer.classList.add('hidden');
                    if (cTrigger) cTrigger.setAttribute('aria-expanded', 'false');
                    if (cIcon) cIcon.style.transform = 'rotate(0deg)';
                    if (cIconWrapper) {
                        cIconWrapper.classList.remove('bg-[#22D3EE]', 'text-black', 'border-[#22D3EE]');
                        cIconWrapper.classList.add('bg-white/5', 'text-[#79EDFF]', 'border-white/10');
                    }
                    if (cNumberBadge) {
                        cNumberBadge.classList.remove('bg-[#22D3EE]/10', 'border-[#22D3EE]/30');
                        cNumberBadge.classList.add('bg-white/5', 'border-white/10');
                    }
                    c.classList.remove('border-[#22D3EE]/40', 'shadow-[0_10px_30px_rgba(34,211,238,0.06)]');
                    c.classList.add('border-white/10');
                });

                // Toggle clicked card
                if (!isOpen) {
                    answer.classList.remove('hidden');
                    trigger.setAttribute('aria-expanded', 'true');
                    if (icon) icon.style.transform = 'rotate(45deg)';
                    if (iconWrapper) {
                        iconWrapper.classList.remove('bg-white/5', 'text-[#79EDFF]', 'border-white/10');
                        iconWrapper.classList.add('bg-[#22D3EE]', 'text-black', 'border-[#22D3EE]');
                    }
                    if (numberBadge) {
                        numberBadge.classList.remove('bg-white/5', 'border-white/10');
                        numberBadge.classList.add('bg-[#22D3EE]/10', 'border-[#22D3EE]/30');
                    }
                    card.classList.remove('border-white/10');
                    card.classList.add('border-[#22D3EE]/40', 'shadow-[0_10px_30px_rgba(34,211,238,0.06)]');
                }
            });
        }
    });
}
