// ============================================
// USER ROUTES (APIs for User Registration)
// ============================================

const express = require('express');
const router = express.Router();

// Blockchain import karenge (server.js se milega)
let blockchain;

const setBlockchain = (bc) => {
  blockchain = bc;
};

// ============================================
// API 1: Register User (नया यूज़र register करो)
// ============================================
router.post('/register', (req, res) => {
  try {
    const { name, email, idNumber, phone, address } = req.body;

    // Validation
    if (!name || !email || !idNumber) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and ID number are required'
      });
    }

    // Check if user already exists
    const existingUser = blockchain.chain.find(
      block => block.data.type === 'USER_REGISTERED' && block.data.email === email
    );

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // User data prepare karo
    const userData = {
      type: 'USER_REGISTERED',
      name,
      email,
      idNumber,
      phone: phone || '',
      address: address || '',
      registeredAt: new Date().toISOString()
    };

    // Blockchain mein block add karo
    const newBlock = blockchain.addBlock(userData);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: userData,
      block: newBlock,
      blockNumber: blockchain.chain.length - 1
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  }
});

// ============================================
// API 2: Get All Users
// ============================================
router.get('/', (req, res) => {
  try {
    // Blockchain se saare users nikalo
    const users = blockchain.chain
      .slice(1) // Genesis block skip karo
      .filter(block => block.data.type === 'USER_REGISTERED')
      .map(block => ({
        blockNumber: blockchain.chain.indexOf(block),
        name: block.data.name,
        email: block.data.email,
        idNumber: block.data.idNumber,
        registeredAt: block.data.registeredAt,
        hash: block.hash
      }));

    res.json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// ============================================
// API 3: Get User by Email
// ============================================
router.get('/:email', (req, res) => {
  try {
    const { email } = req.params;

    const userBlock = blockchain.chain.find(
      block => block.data.type === 'USER_REGISTERED' && block.data.email === email
    );

    if (!userBlock) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        blockNumber: blockchain.chain.indexOf(userBlock),
        name: userBlock.data.name,
        email: userBlock.data.email,
        idNumber: userBlock.data.idNumber,
        registeredAt: userBlock.data.registeredAt,
        hash: userBlock.hash
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
});

module.exports = { router, setBlockchain };