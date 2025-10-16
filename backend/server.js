// ============================================
// MAIN SERVER FILE (FIXED VERSION)
// ============================================

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

// Blockchain import
const Blockchain = require('./blockchain');

// Routes import
const userRoutes = require('./routes/user.routes');
const documentRoutes = require('./routes/document.routes');

// Initialize Express App
const app = express();

// ✅ CORS Fix - Allow all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize Blockchain
const blockchain = new Blockchain();
console.log('⛓️  Blockchain initialized with genesis block');

// Set blockchain in routes
userRoutes.setBlockchain(blockchain);
documentRoutes.setBlockchain(blockchain);

// ============================================
// ROUTES
// ============================================

// Root route
app.get('/', (req, res) => {
  res.json({
    message: '🔐 Blockchain Identity System API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      users: '/api/users',
      documents: '/api/documents',
      blockchain: '/api/blockchain'
    }
  });
});

// User routes
app.use('/api/users', userRoutes.router);

// Document routes
app.use('/api/documents', documentRoutes.router);

// Blockchain routes
app.get('/api/blockchain', (req, res) => {
  res.json({
    success: true,
    length: blockchain.chain.length,
    difficulty: blockchain.difficulty,
    blockchain: blockchain.chain
  });
});

// Validate blockchain
app.get('/api/blockchain/validate', (req, res) => {
  const isValid = blockchain.isChainValid();
  res.json({
    success: true,
    isValid,
    message: isValid ? 'Blockchain is valid ✅' : 'Blockchain is invalid ❌'
  });
});

// Get statistics
app.get('/api/stats', (req, res) => {
  const totalBlocks = blockchain.chain.length;
  const totalUsers = blockchain.chain.filter(
    block => block.data.type === 'USER_REGISTERED'
  ).length;
  const totalDocuments = blockchain.chain.filter(
    block => block.data.type === 'DOCUMENT_ADDED'
  ).length;

  res.json({
    success: true,
    stats: {
      totalBlocks,
      totalUsers,
      totalDocuments,
      difficulty: blockchain.difficulty
    }
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Blockchain stats: ${blockchain.chain.length} blocks`);
  console.log(`✅ CORS enabled for all origins`);
  console.log(`${'='.repeat(50)}\n`);
});

// Error handling
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err.message);
});