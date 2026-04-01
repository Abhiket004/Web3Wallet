require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const app = express();

app.use(cors());
app.use(express.json());

// In-memory store for issued nonces
// In a production app, use Redis or a DB, and map nonces to session IDs or IP addresses
const issuedNonces = new Set();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_for_web3_app_123!';

// GET /api/auth/nonce
// Generates a random nonce and sends it to the client
app.get('/api/auth/nonce', (req, res) => {
    // Generate a secure 32-byte hex string
    const nonce = crypto.randomBytes(32).toString('hex');
    issuedNonces.add(nonce);
    res.json({ nonce });
});

// POST /api/auth/verify
// Verifies the signature from the client using ethers.js
app.post('/api/auth/verify', (req, res) => {
    const { address, message, signature } = req.body;

    if (!address || !message || !signature) {
        return res.status(400).json({ error: 'Missing required parameters' });
    }

    try {
        // 1. Recover the signing address from the message and signature
        const recoveredAddress = ethers.verifyMessage(message, signature);

        // 2. Validate that the recovered address matches the provided address
        if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
            return res.status(401).json({ error: 'Signature verification failed: Address mismatch' });
        }

        // 3. Extract the nonce from the message to ensure it's valid
        // SIWE typically has a standard format, for simplicity we look for "Nonce: <nonce>"
        // e.g. "I am signing in to Web3Wallet.\nNonce: 1234abc..."
        const nonceMatch = message.match(/Nonce:\s*([a-f0-9]+)/i);
        if (!nonceMatch) {
            return res.status(401).json({ error: 'No valid nonce found in the message' });
        }

        const nonce = nonceMatch[1];
        if (!issuedNonces.has(nonce)) {
            return res.status(401).json({ error: 'Invalid or expired nonce. Please try again.' });
        }

        // 4. Invalidate the nonce to prevent replay attacks
        issuedNonces.delete(nonce);

        // 5. Create a session JWT token
        const token = jwt.sign(
            { payload: { address: recoveredAddress.toLowerCase() } },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({ 
            success: true, 
            token,
            address: recoveredAddress.toLowerCase()
        });

    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ error: 'Failed to verify signature' });
    }
});

// GET /api/auth/me
// A simple protected route to test if the JWT token is valid
app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ success: true, user: decoded.payload });
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Web3 Auth Server running on http://localhost:${PORT}`);
});
