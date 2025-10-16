// ============================================
// DOCUMENT ROUTES (APIs for Documents)
// ============================================

const express = require('express');
const router = express.Router();

// Blockchain import karenge (server.js se milega)
let blockchain;

const setBlockchain = (bc) => {
  blockchain = bc;
};

// ============================================
// API 1: Add Document (नया डॉक्यूमेंट add करो)
// ============================================
router.post('/', (req, res) => {
  try {
    const { documentType, documentNumber, owner, additionalInfo } = req.body;

    // Validation
    if (!documentType || !documentNumber || !owner) {
      return res.status(400).json({
        success: false,
        message: 'Document type, number, and owner are required'
      });
    }

    // Document data prepare karo
    const documentData = {
      type: 'DOCUMENT_ADDED',
      documentType,
      documentNumber,
      owner,
      additionalInfo: additionalInfo || '',
      timestamp: new Date().toISOString()
    };

    // Blockchain mein block add karo
    const newBlock = blockchain.addBlock(documentData);

    res.status(201).json({
      success: true,
      message: 'Document added successfully',
      block: newBlock,
      blockNumber: blockchain.chain.length - 1
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding document',
      error: error.message
    });
  }
});

// ============================================
// API 2: Get All Documents
// ============================================
router.get('/', (req, res) => {
  try {
    // Blockchain se saare documents nikalo
    const documents = blockchain.chain
      .slice(1) // Genesis block skip karo
      .filter(block => block.data.type === 'DOCUMENT_ADDED')
      .map(block => ({
        blockNumber: blockchain.chain.indexOf(block),
        documentType: block.data.documentType,
        documentNumber: block.data.documentNumber,
        owner: block.data.owner,
        timestamp: block.timestamp,
        hash: block.hash
      }));

    res.json({
      success: true,
      count: documents.length,
      documents
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching documents',
      error: error.message
    });
  }
});

// ============================================
// API 3: Get Documents by Owner
// ============================================
router.get('/owner/:email', (req, res) => {
  try {
    const { email } = req.params;

    const documents = blockchain.chain
      .slice(1)
      .filter(block => 
        block.data.type === 'DOCUMENT_ADDED' && 
        block.data.owner === email
      )
      .map(block => ({
        blockNumber: blockchain.chain.indexOf(block),
        documentType: block.data.documentType,
        documentNumber: block.data.documentNumber,
        timestamp: block.timestamp,
        hash: block.hash
      }));

    res.json({
      success: true,
      owner: email,
      count: documents.length,
      documents
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching documents',
      error: error.message
    });
  }
});

module.exports = { router, setBlockchain };