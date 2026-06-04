const mongoose = require('mongoose');

const pageViewSchema = new mongoose.Schema(
  {
    path: { type: String, required: true },
    userAgent: { type: String },
    ip: { type: String },
    referrer: { type: String },
    country: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PageView', pageViewSchema);
