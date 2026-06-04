require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

async function updatePassword() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing!");
    }
    await mongoose.connect(mongoUri);
    const admin = await User.findOne({ email: 'admin@myspecs.com' });
    if (!admin) {
      console.log("Creating new admin user...");
      await User.create({
        name: 'My Specs Admin',
        email: 'admin@myspecs.com',
        password: 'Admin@myspecs123',
        role: 'admin',
        phone: '1234567890'
      });
      console.log("Admin user created with password 'Admin@myspecs123'!");
    } else {
      admin.password = 'Admin@myspecs123';
      await admin.save();
      console.log("Admin password updated successfully to 'Admin@myspecs123'!");
    }
    process.exit(0);
  } catch (err) {
    console.error("Update failed:", err);
    process.exit(1);
  }
}

updatePassword();
