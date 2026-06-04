const Hospital = require('../models/Hospital');

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const calculateDistanceKm = (fromLat, fromLng, toLat, toLng) => {
  const earthRadiusKm = 6371;
  const toRadians = (degrees) => degrees * (Math.PI / 180);
  const latDelta = toRadians(toLat - fromLat);
  const lngDelta = toRadians(toLng - fromLng);
  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) *
    Math.sin(lngDelta / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

const withCalculatedDistance = (hospital, userLat, userLng) => {
  const item = hospital.toObject ? hospital.toObject() : hospital;
  if (userLat === null || userLng === null || item.latitude === undefined || item.longitude === undefined) {
    return item;
  }

  const hospitalLat = toNumber(item.latitude);
  const hospitalLng = toNumber(item.longitude);
  if (hospitalLat === null || hospitalLng === null) {
    return item;
  }

  const distanceKm = calculateDistanceKm(userLat, userLng, hospitalLat, hospitalLng);
  return {
    ...item,
    distanceKm: Number(distanceKm.toFixed(2)),
    distance: `${distanceKm.toFixed(distanceKm < 10 ? 1 : 0)} km`
  };
};

// GET /api/hospitals
exports.getHospitals = async (req, res, next) => {
  try {
    const { pinCode, category, latitude, longitude } = req.query;
    const filter = { isActive: true };
    const userLat = toNumber(latitude);
    const userLng = toNumber(longitude);

    if (pinCode) {
      // Match first 3 digits of pinCode
      const prefix = pinCode.substring(0, 3);
      filter.pinCode = { $regex: `^${prefix}` };
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    const hospitals = await Hospital.find(filter).sort({ rating: -1 });
    const hospitalsWithDistance = hospitals
      .map((hospital) => withCalculatedDistance(hospital, userLat, userLng))
      .sort((a, b) => {
        if (a.distanceKm === undefined && b.distanceKm === undefined) return b.rating - a.rating;
        if (a.distanceKm === undefined) return 1;
        if (b.distanceKm === undefined) return -1;
        return a.distanceKm - b.distanceKm;
      });

    res.json({ success: true, count: hospitalsWithDistance.length, hospitals: hospitalsWithDistance });
  } catch (err) {
    next(err);
  }
};

// GET /api/hospitals/:id
exports.getHospital = async (req, res, next) => {
  try {
    const userLat = toNumber(req.query.latitude);
    const userLng = toNumber(req.query.longitude);
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital || !hospital.isActive) {
      return res.status(404).json({ success: false, message: 'Hospital not found.' });
    }
    res.json({ success: true, hospital: withCalculatedDistance(hospital, userLat, userLng) });
  } catch (err) {
    next(err);
  }
};

// POST /api/hospitals (admin)
exports.createHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.create(req.body);
    res.status(201).json({ success: true, message: 'Hospital added successfully.', hospital });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/hospitals/:id (admin)
exports.updateHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found.' });
    }
    res.json({ success: true, message: 'Hospital updated successfully.', hospital });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/hospitals/:id (admin)
exports.deleteHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found.' });
    }
    res.json({ success: true, message: 'Hospital deactivated successfully.' });
  } catch (err) {
    next(err);
  }
};
