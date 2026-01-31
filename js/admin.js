// ========================================
// Admin Dashboard JavaScript
// ========================================

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadAllData();
    initializeEventListeners();
});

// ========================================
// Authentication Functions
// ========================================
async function checkAuth() {
    try {
        const response = await fetch('/api/admin/check');
        const data = await response.json();

        if (!data.authenticated) {
            window.location.href = '/admin.html';
            return;
        }

        // Set username in header
        const usernameEl = document.getElementById('admin-username');
        if (usernameEl && data.username) {
            usernameEl.textContent = data.username;
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/admin.html';
    }
}

async function logout() {
    try {
        const response = await fetch('/api/admin/logout', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            window.location.href = '/admin.html';
        }
    } catch (error) {
        console.error('Logout failed:', error);
    }
}

// ========================================
// Event Listeners
// ========================================
function initializeEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Sidebar navigation
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            switchSection(section);
        });
    });

    // Modal form submit
    const modalForm = document.getElementById('modal-form');
    if (modalForm) {
        modalForm.addEventListener('submit', handleFormSubmit);
    }
}

function switchSection(section) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`)?.classList.add('active');

    // Update active content section
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}-section`)?.classList.add('active');
}

// ========================================
// Data Loading Functions
// ========================================
async function loadAllData() {
    await loadHarvestData();
    await loadProducts();
    await loadEducation();
}

async function loadHarvestData() {
    try {
        const response = await fetch('/api/harvest-data');
        const result = await response.json();

        if (result.success) {
            displayHarvestData(result.data);
        }
    } catch (error) {
        console.error('Error loading harvest data:', error);
        document.getElementById('harvest-tbody').innerHTML =
            '<tr><td colspan="7" class="loading">Error loading data</td></tr>';
    }
}

async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const result = await response.json();

        if (result.success) {
            displayProducts(result.data);
        }
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('products-tbody').innerHTML =
            '<tr><td colspan="7" class="loading">Error loading data</td></tr>';
    }
}

async function loadEducation() {
    try {
        const response = await fetch('/api/education');
        const result = await response.json();

        if (result.success) {
            displayEducation(result.data);
        }
    } catch (error) {
        console.error('Error loading education:', error);
        document.getElementById('education-tbody').innerHTML =
            '<tr><td colspan="6" class="loading">Error loading data</td></tr>';
    }
}

