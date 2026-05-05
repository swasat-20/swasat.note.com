const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    author: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    pdfUrl: {
        type: String,
        required: true
    },
    cloudinaryImagePublicId: String,
    cloudinaryPdfPublicId: String
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
