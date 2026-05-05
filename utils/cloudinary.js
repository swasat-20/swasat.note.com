const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
require('dotenv').config();

console.log('Initializing Cloudinary with Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
if (!process.env.CLOUDINARY_API_SECRET) {
    console.error('CRITICAL: CLOUDINARY_API_SECRET is missing in environment variables!');
}

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    analytics: false
});

const config = cloudinary.config();
console.log('Cloudinary Config Check:', { 
    cloud_name: config.cloud_name, 
    api_key: config.api_key, 
    has_secret: !!config.api_secret 
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
        let folder = 'books';
        let resource_type = 'auto';
        
        if (file.mimetype === 'application/pdf') {
            folder = 'books/pdfs';
        } else {
            folder = 'books/images';
        }

        return {
            folder: folder,
            resource_type: 'auto',
            type: 'upload',
            access_mode: 'public',
            public_id: file.originalname.split('.')[0] + '-' + Date.now()
        };
    }
});

module.exports = { cloudinary, storage };
