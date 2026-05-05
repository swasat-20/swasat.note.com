const express = require('express');
const router = express.Router();
const multer = require('multer');
const { storage } = require('../utils/cloudinary');
const { getAllBooks, createBook, updateBook, deleteBook, getAllUsers } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

const upload = multer({ storage });

router.use(protect);
router.use(admin);

router.get('/books', getAllBooks);
router.post('/books', upload.fields([{ name: 'image', maxCount: 1 }, { name: 'pdf', maxCount: 1 }]), createBook);
router.put('/books/:id', upload.fields([{ name: 'image', maxCount: 1 }, { name: 'pdf', maxCount: 1 }]), updateBook);
router.delete('/books/:id', deleteBook);
router.get('/users', getAllUsers);

module.exports = router;
