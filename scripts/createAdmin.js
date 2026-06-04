require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Inline minimal User model to avoid circular deps
const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  role:     { type: String, enum: ['customer', 'admin'], default: 'customer' },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected!\n');

    const email    = 'admin@myspecs.com';
    const password = 'Admin@myspecs123';
    const name     = 'My Specs Admin';

    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`⚠️  Admin already exists → ${email}`);
      console.log(`   Role: ${existing.role}`);
      process.exit(0);
    }

    const admin = await User.create({ name, email, password, role: 'admin' });

    console.log('🎉 Admin user created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`  Email    : ${email}`);
    console.log(`  Password : ${password}`);
    console.log(`  Role     : ${admin.role}`);
    console.log(`  ID       : ${admin._id}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🔐 Use these credentials at: POST /api/auth/admin/login');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

createAdmin();
