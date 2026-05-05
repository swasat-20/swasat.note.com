// Book Detail & PDF Viewer Logic
const urlParams = new URLSearchParams(window.location.search);
const bookId = urlParams.get('id');

async function initBookView() {
    if (!bookId) return;

    const user = await checkAuth();
    const res = await fetch(`/api/books/${bookId}`);
    const book = await res.json();

    document.title = `${book.title} | Swasat Note`;

    // Render Book Details
    const detailsContainer = document.getElementById('book-details');
    detailsContainer.className = 'book-detail-header';
    detailsContainer.innerHTML = `
        <div class="book-detail-image-container">
            <img src="${book.imageUrl}" alt="${book.title}">
        </div>
        <div class="book-detail-info">
            <h1>${book.title}</h1>
            <span class="author-name">By ${book.author}</span>
            <p class="description">${book.description}</p>
            <div class="cta-section">
                ${(!user || user.subscription.status !== 'active') ? `
                    <button onclick="subscribe()" class="btn-primary" style="padding: 1rem 2.5rem;">Unlock Full Book - ₹99/mo</button>
                ` : '<span class="glass" style="padding: 0.8rem 1.5rem; border-radius: 50px; color: #10b981; font-weight: 600;">✓ Premium Access Active</span>'}
            </div>
        </div>
    `;

    // PDF/Image Rendering Logic
    renderViewer(book.pdfUrl, user);
}

async function renderViewer(url, user) {
    const container = document.getElementById('pdf-viewer');
    container.innerHTML = '';
    
    try {
        // Fetch the file through our proxy
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to load viewer content');
        
        const contentType = response.headers.get('Content-Type');

        if (contentType && contentType.includes('image')) {
            // Render as image preview
            const imgContainer = document.createElement('div');
            imgContainer.style.textAlign = 'center';
            imgContainer.style.position = 'relative';

            const img = document.createElement('img');
            img.src = url;
            img.style.width = '100%';
            img.style.maxWidth = '800px';
            img.style.margin = '0 auto';
            img.style.display = 'block';
            img.style.boxShadow = '0 20px 50px rgba(0,0,0,0.5)';
            img.style.borderRadius = '12px';
            imgContainer.appendChild(img);
            
            // Add a "Unlock More" card below
            const card = document.createElement('div');
            card.className = 'glass p-5 text-center mt-5';
            card.style.maxWidth = '800px';
            card.style.margin = '2rem auto';
            card.innerHTML = `
                <h3 style="margin-bottom: 1rem; color: #fff;">Preview Mode</h3>
                <p style="color: var(--text-secondary); margin-bottom: 2rem;">You are viewing a sample of this book. Subscribe to read all pages in the full PDF viewer.</p>
                ${!user ? '<a href="/login.html" class="btn-primary">Sign In to Subscribe</a>' : '<button onclick="subscribe()" class="btn-primary">Unlock Full PDF - ₹99</button>'}
            `;
            imgContainer.appendChild(card);
            container.appendChild(imgContainer);
            return;
        }

        // Render as PDF
        const loadingTask = pdfjsLib.getDocument({
            data: await response.arrayBuffer(),
            cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/cmaps/',
            cMapPacked: true,
        });
        const pdf = await loadingTask.promise;
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const scale = 1.5;
            const viewport = page.getViewport({ scale });

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            canvas.style.maxWidth = '100%';
            canvas.style.height = 'auto';
            canvas.style.marginBottom = '20px';
            canvas.style.borderRadius = '8px';
            canvas.style.boxShadow = '0 5px 15px rgba(0,0,0,0.3)';

            container.appendChild(canvas);

            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;
        }
    } catch (err) {
        console.error('Viewer Error:', err);
        container.innerHTML = `
            <div class="glass p-5 text-center">
                <p style="color: #ef4444; margin-bottom: 1rem;">Failed to load book viewer.</p>
                <button onclick="window.location.reload()" class="btn-secondary">Retry</button>
            </div>
        `;
    }
}

async function subscribe() {
    const user = await checkAuth();
    if (!user) {
        window.location.href = '/login.html';
        return;
    }

    try {
        const keyRes = await fetch('/api/payments/get-public-key');
        const { key } = await keyRes.json();

        const res = await fetch('/api/payments/create-order', { method: 'POST' });
        const order = await res.json();

        const options = {
            key: key,
            amount: order.amount,
            currency: "INR",
            name: "Swasat Note",
            description: "Premium Subscription",
            order_id: order.id,
            handler: async function (response) {
                const verifyRes = await fetch('/api/payments/verify-payment', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(response)
                });
                if (verifyRes.ok) {
                    alert('Subscription activated! Refreshing...');
                    window.location.reload();
                }
            },
            prefill: {
                name: user.name,
                email: user.email
            },
            theme: { color: "#6366f1" }
        };

        const rzp = new Razorpay(options);
        rzp.open();
    } catch (err) {
        alert('Error initiating payment');
    }
}

initBookView();
