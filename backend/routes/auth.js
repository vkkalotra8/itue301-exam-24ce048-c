const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const respondBody = customer => ({
  success: true,
  token: jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' }),
  customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role },
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Name, valid email and password of at least 8 characters are required.' });
    }
    const customer = await Customer.create({ name, email, password: await bcrypt.hash(password, 12), phone, role: 'customer' });
    return res.status(201).json(respondBody(customer));
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ success: false, message: 'Email and password are required.' });
    const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!customer || !(await bcrypt.compare(password, customer.password))) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    return res.json(respondBody(customer));
  } catch (error) { next(error); }
});

module.exports = router;
