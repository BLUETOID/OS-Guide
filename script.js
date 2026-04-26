// OS Study Guide - JavaScript

// Register service worker so the study guide can open offline after first load.
const canUseServiceWorker =
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');

if (canUseServiceWorker) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch((error) => {
            console.error('Service worker registration failed:', error);
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    // Highlight current section in sidebar
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0
    };

    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.sidebar a');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + entry.target.id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        observer.observe(section);
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add copy button to code blocks
    document.querySelectorAll('pre').forEach(pre => {
        const copyBtn = document.createElement('button');
        copyBtn.textContent = 'Copy';
        copyBtn.className = 'copy-btn';
        copyBtn.style.cssText = `
            position: absolute;
            top: 8px;
            right: 8px;
            padding: 4px 8px;
            background: #4a5568;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
            opacity: 0;
            transition: opacity 0.2s;
        `;

        pre.style.position = 'relative';
        pre.appendChild(copyBtn);

        pre.addEventListener('mouseenter', () => copyBtn.style.opacity = '1');
        pre.addEventListener('mouseleave', () => copyBtn.style.opacity = '0');

        copyBtn.addEventListener('click', () => {
            const code = pre.querySelector('code') || pre;
            navigator.clipboard.writeText(code.textContent).then(() => {
                copyBtn.textContent = 'Copied!';
                setTimeout(() => copyBtn.textContent = 'Copy', 2000);
            });
        });
    });

    // Toggle mobile sidebar
    const header = document.querySelector('header');
    if (header && window.innerWidth <= 1024) {
        const menuBtn = document.createElement('button');
        menuBtn.innerHTML = '&#9776;';
        menuBtn.className = 'menu-toggle';
        menuBtn.style.cssText = `
            background: transparent;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            display: none;
        `;

        if (window.innerWidth <= 1024) {
            menuBtn.style.display = 'block';
        }

        header.querySelector('.header-container').prepend(menuBtn);

        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            menuBtn.addEventListener('click', () => {
                sidebar.style.display = sidebar.style.display === 'block' ? 'none' : 'block';
                sidebar.style.position = 'fixed';
                sidebar.style.left = '0';
                sidebar.style.top = '60px';
                sidebar.style.zIndex = '99';
                sidebar.style.width = '280px';
                sidebar.style.height = 'calc(100vh - 60px)';
            });
        }
    }
});

// Print-friendly version
function printUnit() {
    window.print();
}
