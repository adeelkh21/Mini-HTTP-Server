// Modern Interactive Features for HTTP Server UI

// =============================================
// THEME TOGGLE
// =============================================
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

if (themeToggle) {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
        themeToggle.querySelector('.theme-icon').textContent = '☀️';
    }

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-theme');
        const isLight = body.classList.contains('light-theme');
        themeToggle.querySelector('.theme-icon').textContent = isLight ? '☀️' : '🌙';
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
}

// =============================================
// ANIMATED PARTICLES
// =============================================
function createParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: currentColor;
            border-radius: 50%;
            opacity: 0.3;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: particleFloat ${5 + Math.random() * 10}s infinite ease-in-out;
            animation-delay: ${Math.random() * 5}s;
        `;
        container.appendChild(particle);
    }
}

// Create particles on load
window.addEventListener('load', createParticles);

// =============================================
// ANIMATED COUNTERS
// =============================================
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// Intersection Observer for counters
const observeCounters = () => {
    const counters = document.querySelectorAll('[data-count]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                animateCounter(entry.target);
                entry.target.classList.add('counted');
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
};

window.addEventListener('load', observeCounters);

// =============================================
// SMOOTH SCROLL TO SECTIONS
// =============================================
window.scrollToSection = function(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

// =============================================
// ACCORDION FUNCTIONALITY
// =============================================
window.toggleAccordion = function(button) {
    const accordionItem = button.closest('.accordion-item');
    const allItems = document.querySelectorAll('.accordion-item');
    
    // Close all other accordions
    allItems.forEach(item => {
        if (item !== accordionItem) {
            item.classList.remove('active');
        }
    });
    
    // Toggle current accordion
    accordionItem.classList.toggle('active');
};

// =============================================
// COPY CODE TO CLIPBOARD
// =============================================
window.copyCode = function(button) {
    const codeBlock = button.closest('.code-block');
    const code = codeBlock.querySelector('code').textContent;
    
    navigator.clipboard.writeText(code).then(() => {
        const originalText = button.textContent;
        button.textContent = '✓';
        button.style.background = 'var(--success)';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
};

// =============================================
// FADE IN ON SCROLL ANIMATION
// =============================================
function observeFadeElements() {
    const fadeElements = document.querySelectorAll('.glass-card, .concept-card, .team-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.animation = `fadeInUp 0.6s ease forwards`;
                    entry.target.style.opacity = '1';
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    fadeElements.forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
}

window.addEventListener('load', observeFadeElements);

// =============================================
// ACTIVE NAV LINK ON SCROLL
// =============================================
function highlightActiveSection() {
    const sections = document.querySelectorAll('.section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current) && current !== '') {
                link.classList.add('active');
            }
        });
    });
}

// Only run on pages with sections
if (document.querySelector('.section[id]')) {
    window.addEventListener('load', highlightActiveSection);
}

// =============================================
// PARALLAX EFFECT FOR ORBS
// =============================================
function initParallax() {
    const orbs = document.querySelectorAll('.orb');
    
    window.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        orbs.forEach((orb, index) => {
            const speed = (index + 1) * 0.02;
            const x = (clientX - centerX) * speed;
            const y = (clientY - centerY) * speed;
            
            orb.style.transform = `translate(${x}px, ${y}px)`;
        });
    });
}

window.addEventListener('load', initParallax);

// =============================================
// TYPING EFFECT FOR HERO TITLE
// =============================================
function initTypingEffect() {
    const cursor = document.querySelector('.typing-cursor');
    if (!cursor) return;

    // The typing cursor animation is handled by CSS
    // This just ensures it's visible
    cursor.style.opacity = '1';
}

window.addEventListener('load', initTypingEffect);

// =============================================
// PREVENT FLASH OF UNSTYLED CONTENT
// =============================================
window.addEventListener('DOMContentLoaded', () => {
    document.body.style.visibility = 'visible';
});

// =============================================
// SMOOTH SCROLL FOR ALL ANCHOR LINKS
// =============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
});

// =============================================
// PERFORMANCE: Reduce animations on low-end devices
// =============================================
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.setProperty('--transition-fast', '0s');
    document.documentElement.style.setProperty('--transition-normal', '0s');
    document.documentElement.style.setProperty('--transition-slow', '0s');
}

// =============================================
// CONSOLE MESSAGE
// =============================================
console.log('%c🚀 Mini HTTP Server', 'font-size: 24px; font-weight: bold; color: #6366f1;');
console.log('%cBuilt with ❤️ by Muhammad Adeel', 'font-size: 14px; color: #8b5cf6;');
console.log('%cServer Status: Online ✓', 'font-size: 12px; color: #10b981;');

// =============================================
// LIVE SERVER LOGS
// =============================================
let autoRefreshInterval = null;
let isAutoRefreshEnabled = true;

async function fetchLogs() {
    try {
        const response = await fetch('/api/logs');
        const data = await response.json();
        
        if (data.success && data.logs) {
            displayLogs(data.logs);
        }
    } catch (error) {
        console.error('Failed to fetch logs:', error);
        showLogsError();
    }
}

function displayLogs(logs) {
    const container = document.getElementById('logsContainer');
    if (!container) return;
    
    if (logs.length === 0) {
        container.innerHTML = `
            <div class="logs-empty">
                <div class="logs-empty-icon">📭</div>
                <p>No logs yet. Start making requests to see activity!</p>
            </div>
        `;
        return;
    }
    
    // Reverse to show newest first
    const reversedLogs = [...logs].reverse();
    
    container.innerHTML = reversedLogs.map(log => {
        const logClass = getLogClass(log.message);
        return `
            <div class="log-entry ${logClass}">
                <span class="log-timestamp">${log.timestamp}</span>
                <span class="log-message">${escapeHtml(log.message)}</span>
            </div>
        `;
    }).join('');
    
    // Auto-scroll to top for newest logs
    container.scrollTop = 0;
}

function getLogClass(message) {
    const msgLower = message.toLowerCase();
    if (msgLower.includes('error') || msgLower.includes('failed')) {
        return 'log-error';
    }
    if (msgLower.includes('started') || msgLower.includes('success')) {
        return 'log-success';
    }
    return '';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showLogsError() {
    const container = document.getElementById('logsContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="logs-empty">
            <div class="logs-empty-icon">⚠️</div>
            <p>Failed to fetch logs. Make sure the server is running.</p>
            <button class="btn btn-primary" onclick="refreshLogs()" style="margin-top: 15px;">
                <span>Retry</span>
            </button>
        </div>
    `;
}

