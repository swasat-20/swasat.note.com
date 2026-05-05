const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/get-public-key', (req, res) => res.json({ key: process.env.RAZORPAY_KEY_ID }));
router.use(protect);
router.post('/create-order', createOrder);
router.post('/verify-payment', verifyPayment);

module.exports = router;
