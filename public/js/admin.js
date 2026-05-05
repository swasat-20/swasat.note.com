// Admin Logic
const ADMIN_API = '/api/admin';

async function loadAdminData() {
    const booksTable = document.getElementById('books-table-body');
    const usersTable = document.getElementById('users-table-body');

    if (booksTable) {
        const res = await fetch(`${ADMIN_API}/books`);
        const books = await res.json();
        booksTable.innerHTML = books.map(book => `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <img src="${book.imageUrl}" style="width: 40px; height: 50px; object-fit: cover; border-radius: 4px;">
                        <span>${book.title}</span>
                    </div>
                </td>
                <td>${book.author}</td>
                <td>${new Date(book.createdAt).toLocaleDateString()}</td>
                <td>
                    <button onclick="editBook('${book._id}')" class="action-btn edit-btn">Edit</button>
                    <button onclick="deleteBook('${book._id}')" class="action-btn delete-btn">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    if (usersTable) {
        const res = await fetch(`${ADMIN_API}/users`);
        const users = await res.json();
        usersTable.innerHTML = users.map(user => `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>
                    <span style="color: ${user.subscription.status === 'active' ? '#10b981' : '#94a3b8'}">
                        ${user.subscription.status.toUpperCase()}
                    </span>
                </td>
                <td>${user.role}</td>
            </tr>
        `).join('');
    }
}

async function deleteBook(id) {
    if (confirm('Are you sure you want to delete this book?')) {
        const res = await fetch(`${ADMIN_API}/books/${id}`, { method: 'DELETE' });
        if (res.ok) loadAdminData();
    }
}

// Book Form Logic
const bookForm = document.getElementById('book-form');
if (bookForm) {
    bookForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const status = document.getElementById('upload-status');
        const submitBtn = document.getElementById('submit-btn');
        
        status.innerText = 'Uploading to Cloudinary... Please wait.';
        submitBtn.disabled = true;

        const formData = new FormData();
        formData.append('title', document.getElementById('title').value);
        formData.append('author', document.getElementById('author').value);
        formData.append('description', document.getElementById('description').value);
        
        const imageFile = document.getElementById('image').files[0];
        const pdfFile = document.getElementById('pdf').files[0];
        
        if (imageFile) formData.append('image', imageFile);
        if (pdfFile) formData.append('pdf', pdfFile);

        try {
            const res = await fetch(`${ADMIN_API}/books`, {
                method: 'POST',
                body: formData
            });

            if (res.ok) {
                status.innerText = 'Successfully uploaded!';
                setTimeout(() => window.location.href = '/admin/dashboard.html', 1500);
            } else {
                const err = await res.json();
                status.innerText = 'Error: ' + err.message;
                submitBtn.disabled = false;
            }
        } catch (err) {
            status.innerText = 'Upload failed. Check console.';
            submitBtn.disabled = false;
        }
    });
}

document.getElementById('logout-btn')?.addEventListener('click', logout);

if (window.location.pathname.includes('dashboard.html')) {
    loadAdminData();
}
