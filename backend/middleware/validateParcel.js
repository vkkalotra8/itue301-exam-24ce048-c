module.exports = function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  if (!originHubId || typeof destinationCity !== 'string' || !destinationCity.trim() ||
      typeof weightKg !== 'number' || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30 ||
      !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'Provide an origin hub, destination city, weight from 0.1 to 30 kg, and valid service type.' });
  }
  next();
};
