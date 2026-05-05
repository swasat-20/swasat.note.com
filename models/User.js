const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    subscription: {
        status: {
            type: String,
            enum: ['free', 'active', 'expired'],
            default: 'free'
        },
        razorpaySubscriptionId: String,
        expiresAt: Date
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
