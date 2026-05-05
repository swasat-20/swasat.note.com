// Main Page Logic
async function loadBooks() {
    const bookGrid = document.getElementById('book-grid');
    if (!bookGrid) return;

    try {
        const res = await fetch('/api/books');
        const books = await res.json();

        bookGrid.innerHTML = books.map(book => `
            <div class="book-card">
                <img src="${book.imageUrl}" alt="${book.title}" class="book-image">
                <div class="book-info">
                    <h3 class="book-title">${book.title}</h3>
                    <p class="book-author">by ${book.author}</p>
                    <a href="/book.html?id=${book._id}" class="btn-primary" style="display: inline-block; width: 100%; text-align: center;">View Details</a>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error loading books:', err);
    }
}

loadBooks();
