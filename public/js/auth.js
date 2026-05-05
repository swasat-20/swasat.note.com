// Common Auth Logic
const API_URL = '/api/auth';

async function checkAuth() {
    try {
        const res = await fetch(`${API_URL}/me`);
        if (res.ok) {
            return await res.json();
        }
        return null;
    } catch (err) {
        return null;
    }
}

async function logout() {
    await fetch(`${API_URL}/logout`, { method: 'POST' });
    window.location.href = '/login.html';
}

function updateAuthUI(user) {
    const authLinks = document.getElementById('auth-links');
    if (!authLinks) return;

    if (user) {
        authLinks.innerHTML = `
            <span style="color: var(--text-secondary)">Hello, ${user.name}</span>
            ${user.role === 'admin' ? '<a href="/admin/dashboard.html" class="nav-link">Admin</a>' : ''}
            <button onclick="logout()" class="nav-link">Logout</button>
        `;
    } else {
        authLinks.innerHTML = `
            <a href="/login.html" class="nav-link">Login</a>
            <a href="/register.html" class="btn-primary">Get Started</a>
        `;
    }
}

// Form Handlers
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    if (res.ok) {
        const user = await res.json();
        window.location.href = user.role === 'admin' ? '/admin/dashboard.html' : '/';
    } else {
        alert('Invalid credentials');
    }
});

document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
    });

    if (res.ok) {
        window.location.href = '/';
    } else {
        alert('Registration failed');
    }
});

// Initialize UI
checkAuth().then(updateAuthUI);
