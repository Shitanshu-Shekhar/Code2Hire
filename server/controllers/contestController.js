const Contest = require('../models/Contest');

// Helper to clean up platforms for standard matching
const normalizePlatform = (name) => {
  const n = name.toLowerCase();
  if (n.includes('leetcode')) return 'LeetCode';
  if (n.includes('codeforces')) return 'Codeforces';
  if (n.includes('codechef')) return 'CodeChef';
  if (n.includes('atcoder')) return 'AtCoder';
  if (n.includes('geeksforgeeks')) return 'GeeksforGeeks';
  return 'LeetCode';
};

// @desc    Get all contests (user custom + global database seeded + live external API)
// @route   GET /api/contests
// @access  Private
exports.getContests = async (req, res) => {
  try {
    let dbContests = [];

    if (global.MOCK_MODE) {
      dbContests = global.mockDb.contests.filter(
        (c) => c.userId === null || c.userId === req.user.id
      );
    } else {
      dbContests = await Contest.find({
        $or: [{ userId: req.user.id }, { userId: null }],
      }).sort('date');
    }

    // Try fetching from public Kontests API
    let liveContests = [];
    try {
      const response = await fetch('https://kontests.net/api/v1/all');
      if (response.ok) {
        const data = await response.json();
        const allowedSites = ['LeetCode', 'CodeForces', 'CodeChef', 'AtCoder', 'GeeksForGeeks'];

        liveContests = data
          .filter((item) => allowedSites.includes(item.site))
          .map((item) => {
            const start = new Date(item.start_time);
            let platformName = item.site;
            if (item.site === 'CodeForces') platformName = 'Codeforces';
            if (item.site === 'GeeksForGeeks') platformName = 'GeeksforGeeks';
            return {
              _id: `live-${item.name}-${start.getTime()}`,
              title: item.name,
              platform: platformName,
              date: start,
              link: item.url,
              isExternal: true,
            };
          });
      }
    } catch (apiError) {
      console.log('Skipping live contests fetch:', apiError.message);
    }

    const now = new Date();
    const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 1 day ago

    const allContests = [...dbContests, ...liveContests];

    const upcomingContests = allContests
      .filter((c) => new Date(c.date) >= cutoff)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // Deduplicate
    const uniqueContests = [];
    const seen = new Set();

    for (const contest of upcomingContests) {
      const key = `${normalizePlatform(contest.platform)}-${new Date(contest.date).getTime()}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueContests.push(contest);
      }
    }

    res.status(200).json({
      success: true,
      count: uniqueContests.length,
      contests: uniqueContests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add new custom contest
// @route   POST /api/contests
// @access  Private
exports.createContest = async (req, res) => {
  const { title, platform, date, link } = req.body;

  if (!title || !platform || !date) {
    return res.status(400).json({ success: false, message: 'Please add title, platform, and date' });
  }

  if (global.MOCK_MODE) {
    const mockContest = {
      _id: `mock-cont-${Date.now()}`,
      userId: req.user.id,
      title,
      platform,
      date: new Date(date),
      link: link || '',
    };
    global.mockDb.contests.push(mockContest);
    return res.status(201).json({
      success: true,
      contest: mockContest,
    });
  }

  try {
    const contest = await Contest.create({
      userId: req.user.id,
      title,
      platform,
      date: new Date(date),
      link: link || '',
    });

    res.status(201).json({
      success: true,
      contest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update custom contest
// @route   PUT /api/contests/:id
// @access  Private
exports.updateContest = async (req, res) => {
  if (global.MOCK_MODE) {
    const idx = global.mockDb.contests.findIndex((c) => c._id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    if (!global.mockDb.contests[idx].userId || global.mockDb.contests[idx].userId !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this contest' });
    }

    global.mockDb.contests[idx] = {
      ...global.mockDb.contests[idx],
      ...req.body,
      date: req.body.date ? new Date(req.body.date) : global.mockDb.contests[idx].date,
    };

    return res.status(200).json({
      success: true,
      contest: global.mockDb.contests[idx],
    });
  }

  try {
    let contest = await Contest.findById(req.params.id);

    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    if (!contest.userId || contest.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this contest' });
    }

    contest = await Contest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      contest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete custom contest
// @route   DELETE /api/contests/:id
// @access  Private
exports.deleteContest = async (req, res) => {
  if (global.MOCK_MODE) {
    const contest = global.mockDb.contests.find((c) => c._id === req.params.id);
    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    if (!contest.userId || contest.userId !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this contest' });
    }

    global.mockDb.contests = global.mockDb.contests.filter((c) => c._id !== req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Contest removed successfully',
      contestId: req.params.id,
    });
  }

  try {
    const contest = await Contest.findById(req.params.id);

    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    if (!contest.userId || contest.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this contest' });
    }

    await contest.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Contest removed successfully',
      contestId: req.params.id,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