function refreshLogs() {
    const container = document.getElementById('logsContainer');
    if (container) {
        container.innerHTML = `
            <div class="logs-loading">
                <div class="spinner"></div>
                <p>Refreshing logs...</p>
            </div>
        `;
    }
    fetchLogs();
}

function clearLogsDisplay() {
    const container = document.getElementById('logsContainer');
    if (container) {
        container.innerHTML = `
            <div class="logs-empty">
                <div class="logs-empty-icon">🧹</div>
                <p>Display cleared. Logs are still being recorded on the server.</p>
            </div>
        `;
        setTimeout(refreshLogs, 1500);
    }
}

function toggleAutoRefresh() {
    isAutoRefreshEnabled = !isAutoRefreshEnabled;
    const btn = document.getElementById('autoRefreshBtn');
    
    if (isAutoRefreshEnabled) {
        btn.querySelector('span').textContent = '⏸️';
        btn.title = 'Pause Auto-Refresh';
        startAutoRefresh();
    } else {
        btn.querySelector('span').textContent = '▶️';
        btn.title = 'Resume Auto-Refresh';
        stopAutoRefresh();
    }
}

function startAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }
    autoRefreshInterval = setInterval(fetchLogs, 3000); // Refresh every 3 seconds
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// Initialize logs on page load
window.addEventListener('load', () => {
    if (document.getElementById('logsContainer')) {
        fetchLogs();
        startAutoRefresh();
    }
});