// ========================================
// Display Functions
// ========================================
function displayHarvestData(data) {
    const tbody = document.getElementById('harvest-tbody');

    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No data available</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.crop}</td>
            <td>${item.quantity}</td>
            <td>${item.period}</td>
            <td>${item.status}</td>
            <td>${item.location}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editItem('harvest', ${item.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="deleteItem('harvest', ${item.id})">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function displayProducts(data) {
    const tbody = document.getElementById('products-tbody');

    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No data available</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.price}</td>
            <td>${item.stock}</td>
            <td>${item.description}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editItem('products', ${item.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="deleteItem('products', ${item.id})">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function displayEducation(data) {
    const tbody = document.getElementById('education-tbody');

    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No data available</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.title}</td>
            <td>${item.category}</td>
            <td>${item.summary}</td>
            <td>${item.readTime}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editItem('education', ${item.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="deleteItem('education', ${item.id})">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ========================================
// Modal Functions
// ========================================
let currentType = '';
let currentId = null;

function openAddModal(type) {
    currentType = type;
    currentId = null;

    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const formFields = document.getElementById('form-fields');

    modalTitle.textContent = `Tambah ${getTypeLabel(type)}`;

    formFields.innerHTML = getFormFields(type);

    modal.classList.add('show');
}

async function editItem(type, id) {
    currentType = type;
    currentId = id;

    try {
        // Fetch current data
        const response = await fetch(`/api/${type === 'harvest' ? 'harvest-data' : type}`);
        const result = await response.json();

        if (result.success) {
            const item = result.data.find(d => d.id === id);

            if (item) {
                const modal = document.getElementById('modal');
                const modalTitle = document.getElementById('modal-title');
                const formFields = document.getElementById('form-fields');

                modalTitle.textContent = `Edit ${getTypeLabel(type)}`;
                formFields.innerHTML = getFormFields(type, item);

                modal.classList.add('show');
            }
        }
    } catch (error) {
        console.error('Error fetching item:', error);
        alert('Error loading data for edit');
    }
}

async function deleteItem(type, id) {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) {
        return;
    }

    try {
        const response = await fetch(`/api/admin/${type}/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            alert('Data berhasil dihapus');
            reloadData(type);
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Delete error:', error);
        alert('Terjadi kesalahan saat menghapus data');
    }
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('show');

    // Reset form
    document.getElementById('modal-form').reset();
    currentType = '';
    currentId = null;
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = {};

    formData.forEach((value, key) => {
        data[key] = value;
    });

    const url = currentId
        ? `/api/admin/${currentType}/${currentId}`
        : `/api/admin/${currentType}`;

    const method = currentId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            alert(result.message);
            closeModal();
            reloadData(currentType);
        } else {
            alert('Error: ' + result.message);
        }
    } catch (error) {
        console.error('Submit error:', error);
        alert('Terjadi kesalahan saat menyimpan data');
    }
}

// ========================================
// Helper Functions
// ========================================
function getTypeLabel(type) {
    const labels = {
        'harvest': 'Data Panen',
        'products': 'Produk',
        'education': 'Konten Edukasi'
    };
    return labels[type] || type;
}

function getFormFields(type, data = {}) {
    const fields = {
        'harvest': `
            <div class="form-group">
                <label for="crop">Tanaman *</label>
                <input type="text" id="crop" name="crop" value="${data.crop || ''}" required>
            </div>
            <div class="form-group">
                <label for="quantity">Jumlah *</label>
                <input type="text" id="quantity" name="quantity" value="${data.quantity || ''}" placeholder="e.g. 2.5 Ton" required>
            </div>
            <div class="form-group">
                <label for="period">Periode *</label>
                <input type="text" id="period" name="period" value="${data.period || ''}" placeholder="e.g. Januari 2026" required>
            </div>
            <div class="form-group">
                <label for="status">Status *</label>
                <select id="status" name="status" required>
                    <option value="">Pilih Status</option>
                    <option value="Panen Selesai" ${data.status === 'Panen Selesai' ? 'selected' : ''}>Panen Selesai</option>
                    <option value="Panen Berlangsung" ${data.status === 'Panen Berlangsung' ? 'selected' : ''}>Panen Berlangsung</option>
                    <option value="Persiapan" ${data.status === 'Persiapan' ? 'selected' : ''}>Persiapan</option>
                </select>
            </div>
            <div class="form-group">
                <label for="location">Lokasi *</label>
                <input type="text" id="location" name="location" value="${data.location || ''}" placeholder="e.g. Sawah Blok A" required>
            </div>
        `,
        'products': `
            <div class="form-group">
                <label for="name">Nama Produk *</label>
                <input type="text" id="name" name="name" value="${data.name || ''}" required>
            </div>
            <div class="form-group">
                <label for="category">Kategori *</label>
                <input type="text" id="category" name="category" value="${data.category || ''}" placeholder="e.g. Sayuran, Padi, Pupuk" required>
            </div>
            <div class="form-group">
                <label for="price">Harga *</label>
                <input type="text" id="price" name="price" value="${data.price || ''}" placeholder="e.g. Rp 12.000/kg" required>
            </div>
            <div class="form-group">
                <label for="stock">Stok *</label>
                <select id="stock" name="stock" required>
                    <option value="">Pilih Status Stok</option>
                    <option value="Tersedia" ${data.stock === 'Tersedia' ? 'selected' : ''}>Tersedia</option>
                    <option value="Habis" ${data.stock === 'Habis' ? 'selected' : ''}>Habis</option>
                    <option value="Pre-Order" ${data.stock === 'Pre-Order' ? 'selected' : ''}>Pre-Order</option>
                </select>
            </div>
            <div class="form-group">
                <label for="description">Deskripsi *</label>
                <textarea id="description" name="description" required>${data.description || ''}</textarea>
            </div>
        `,
        'education': `
            <div class="form-group">
                <label for="title">Judul *</label>
                <input type="text" id="title" name="title" value="${data.title || ''}" required>
            </div>
            <div class="form-group">
                <label for="category">Kategori *</label>
                <select id="category" name="category" required>
                    <option value="">Pilih Kategori</option>
                    <option value="Panduan" ${data.category === 'Panduan' ? 'selected' : ''}>Panduan</option>
                    <option value="Tips" ${data.category === 'Tips' ? 'selected' : ''}>Tips</option>
                    <option value="Inovasi" ${data.category === 'Inovasi' ? 'selected' : ''}>Inovasi</option>
                    <option value="Berita" ${data.category === 'Berita' ? 'selected' : ''}>Berita</option>
                </select>
            </div>
            <div class="form-group">
                <label for="summary">Ringkasan *</label>
                <textarea id="summary" name="summary" required>${data.summary || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="readTime">Waktu Baca *</label>
                <input type="text" id="readTime" name="readTime" value="${data.readTime || ''}" placeholder="e.g. 5 menit" required>
            </div>
        `
    };

    return fields[type] || '';
}

function reloadData(type) {
    switch (type) {
        case 'harvest':
            loadHarvestData();
            break;
        case 'products':
            loadProducts();
            break;
        case 'education':
            loadEducation();
            break;
    }
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('modal');
    if (e.target === modal) {
        closeModal();
    }
});
