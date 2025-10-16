// MongoDB schema for saving blockchain data

const mongoose = require('mongoose');

/* ============================================
   BLOCK SCHEMA
   ============================================ */
const blockSchema = new mongoose.Schema({
    index: {
        type: Number,
        required: true
    },
    timestamp: {
        type: String,
        required: true
    },
    data: {
        type: Object,
        required: true
    },
    previousHash: {
        type: String,
        required: true
    },
    hash: {
        type: String,
        required: true
    },
    nonce: {
        type: Number,
        default: 0
    }
});

/* ============================================
   BLOCKCHAIN SCHEMA
   ============================================ */
const blockchainSchema = new mongoose.Schema({
    name: {
        type: String,
        default: 'Identity Blockchain'
    },
    chain: [blockSchema],
    difficulty: {
        type: Number,
        default: 2
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamp on save
blockchainSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

/* ============================================
   USER SCHEMA (Separate collection)
   ============================================ */
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    idNumber: {
        type: String,
        required: true,
        unique: true
    },
    blockIndex: {
        type: Number,
        required: true
    },
    blockHash: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending Verification', 'Verified', 'Rejected'],
        default: 'Pending Verification'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

/* ============================================
   DOCUMENT SCHEMA (Separate collection)
   ============================================ */
const documentSchema = new mongoose.Schema({
    documentType: {
        type: String,
        required: true
    },
    documentNumber: {
        type: String,
        required: true
    },
    owner: {
        type: String,
        required: true
    },
    additionalInfo: {
        type: String
    },
    blockIndex: {
        type: Number,
        required: true
    },
    blockHash: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending Verification', 'Verified', 'Rejected'],
        default: 'Pending Verification'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Export models
module.exports = {
    Blockchain: mongoose.model('Blockchain', blockchainSchema),
    User: mongoose.model('User', userSchema),
    Document: mongoose.model('Document', documentSchema)
};