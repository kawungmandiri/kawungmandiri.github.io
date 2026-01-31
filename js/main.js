// ========================================
// Navigation & Menu
// ========================================
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelectorAll('.nav__link');

// Toggle mobile menu
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('show');
        const icon = navToggle.querySelector('i');
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
    });
}

// Close menu when clicking nav link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('show');
        const icon = navToggle.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    });
});

// Active link on scroll
function activeLinkOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const link = document.querySelector(`.nav__link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            link?.classList.add('active');
        } else {
            link?.classList.remove('active');
        }
    });
}

window.addEventListener('scroll', activeLinkOnScroll);

// ========================================
// Scroll to Top Button
// ========================================
const scrollTop = document.getElementById('scroll-top');

function showScrollTop() {
    if (window.scrollY >= 400) {
        scrollTop.classList.add('show');
    } else {
        scrollTop.classList.remove('show');
    }
}

window.addEventListener('scroll', showScrollTop);

scrollTop?.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// ========================================
// Fetch and Display Harvest Data
// ========================================
async function loadHarvestData() {
    try {
        const response = await fetch('/api/harvest-data');
        const result = await response.json();

        if (result.success && result.data) {
            displayHarvestData(result.data);
        }
    } catch (error) {
        console.error('Error loading harvest data:', error);
        document.getElementById('harvest-data').innerHTML = `
            <tr>
                <td colspan="5" class="loading" style="color: #dc2626;">
                    <i class="fas fa-exclamation-circle"></i> 
                    Gagal memuat data panen
                </td>
            </tr>
        `;
    }
}

function displayHarvestData(data) {
    const tbody = document.getElementById('harvest-data');

    if (!data || data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="loading">
                    <i class="fas fa-info-circle"></i> 
                    Belum ada data panen
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = data.map(item => {
        const statusClass = item.status.includes('Selesai') ? 'status-complete' : 'status-ongoing';

        return `
            <tr>
                <td>
                    <strong style="color: var(--color-primary);">
                        <i class="fas fa-seedling" style="color: var(--color-accent); margin-right: 0.5rem;"></i>
                        ${item.crop}
                    </strong>
                </td>
                <td><strong>${item.quantity}</strong></td>
                <td>${item.period}</td>
                <td>
                    <span class="status-badge ${statusClass}">
                        ${item.status}
                    </span>
                </td>
                <td>
                    <i class="fas fa-map-marker-alt" style="color: var(--color-accent); margin-right: 0.5rem;"></i>
                    ${item.location}
                </td>
            </tr>
        `;
    }).join('');
}

// ========================================
// Fetch and Display Products
// ========================================
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const result = await response.json();

        if (result.success && result.data) {
            displayProducts(result.data);
        }
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('products-grid').innerHTML = `
            <div class="loading-state" style="grid-column: 1 / -1;">
                <i class="fas fa-exclamation-circle" style="color: #dc2626;"></i>
                <p style="color: #dc2626;">Gagal memuat produk</p>
            </div>
        `;
    }
}

function displayProducts(products) {
    const grid = document.getElementById('products-grid');

    if (!products || products.length === 0) {
        grid.innerHTML = `
            <div class="loading-state" style="grid-column: 1 / -1;">
                <i class="fas fa-info-circle"></i>
                <p>Belum ada produk tersedia</p>
            </div>
        `;
        return;
    }

    // Icon mapping for product categories
    const iconMap = {
        'Padi': 'fa-wheat-awn',
        'Jagung': 'fa-corn',
        'Sayuran': 'fa-carrot',
        'Pupuk': 'fa-flask',
        'Bibit': 'fa-seedling'
    };

    grid.innerHTML = products.map(product => {
        const icon = iconMap[product.category] || 'fa-box';

        return `
            <div class="product-card" data-aos="fade-up">
                <div class="product-card__image">
                    <i class="fas ${icon}"></i>
                    <span class="product-card__badge">${product.stock}</span>
                </div>
                <div class="product-card__content">
                    <p class="product-card__category">${product.category}</p>
                    <h3 class="product-card__name">${product.name}</h3>
                    <p class="product-card__description">${product.description}</p>
                    <div class="product-card__footer">
                        <span class="product-card__price">${product.price}</span>
                        <button class="product-card__btn" onclick="orderProduct('${product.name}')">
                            <i class="fas fa-cart-plus"></i> Pesan
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function orderProduct(productName) {
    // Simple alert for demo - you can integrate with WhatsApp or form
    alert(`Fitur pemesanan untuk "${productName}" akan segera tersedia!\n\nHubungi kami melalui WhatsApp: +62 812-3456-7890`);
}

// ========================================
// Fetch and Display Education Content
// ========================================
async function loadEducation() {
    try {
        const response = await fetch('/api/education');
        const result = await response.json();

        if (result.success && result.data) {
            displayEducation(result.data);
        }
    } catch (error) {
        console.error('Error loading education content:', error);
        document.getElementById('education-grid').innerHTML = `
            <div class="loading-state" style="grid-column: 1 / -1;">
                <i class="fas fa-exclamation-circle" style="color: #dc2626;"></i>
                <p style="color: #dc2626;">Gagal memuat konten edukasi</p>
            </div>
        `;
    }
}

function displayEducation(content) {
    const grid = document.getElementById('education-grid');

    if (!content || content.length === 0) {
        grid.innerHTML = `
            <div class="loading-state" style="grid-column: 1 / -1;">
                <i class="fas fa-info-circle"></i>
                <p>Belum ada konten edukasi</p>
            </div>
        `;
        return;
    }

    // Icon mapping for education categories
    const iconMap = {
        'Panduan': 'fa-book-open',
        'Tips': 'fa-lightbulb',
        'Inovasi': 'fa-rocket'
    };

    grid.innerHTML = content.map(item => {
        const icon = iconMap[item.category] || 'fa-book';

        return `
            <div class="education-card" data-aos="fade-up">
                <div class="education-card__header">
                    <div class="education-card__icon">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div>
                        <p class="education-card__category">${item.category}</p>
                        <h3 class="education-card__title">${item.title}</h3>
                    </div>
                </div>
                <p class="education-card__summary">${item.summary}</p>
                <div class="education-card__footer">
                    <span class="education-card__read-time">
                        <i class="fas fa-clock"></i>
                        ${item.readTime}
                    </span>
                    <a href="#" class="education-card__link" onclick="readArticle('${item.title}'); return false;">
                        Baca Selengkapnya →
                    </a>
                </div>
            </div>
        `;
    }).join('');
}

function readArticle(title) {
    alert(`Artikel "${title}" akan dibuka.\n\nFitur lengkap artikel sedang dalam pengembangan.`);
}

// ========================================
// Contact Form
// ========================================
const contactForm = document.getElementById('contact-form');

contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    // Get form data
    const formData = new FormData(contactForm);

    // Simple success message - you can integrate with backend
    alert('Terima kasih! Pesan Anda telah dikirim.\n\nTim kami akan segera menghubungi Anda.');

    // Reset form
    contactForm.reset();
});

// Newsletter form
const newsletterForm = document.querySelector('.newsletter-form');

newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = newsletterForm.querySelector('input[type="email"]').value;

    if (email) {
        alert(`Terima kasih! Email ${email} telah terdaftar untuk newsletter kami.`);
        newsletterForm.reset();
    }
});

// ========================================
// Scroll Animations (Simple AOS alternative)
// ========================================
function initScrollAnimations() {
    const elements = document.querySelectorAll('[data-aos]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
}

// ========================================
// Initialize Everything on Page Load
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌾 Kawung Mandiri Agriculture Website Loaded');

    // Load all data
    loadHarvestData();
    loadProducts();
    loadEducation();

    // Initialize animations
    initScrollAnimations();

    // Show initial active section
    activeLinkOnScroll();
});

// ========================================
// Header Shadow on Scroll
// ========================================
const header = document.getElementById('header');

function headerShadow() {
    if (window.scrollY >= 50) {
        header.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
    }
}

window.addEventListener('scroll', headerShadow);
