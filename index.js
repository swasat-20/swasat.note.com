require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const dns = require('dns');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');

// Override Node DNS servers so Atlas SRV lookups work even when the local resolver blocks SRV queries.
dns.setServers(['8.8.8.8', '1.1.1.1']);

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const bookRoutes = require('./routes/bookRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());

// Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/payments', paymentRoutes);

// Fallback for SPA (if needed)
app.get(/.*/, (req, res) => {
    // If the path doesn't match an API route, it could be a frontend route
    // In a vanilla setup, we just serve index.html or let the browser handle it
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// MongoDB Connection (Global Cache for Serverless)
let cachedConnection = null;
async function connectToDatabase() {
    if (cachedConnection) return cachedConnection;
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is missing');
    }

    console.log('Establishing new MongoDB connection...');
    cachedConnection = await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
    });
    console.log('Connected to MongoDB');
    return cachedConnection;
}

const PORT = process.env.PORT || 5000;
async function startServer() {
    try {
        await connectToDatabase();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error);
        process.exit(1);
    }
}

startServer();
