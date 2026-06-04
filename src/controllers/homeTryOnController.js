const HomeTryOn = require('../models/HomeTryOn');

// POST /api/hometryon
exports.bookHomeTryOn = async (req, res, next) => {
  try {
    const { date, timeSlot, patientName, phone, address } = req.body;

    if (!date || !timeSlot || !patientName || !phone || !address) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    const booking = await HomeTryOn.create({
      user: req.user._id,
      date,
      timeSlot,
      patientName,
      phone,
      address,
      status: 'Requested'
    });

    res.status(201).json({ success: true, message: 'Home Try-On booked successfully.', booking });
  } catch (err) {
    next(err);
  }
};

// GET /api/hometryon/my-bookings
exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await HomeTryOn.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/hometryon/:id/cancel
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await HomeTryOn.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled.' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled successfully.', booking });
  } catch (err) {
    next(err);
  }
};

// GET /api/hometryon/admin
exports.adminGetBookings = async (req, res, next) => {
  try {
    const bookings = await HomeTryOn.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/hometryon/admin/:id
exports.adminUpdateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Requested', 'Confirmed', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const booking = await HomeTryOn.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    res.json({ success: true, message: `Booking status updated to ${status}.`, booking });
  } catch (err) {
    next(err);
  }
};
