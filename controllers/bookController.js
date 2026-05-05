const Book = require('../models/Book');
const { cloudinary } = require('../utils/cloudinary');

exports.getPublicBooks = async (req, res) => {
    try {
        const books = await Book.find({});
        const booksWithProxy = books.map(book => {
            const b = book.toObject();
            b.pdfUrl = `/api/books/pdf-proxy/${book._id}`;
            return b;
        });
        res.json(booksWithProxy);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'Book not found' });

        // Generate a signed URL for the PDF to bypass 401/private restrictions
        const signedPdfUrl = cloudinary.url(book.cloudinaryPdfPublicId, {
            resource_type: 'auto',
            sign_url: true,
            secure: true
        });

        // Use the proxy URL instead of a direct Cloudinary URL
        const bookData = book.toObject();
        bookData.pdfUrl = `/api/books/pdf-proxy/${book._id}`;

        console.log('Sending response for book:', book._id);
        console.log('Proxy URL generated:', bookData.pdfUrl);

        res.json(bookData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.proxyPdf = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).send('Book not found');

        // Let's check what Cloudinary says about this resource
        const resourceInfo = await cloudinary.api.resource(book.cloudinaryPdfPublicId, { resource_type: 'image' });
        console.log('Resource Info from Cloudinary:', {
            type: resourceInfo.type,
            access_mode: resourceInfo.access_mode,
            url: resourceInfo.url,
            secure_url: resourceInfo.secure_url
        });

        // Simplify: Only 'active' subscribers get the full PDF. Everyone else gets 1 page.
        let pageRange = '1'; 
        const token = req.cookies.token;
        
        if (token) {
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const user = await require('../models/User').findById(decoded.id);
                if (user && user.subscription.status === 'active') {
                    pageRange = ''; // Full access for paid users
                }
            } catch (err) {}
        }

        // Generate a signed URL
        const options = {
            resource_type: 'image',
            type: resourceInfo.type,
            sign_url: true,
            secure: true,
            version: resourceInfo.version,
            format: pageRange ? 'jpg' : 'pdf' // JPG for preview, PDF for full
        };

        if (pageRange) {
            options.transformation = [{ page: pageRange }];
        }

        const signedUrl = cloudinary.url(book.cloudinaryPdfPublicId, options);

        console.log('Final Proxy URL:', signedUrl);
        
        const response = await fetch(signedUrl);
        if (!response.ok) {
            const cldError = response.headers.get('x-cld-error');
            console.error('Fetch failed:', response.status, cldError);
            throw new Error(`Cloudinary Error: ${cldError || response.statusText}`);
        }

        // Set the correct Content-Type based on what we fetched
        res.setHeader('Content-Type', pageRange ? 'image/jpeg' : 'application/pdf');
        
        const nodeReadable = require('stream').Readable.fromWeb(response.body);
        nodeReadable.pipe(res);

    } catch (error) {
        console.error('Proxy Error:', error);
        res.status(500).send('Error loading PDF');
    }
};
