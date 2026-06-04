const PageView = require('../models/PageView');
const Contact = require('../models/Contact');

// @desc  Track page view
// @route POST /api/analytics/pageview
// @access Public
exports.trackPageView = async (req, res) => {
  try {
    await PageView.create({
      path: req.body.path || '/',
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      referrer: req.headers.referer || '',
    });
    res.status(201).json({ success: true });
  } catch {
    res.status(500).json({ success: false });
  }
};

// @desc  Get analytics summary
// @route GET /api/analytics
// @access Private
exports.getAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const [totalViews, last30Days, last7Days, totalMessages, unreadMessages] = await Promise.all([
      PageView.countDocuments(),
      PageView.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      PageView.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Contact.countDocuments(),
      Contact.countDocuments({ isRead: false }),
    ]);

    // Views per day (last 7 days)
    const dailyViews = await PageView.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top pages
    const topPages = await PageView.aggregate([
      { $group: { _id: '$path', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      success: true,
      data: {
        totalViews,
        last30Days,
        last7Days,
        totalMessages,
        unreadMessages,
        dailyViews,
        topPages,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
