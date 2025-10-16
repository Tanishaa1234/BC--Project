// ============================================
// DATABASE CONNECTION (MongoDB)
// ============================================

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // MongoDB se connect karo
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Server band kar do agar DB connect nahi hua
  }
};

module.exports = connectDB;  // ✅ CORRECT (pehle "modu" tha - typo!)