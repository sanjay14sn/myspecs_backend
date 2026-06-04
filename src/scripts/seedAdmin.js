require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

async function seedAdmin() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI env variable is missing!");
    }
    console.log("Connecting to Database for admin seeding...");
    await mongoose.connect(mongoUri);
    console.log("Connected successfully. Checking for existing admin...");

    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log(`Admin already exists: ${existingAdmin.email}. Updating password to admin123...`);
      existingAdmin.password = 'admin123';
      await existingAdmin.save();
      console.log("Admin password updated successfully! 🎉");
    } else {
      console.log("Creating new admin user...");
      const admin = await User.create({
        name: 'My Specs Admin',
        email: 'admin@myspecs.com',
        password: 'admin123',
        role: 'admin',
        phone: '1234567890'
      });
      console.log(`Admin created successfully! 🎉 Email: ${admin.email}, Password: admin123`);
    }
    process.exit(0);
  } catch (err) {
    console.error("Admin seeding failed:", err);
    process.exit(1);
  }
}

seedAdmin();
