const Appointment = require('../models/Appointment');
const Hospital = require('../models/Hospital');

// POST /api/appointments (user protect)
exports.bookAppointment = async (req, res, next) => {
  try {
    const { hospitalId, doctorName, date, timeSlot, patientName, age, phone, issue } = req.body;

    if (!hospitalId || !date || !timeSlot || !patientName || !age || !phone) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found.' });
    }

    const appointment = await Appointment.create({
      user: req.user._id,
      hospital: hospitalId,
      hospitalName: hospital.name,
      doctorName: doctorName || 'General Consultant',
      date,
      timeSlot,
      patientName,
      age: Number(age),
      phone,
      issue,
      status: 'Confirmed'
    });

    res.status(201).json({ success: true, message: 'Appointment booked successfully.', appointment });
  } catch (err) {
    next(err);
  }
};

// GET /api/appointments/my-appointments (user protect)
exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ user: req.user._id })
      .populate('hospital', 'name address contact rating category image')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/appointments (admin protect)
exports.getAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .populate('user', 'name email')
      .populate('hospital', 'name address category')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/appointments/:id (admin protect)
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Confirmed', 'Cancelled', 'Completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status.' });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    res.json({ success: true, message: `Appointment status updated to ${status}.`, appointment });
  } catch (err) {
    next(err);
  }
};
