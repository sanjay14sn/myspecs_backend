const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    console.log(`   URI: ${process.env.MONGODB_URI?.replace(/:([^@]+)@/, ':****@')}`);

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log('✅ MongoDB Atlas Connected!');
    console.log(`   Host    : ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    console.log(`   Port    : ${conn.connection.port}`);
    console.log(`   State   : ${conn.connection.readyState === 1 ? 'connected' : 'unknown'}`);
  } catch (error) {
    console.error('❌ MongoDB connection FAILED!');
    console.error(`   Error   : ${error.message}`);
    console.error(`   Code    : ${error.code || 'N/A'}`);
    process.exit(1);
  }
};

module.exports = connectDB;

