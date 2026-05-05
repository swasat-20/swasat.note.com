const Razorpay = require('razorpay');
const User = require('../models/User');
const crypto = require('crypto');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

exports.createOrder = async (req, res) => {
    const options = {
        amount: 99 * 100, // 99 INR in paisa
        currency: "INR",
        receipt: `receipt_${Date.now()}`
    };

    try {
        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.verifyPayment = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

    if (expectedSignature === razorpay_signature) {
        // Payment verified, update user subscription
        const user = await User.findById(req.user._id);
        user.subscription.status = 'active';
        user.subscription.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
        await user.save();

        res.json({ message: 'Payment verified and subscription activated' });
    } else {
        res.status(400).json({ message: 'Invalid signature' });
    }
};

exports.getPublicKey = (req, res) => {
    res.json({ key: process.env.RAZORPAY_KEY_ID });
};
