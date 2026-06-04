const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// @desc  Admin login
// @route POST /api/auth/login
// @access Public
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    const admin = await Admin.findOne({ username });
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = signToken(admin._id);
    res.json({ success: true, token, username: admin.username });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Create admin (run once to seed)
// @route POST /api/auth/setup
// @access Public (only works if no admin exists)
exports.setup = async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    if (count > 0) {
      return res.status(403).json({ success: false, message: 'Admin already exists' });
    }
    const { username, password } = req.body;
    const admin = await Admin.create({ username, password });
    res.status(201).json({ success: true, message: 'Admin created', username: admin.username });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
