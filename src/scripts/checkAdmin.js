require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

async function checkAdmin() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing!");
    }
    await mongoose.connect(mongoUri);
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.log("No admin user found in database!");
    } else {
      console.log("Admin user found:");
      console.log("Name:", admin.name);
      console.log("Email:", admin.email);
      console.log("Role:", admin.role);
      console.log("IsActive:", admin.isActive);
    }
    process.exit(0);
  } catch (err) {
    console.error("Check admin failed:", err);
    process.exit(1);
  }
}

checkAdmin();
