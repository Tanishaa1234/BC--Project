// ============================================
// BLOCKCHAIN LOGIC (Complete Implementation)
// ============================================

const crypto = require('crypto');

// ============================================
// BLOCK CLASS (हर block की structure)
// ============================================
class Block {
  constructor(index, timestamp, data, previousHash = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  // Hash calculate karo (SHA-256 use karke)
  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        this.index +
        this.previousHash +
        this.timestamp +
        JSON.stringify(this.data) +
        this.nonce
      )
      .digest('hex');
  }

  // Mining function (Proof of Work)
  mineBlock(difficulty) {
    // Hash ko "000..." se start hona chahiye (difficulty ke basis par)
    const target = Array(difficulty + 1).join('0');

    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }

    console.log(`⛏️  Block mined: ${this.hash}`);
  }
}

// ============================================
// BLOCKCHAIN CLASS (पूरी chain manage करता है)
// ============================================
class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = parseInt(process.env.MINING_DIFFICULTY) || 2;
  }

  // पहला block (Genesis Block) बनाओ
  createGenesisBlock() {
    return new Block(0, Date.now(), {
      type: 'GENESIS_BLOCK',
      message: 'Blockchain Identity System - Genesis Block'
    }, '0');
  }

  // Latest block nikalo
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  // नया block add करो
  addBlock(data) {
    const newBlock = new Block(
      this.chain.length,
      Date.now(),
      data,
      this.getLatestBlock().hash
    );

    // Mine the block
    newBlock.mineBlock(this.difficulty);

    // Chain mein add karo
    this.chain.push(newBlock);

    console.log(`✅ Block added: #${newBlock.index}`);
    return newBlock;
  }

  // Blockchain validate karo (tamper-proof check)
  isChainValid() {
    // Genesis block skip karo, baki sab check karo
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Check 1: Current block ka hash sahi hai?
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        console.log('❌ Invalid hash at block', i);
        return false;
      }

      // Check 2: Previous hash match kar raha hai?
      if (currentBlock.previousHash !== previousBlock.hash) {
        console.log('❌ Invalid previous hash at block', i);
        return false;
      }
    }

    return true;
  }

  // Get all users from blockchain
  getAllUsers() {
    return this.chain
      .filter(block => block.data.type === 'USER_REGISTERED')
      .map(block => block.data);
  }

  // Get all documents from blockchain
  getAllDocuments() {
    return this.chain
      .filter(block => block.data.type === 'DOCUMENT_ADDED')
      .map(block => block.data);
  }

  // Get user by email
  getUserByEmail(email) {
    const block = this.chain.find(
      block => block.data.type === 'USER_REGISTERED' && block.data.email === email
    );
    return block ? block.data : null;
  }

  // Get documents by owner
  getDocumentsByOwner(email) {
    return this.chain
      .filter(block => 
        block.data.type === 'DOCUMENT_ADDED' && 
        block.data.owner === email
      )
      .map(block => block.data);
  }
}

// ✅ IMPORTANT: Export karo properly
module.exports = Blockchain;