const Book = require('../models/Book');
const User = require('../models/User');

exports.getAllBooks = async (req, res) => {
    try {
        const books = await Book.find({});
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createBook = async (req, res) => {
    const { title, author, description } = req.body;
    const imageUrl = req.files.image[0].path;
    const pdfUrl = req.files.pdf[0].path;
    const cloudinaryImagePublicId = req.files.image[0].filename;
    const cloudinaryPdfPublicId = req.files.pdf[0].filename;

    try {
        const book = await Book.create({
            title,
            author,
            description,
            imageUrl,
            pdfUrl,
            cloudinaryImagePublicId,
            cloudinaryPdfPublicId
        });
        res.status(201).json(book);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateBook = async (req, res) => {
    const { id } = req.params;
    const { title, author, description } = req.body;

    try {
        const book = await Book.findById(id);
        if (!book) return res.status(404).json({ message: 'Book not found' });

        book.title = title || book.title;
        book.author = author || book.author;
        book.description = description || book.description;

        if (req.files && req.files.image) {
            book.imageUrl = req.files.image[0].path;
            book.cloudinaryImagePublicId = req.files.image[0].filename;
        }
        if (req.files && req.files.pdf) {
            book.pdfUrl = req.files.pdf[0].path;
            book.cloudinaryPdfPublicId = req.files.pdf[0].filename;
        }

        const updatedBook = await book.save();
        res.json(updatedBook);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'Book not found' });
        
        await book.deleteOne();
        res.json({ message: 'Book removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
