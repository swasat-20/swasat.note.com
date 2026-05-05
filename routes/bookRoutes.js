const express = require('express');
const router = express.Router();
const { getPublicBooks, getBookById, proxyPdf } = require('../controllers/bookController');

router.get('/', getPublicBooks);
router.get('/pdf-proxy/:id', proxyPdf);
router.get('/:id', getBookById);

module.exports = router;
