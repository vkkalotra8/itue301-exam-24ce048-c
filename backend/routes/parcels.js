const router = require('express').Router();
const { randomBytes } = require('node:crypto');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const events = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
router.use(authGuard);

router.post('/', authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: 'Select an operational origin hub.' });
    const customer = await Customer.findById(req.user.id);
    if (!customer) return res.status(401).json({ success: false, message: 'Account no longer exists.' });
    const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
    const trackingId = `SP${Date.now()}${randomBytes(4).toString('hex').toUpperCase()}`;
    const parcel = await Parcel.create({ trackingId, customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge });
    res.status(201).json({ success: true, parcel });
    events.emit('parcel-booked', { trackingId, destinationCity, email: customer.email });
  } catch (error) { next(error); }
});

router.get('/my', authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city');
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
});

router.get('/agent', authorize('agent'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ status: { $nin: ['delivered', 'cancelled'] } }).sort({ createdAt: -1 }).limit(100).populate('originHubId', 'name city');
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
    if (String(parcel.customerId) !== req.user.id) return res.status(403).json({ success: false, message: 'Only the owner may cancel this parcel.' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
    if (typeof req.body.status !== 'string' || FLOW.indexOf(req.body.status) !== FLOW.indexOf(parcel.status) + 1 || !FLOW.includes(parcel.status)) {
      return res.status(400).json({ success: false, message: 'Status must move forward exactly one step.' });
    }
    parcel.status = req.body.status;
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});

module.exports = router;
