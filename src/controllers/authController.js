const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id, secret, expiresIn) =>
  jwt.sign({ id }, secret, { expiresIn });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    console.log(`📝 REGISTER attempt → email: ${email}, name: ${name}, phone: ${phone}`);
    
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      console.warn(`⚠️  REGISTER failed → email already exists: ${email}`);
      return res.status(400).json({ 
        success: false, 
        message: 'Email is already registered. Please sign in or use a different email address.' 
      });
    }

    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      console.warn(`⚠️  REGISTER failed → phone already exists: ${phone}`);
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number is already registered. Please use a different phone number.' 
      });
    }

    const user = await User.create({ name, email, password, phone });
    console.log(`✅ REGISTER success → userId: ${user._id}, email: ${email}`);
    const token = signToken(user._id, process.env.JWT_SECRET, process.env.JWT_EXPIRES_IN);
    res.status(201).json({ success: true, message: 'Account created successfully.', token, user });
  } catch (err) {
    console.error('❌ REGISTER error:', err.message);
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    console.log(`🔐 LOGIN attempt → email: ${email}`);
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      console.warn(`⚠️  LOGIN failed → invalid credentials for: ${email}`);
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      console.warn(`⚠️  LOGIN failed → account deactivated: ${email}`);
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact support.' });
    }
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    const token = signToken(user._id, process.env.JWT_SECRET, process.env.JWT_EXPIRES_IN);
    console.log(`✅ LOGIN success → userId: ${user._id}, email: ${email}`);
    res.json({ success: true, message: 'Login successful.', token, user });
  } catch (err) {
    console.error('❌ LOGIN error:', err.message);
    next(err);
  }
};

// POST /api/auth/admin/login
exports.adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    console.log(`🛡️  ADMIN LOGIN attempt → email: ${email}`);
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email, role: 'admin' }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      console.warn(`⚠️  ADMIN LOGIN failed → invalid credentials for: ${email}`);
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }
    const token = signToken(user._id, process.env.ADMIN_JWT_SECRET, process.env.ADMIN_JWT_EXPIRES_IN);
    console.log(`✅ ADMIN LOGIN success → adminId: ${user._id}, email: ${email}`);
    res.json({ success: true, message: 'Admin login successful.', token, user });
  } catch (err) {
    console.error('❌ ADMIN LOGIN error:', err.message);
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist', 'name price salePrice images');
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/auth/me
exports.updateMe = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    );
    res.json({ success: true, message: 'Profile updated.', user });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    user.password = newPassword;
    await user.save();
    const token = signToken(user._id, process.env.JWT_SECRET, process.env.JWT_EXPIRES_IN);
    res.json({ success: true, message: 'Password changed successfully.', token });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me/addresses
exports.getAddresses = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, addresses: user.addresses || [] });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/me/addresses
exports.addAddress = async (req, res, next) => {
  try {
    const { label, street, city, state, pincode, isDefault, latitude, longitude } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (isDefault) {
      user.addresses.forEach(addr => { addr.isDefault = false; });
    }

    user.addresses.push({
      label: label || 'Home',
      street,
      city,
      state,
      pincode,
      isDefault: isDefault || user.addresses.length === 0,
      latitude,
      longitude
    });

    await user.save({ validateBeforeSave: false });
    res.json({ success: true, message: 'Address added successfully.', user });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/auth/me/addresses/:addressId
exports.deleteAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.addresses = user.addresses.filter(addr => addr._id.toString() !== addressId);
    
    // If we deleted the default address, set another one as default
    if (user.addresses.length > 0 && !user.addresses.some(addr => addr.isDefault)) {
      user.addresses[0].isDefault = true;
    }

    await user.save({ validateBeforeSave: false });
    res.json({ success: true, message: 'Address deleted successfully.', user });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/auth/me/addresses/:addressId
exports.updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const { label, street, city, state, pincode, isDefault, latitude, longitude } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (isDefault) {
      user.addresses.forEach(addr => { addr.isDefault = false; });
    }

    const addr = user.addresses.find(a => a._id.toString() === addressId);
    if (!addr) return res.status(404).json({ success: false, message: 'Address not found' });

    if (label !== undefined) addr.label = label;
    if (street !== undefined) addr.street = street;
    if (city !== undefined) addr.city = city;
    if (state !== undefined) addr.state = state;
    if (pincode !== undefined) addr.pincode = pincode;
    if (isDefault !== undefined) addr.isDefault = isDefault;
    if (latitude !== undefined) addr.latitude = latitude;
    if (longitude !== undefined) addr.longitude = longitude;

    await user.save({ validateBeforeSave: false });
    res.json({ success: true, message: 'Address updated successfully.', user });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/me/wishlist
exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ success: false, message: 'Product ID is required.' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const index = user.wishlist.indexOf(productId);
    let added = false;
    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(productId);
      added = true;
    }

    await user.save({ validateBeforeSave: false });
    // Populate updated wishlist
    const populatedUser = await User.findById(req.user._id).populate('wishlist', 'name price salePrice images');
    
    res.json({ 
      success: true, 
      message: added ? 'Product added to wishlist.' : 'Product removed from wishlist.', 
      added, 
      wishlist: populatedUser.wishlist,
      user: populatedUser
    });
  } catch (err) {
    next(err);
  }
};
